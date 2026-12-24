import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createBrowserThemeStorage } from "../storage/browser-storage.js";
import { resolveTheme } from "../core/resolver.js";
import { acquireThemeDomController } from "../core/dom-controller.js";
import {
  assertThemeBrand,
  assertThemeMode,
  assertThemePreference,
  assertThemeStorageKey,
  isThemePreference,
} from "../core/validation.js";
import { readSystemTheme, subscribeSystemTheme } from "../core/system-preference.js";
import type {
  ServerThemeState,
  SystemThemeSnapshot,
  ThemeMode,
  ThemePreference,
  ThemeState,
  ThemeStorage,
} from "../core/types.js";

export interface ThemeProviderProps {
  readonly children: ReactNode;
  readonly defaultTheme?: ThemePreference;
  readonly theme?: ThemePreference;
  readonly forcedTheme?: ThemeMode;
  readonly onThemeChange?: (theme: ThemePreference) => void;
  readonly onThemeReset?: () => void;
  readonly storageKey?: string;
  readonly storage?: ThemeStorage;
  readonly enableTransitions?: boolean;
  readonly initialState?: ServerThemeState | ThemeState;
  readonly brand?: string | null;
}

export interface ThemeContextValue extends ThemeState {
  setTheme(theme: ThemePreference): void;
  resetTheme(): void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);
const initialUnavailable: SystemThemeSnapshot = Object.freeze({ status: "unresolved" });
const transitionCleanupMs = 300;

function sameState(left: ThemeState, right: ThemeState): boolean {
  return (
    left.theme === right.theme &&
    left.resolvedTheme === right.resolvedTheme &&
    left.forcedTheme === right.forcedTheme &&
    left.brand === right.brand &&
    left.systemTheme.status === right.systemTheme.status &&
    (left.systemTheme.status !== "observed" ||
      (right.systemTheme.status === "observed" &&
        left.systemTheme.theme === right.systemTheme.theme))
  );
}

export class ThemeController {
  private readonly listeners = new Set<() => void>();
  private snapshot: ThemeState;
  private serverSnapshot: ThemeState;
  private readonly defaultTheme: ThemePreference;
  private controlled = false;
  private controlledTheme: ThemePreference | undefined;
  private forcedTheme: ThemeMode | undefined;
  private onThemeChange: ThemeProviderProps["onThemeChange"];
  private onThemeReset: ThemeProviderProps["onThemeReset"];
  private storage: ThemeStorage | undefined;
  private configuredStorage: ThemeStorage | undefined;
  private storageKey: string;
  private enableTransitions = false;
  private brand: string | undefined;
  private attachedDocument: Document | undefined;
  private domLease: ReturnType<typeof acquireThemeDomController> | undefined;
  private unsubscribeStorage: (() => void) | undefined;
  private unsubscribers: (() => void)[] = [];
  private cleanupTimer: number | undefined;

  constructor(props: ThemeProviderProps) {
    this.defaultTheme = props.defaultTheme ?? "system";
    assertThemePreference(this.defaultTheme);
    const initialPreference = props.theme ?? props.initialState?.theme ?? this.defaultTheme;
    assertThemePreference(initialPreference);
    this.forcedTheme = props.forcedTheme;
    if (this.forcedTheme !== undefined) assertThemeMode(this.forcedTheme);
    this.controlledTheme = props.theme;
    this.controlled = props.theme !== undefined;
    this.onThemeChange = props.onThemeChange;
    this.onThemeReset = props.onThemeReset;
    this.storageKey = props.storageKey ?? "suna-theme";
    assertThemeStorageKey(this.storageKey);
    this.storage = props.storage;
    this.enableTransitions = props.enableTransitions ?? false;
    const initialBrand = props.brand === undefined ? props.initialState?.brand : props.brand;
    assertThemeBrand(initialBrand);
    this.brand = typeof initialBrand === "string" ? initialBrand : undefined;
    const initialSystem = props.initialState?.systemTheme ?? initialUnavailable;
    this.snapshot = resolveTheme({
      theme: initialPreference,
      systemTheme: initialSystem,
      forcedTheme: this.forcedTheme,
      brand: this.brand,
    });
    this.serverSnapshot = this.snapshot;
  }

  readonly subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  readonly getSnapshot = (): ThemeState => this.snapshot;
  readonly getServerSnapshot = (): ThemeState => this.serverSnapshot;

  readonly setTheme = (preference: ThemePreference): void => {
    assertThemePreference(preference);
    if (this.controlled) {
      if (preference !== this.controlledTheme) this.onThemeChange?.(preference);
      return;
    }
    if (preference === this.snapshot.theme) return;
    this.commitPreference(preference, true);
    try {
      this.storage?.write(preference);
    } catch {
      // A custom storage adapter is best effort; in-memory state remains authoritative.
    }
    this.onThemeChange?.(preference);
  };

  readonly resetTheme = (): void => {
    if (this.controlled) {
      this.onThemeReset?.();
      return;
    }
    try {
      this.storage?.remove();
    } catch {
      // Reset still restores the application default in memory.
    }
    if (this.snapshot.theme !== this.defaultTheme) this.commitPreference(this.defaultTheme, true);
  };

  updateProps(props: ThemeProviderProps): void {
    const previousControlled = this.controlled;
    const nextControlled = props.theme !== undefined;
    if (previousControlled !== nextControlled && this.attachedDocument) {
      throw new Error(
        "ThemeProvider cannot switch between controlled and uncontrolled mode after mount.",
      );
    }
    const forcedThemeChanged = this.forcedTheme !== props.forcedTheme;
    this.controlled = nextControlled;
    this.controlledTheme = props.theme;
    this.forcedTheme = props.forcedTheme;
    if (this.forcedTheme !== undefined) assertThemeMode(this.forcedTheme);
    this.onThemeChange = props.onThemeChange;
    this.onThemeReset = props.onThemeReset;
    this.enableTransitions = props.enableTransitions ?? false;
    const nextBrand = props.brand === undefined ? props.initialState?.brand : props.brand;
    assertThemeBrand(nextBrand);
    this.brand = typeof nextBrand === "string" ? nextBrand : undefined;
    const nextStorageKey = props.storageKey ?? "suna-theme";
    assertThemeStorageKey(nextStorageKey);
    if (this.attachedDocument && nextStorageKey !== this.storageKey) {
      throw new Error("ThemeProvider storageKey cannot change after mount.");
    }
    this.storageKey = nextStorageKey;
    if (this.attachedDocument && !this.controlled) {
      if (props.storage !== this.configuredStorage) this.connectStorage(props.storage);
    }
    if (!this.enableTransitions || forcedThemeChanged) this.clearTransition();
    if (nextControlled && props.theme !== this.snapshot.theme) {
      this.commitPreference(props.theme!, !forcedThemeChanged);
    } else {
      this.recompute(!forcedThemeChanged);
    }
  }

  mount(props: ThemeProviderProps): () => void {
    this.updateProps(props);
    if (typeof document === "undefined") return () => undefined;
    const targetDocument = document;
    this.domLease = acquireThemeDomController(targetDocument, this);
    this.attachedDocument = targetDocument;
    if (!this.controlled) this.connectStorage(props.storage);
    const systemSource = typeof window === "undefined" ? null : window;
    this.updateSystem(readSystemTheme(systemSource), false);
    this.unsubscribers.push(
      subscribeSystemTheme(systemSource, (next) => this.updateSystem(next, true)),
    );
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      try {
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        const onReducedChange = (event: MediaQueryListEvent): void => {
          if (event.matches) this.clearTransition();
        };
        if (reduced.addEventListener) {
          reduced.addEventListener("change", onReducedChange);
          this.unsubscribers.push(() => reduced.removeEventListener("change", onReducedChange));
        } else {
          reduced.addListener(onReducedChange);
          this.unsubscribers.push(() => reduced.removeListener(onReducedChange));
        }
      } catch {
        // Reduced motion CSS remains authoritative when matchMedia is unavailable.
      }
    }
    this.syncDom(false);
    return () => this.unmount();
  }

  private connectStorage(configuredStorage: ThemeStorage | undefined): void {
    this.unsubscribeStorage?.();
    this.unsubscribeStorage = undefined;
    this.configuredStorage = configuredStorage;
    this.storage = configuredStorage ?? createBrowserThemeStorage({ key: this.storageKey });
    try {
      const persisted = this.storage.read();
      if (isThemePreference(persisted)) this.commitPreference(persisted, false);
    } catch {
      // An unavailable adapter leaves the current in-memory preference in place.
    }
    try {
      this.unsubscribeStorage = this.storage.subscribe?.((preference) => {
        if (preference === null) this.commitPreference(this.defaultTheme, true);
        else if (isThemePreference(preference)) this.commitPreference(preference, true);
      });
    } catch {
      // Preference changes remain available when subscription fails.
    }
  }

  private unmount(): void {
    this.unsubscribeStorage?.();
    this.unsubscribeStorage = undefined;
    for (const unsubscribe of this.unsubscribers.splice(0)) unsubscribe();
    this.clearTransition();
    this.domLease?.release();
    this.domLease = undefined;
    this.attachedDocument = undefined;
  }

  private updateSystem(systemTheme: SystemThemeSnapshot, animate: boolean): void {
    if (
      this.snapshot.systemTheme.status === systemTheme.status &&
      (systemTheme.status !== "observed" ||
        (this.snapshot.systemTheme.status === "observed" &&
          this.snapshot.systemTheme.theme === systemTheme.theme))
    )
      return;
    const previousResolved = this.snapshot.resolvedTheme;
    this.snapshot = resolveTheme({
      theme: this.snapshot.theme,
      systemTheme,
      forcedTheme: this.forcedTheme,
      brand: this.brand,
    });
    this.emit();
    this.syncDom(animate && previousResolved !== this.snapshot.resolvedTheme);
  }

  private commitPreference(preference: ThemePreference, animate: boolean): void {
    const systemTheme = this.snapshot.systemTheme;
    if (preference === this.snapshot.theme && this.forcedTheme === this.snapshot.forcedTheme)
      return;
    const previousResolved = this.snapshot.resolvedTheme;
    this.snapshot = resolveTheme({
      theme: preference,
      systemTheme,
      forcedTheme: this.forcedTheme,
      brand: this.brand,
    });
    this.emit();
    this.syncDom(animate && previousResolved !== this.snapshot.resolvedTheme);
  }

  private recompute(animate: boolean): void {
    const previousResolved = this.snapshot.resolvedTheme;
    const next = resolveTheme({
      theme: this.controlledTheme ?? this.snapshot.theme,
      systemTheme: this.snapshot.systemTheme,
      forcedTheme: this.forcedTheme,
      brand: this.brand,
    });
    if (sameState(this.snapshot, next)) return;
    this.snapshot = next;
    this.emit();
    this.syncDom(animate && previousResolved !== this.snapshot.resolvedTheme);
  }

  private emit(): void {
    for (const listener of this.listeners) listener();
  }

  private syncDom(animate: boolean): void {
    if (!this.domLease) return;
    let canAnimate = animate && this.enableTransitions && this.snapshot.forcedTheme === undefined;
    if (canAnimate && typeof window !== "undefined" && typeof window.matchMedia === "function") {
      try {
        canAnimate = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      } catch {
        canAnimate = false;
      }
    }
    if (canAnimate) {
      this.domLease.setTransition(true);
      if (typeof window !== "undefined") {
        if (this.cleanupTimer !== undefined) window.clearTimeout(this.cleanupTimer);
        this.cleanupTimer = window.setTimeout(() => this.clearTransition(), transitionCleanupMs);
      }
    } else {
      this.clearTransition();
    }
    this.domLease.apply(this.snapshot);
  }

  private clearTransition(): void {
    if (this.cleanupTimer !== undefined && typeof window !== "undefined") {
      window.clearTimeout(this.cleanupTimer);
      this.cleanupTimer = undefined;
    }
    this.domLease?.setTransition(false);
  }
}

export function ThemeProvider(props: ThemeProviderProps) {
  const [mountProps] = useState(props);
  const [controller] = useState(() => new ThemeController(props));
  const {
    theme,
    forcedTheme,
    onThemeChange,
    onThemeReset,
    enableTransitions,
    storage,
    storageKey,
    initialState,
    brand,
  } = props;
  useEffect(() => controller.mount(mountProps), [controller, mountProps]);
  useEffect(() => {
    controller.updateProps({
      children: null,
      theme,
      forcedTheme,
      onThemeChange,
      onThemeReset,
      enableTransitions,
      storage,
      storageKey,
      initialState,
      brand,
    });
  }, [
    controller,
    theme,
    forcedTheme,
    onThemeChange,
    onThemeReset,
    enableTransitions,
    storage,
    storageKey,
    initialState,
    brand,
  ]);
  const snapshot = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getServerSnapshot,
  );
  const value = useMemo<ThemeContextValue>(
    () => ({
      ...snapshot,
      setTheme: controller.setTheme,
      resetTheme: controller.resetTheme,
    }),
    [snapshot, controller],
  );
  return <ThemeContext.Provider value={value}>{props.children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider.");
  return context;
}

export function useThemeScopeState(
  theme?: ThemePreference,
  forcedTheme?: ThemeMode,
  brand?: string | null,
): ThemeState {
  const parent = useTheme();
  if (theme !== undefined) assertThemePreference(theme);
  if (forcedTheme !== undefined) assertThemeMode(forcedTheme);
  assertThemeBrand(brand);
  const resolvedBrand = brand === null ? undefined : (brand ?? parent.brand);
  return useMemo(
    () =>
      resolveTheme({
        theme: theme ?? parent.theme,
        systemTheme: parent.systemTheme,
        forcedTheme: forcedTheme ?? parent.forcedTheme,
        brand: resolvedBrand,
      }),
    [theme, forcedTheme, resolvedBrand, parent.theme, parent.systemTheme, parent.forcedTheme],
  );
}
