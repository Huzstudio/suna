import { createPortal } from "react-dom";
import {
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type ElementType,
  type ReactNode,
  type SetStateAction,
} from "react";
import { getThemeAttributes } from "../core/resolver.js";
import { ThemeContext, useTheme, useThemeScopeState } from "./provider.js";
import type { ThemeMode, ThemePreference } from "../core/types.js";

export interface ThemeScopeProps {
  readonly children: ReactNode;
  readonly as?: ElementType;
  readonly theme?: ThemePreference;
  readonly forcedTheme?: ThemeMode;
  readonly brand?: string | null;
  readonly className?: string;
  readonly enableTransitions?: boolean;
}

export function resolveThemeScopeTransition(
  current: ThemeScopeTransitionState,
  resolvedTheme: ThemeMode,
  enableTransitions: boolean,
): ThemeScopeTransitionState {
  if (current.resolvedTheme !== resolvedTheme) {
    return { resolvedTheme, active: enableTransitions };
  }
  if (!enableTransitions && current.active) return { resolvedTheme, active: false };
  return current;
}

interface ThemeScopeTransitionState {
  readonly resolvedTheme: ThemeMode;
  readonly active: boolean;
}

type ThemeScopeTransitionSetter = Dispatch<SetStateAction<ThemeScopeTransitionState>>;

export function createThemeScopeTransitionEffect(
  transition: ThemeScopeTransitionState,
  setTransition: ThemeScopeTransitionSetter,
): (() => void) | undefined {
  if (!transition.active || typeof window === "undefined") return undefined;
  let media: MediaQueryList | undefined;
  try {
    media = window.matchMedia("(prefers-reduced-motion: reduce)");
  } catch {
    media = undefined;
  }
  const finishTransition = (): void => {
    setTransition((current) => (current === transition ? { ...current, active: false } : current));
  };
  const onReducedMotion = (event: MediaQueryListEvent): void => {
    if (event.matches) finishTransition();
  };
  if (media && !media.matches) {
    if (media.addEventListener) media.addEventListener("change", onReducedMotion);
    else if (media.addListener) media.addListener(onReducedMotion);
  }
  const timer = window.setTimeout(finishTransition, 300);
  return () => {
    window.clearTimeout(timer);
    if (media?.removeEventListener) media.removeEventListener("change", onReducedMotion);
    else if (media?.removeListener) media.removeListener(onReducedMotion);
  };
}

export function ThemeScope({
  children,
  as: Component = "div",
  theme,
  forcedTheme,
  brand,
  className,
  enableTransitions = false,
}: ThemeScopeProps) {
  const parent = useTheme();
  const state = useThemeScopeState(theme, forcedTheme, brand);
  const [transition, setTransition] = useState({
    resolvedTheme: state.resolvedTheme,
    active: false,
  });
  const nextTransition = resolveThemeScopeTransition(
    transition,
    state.resolvedTheme,
    enableTransitions,
  );
  if (nextTransition !== transition) setTransition(nextTransition);
  useEffect(() => createThemeScopeTransitionEffect(transition, setTransition), [transition]);
  const attributes = getThemeAttributes(state);
  const classes =
    [className, enableTransitions ? "suna-theme-transition-scope" : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
  const contextValue = useMemo(
    () => ({ ...state, setTheme: parent.setTheme, resetTheme: parent.resetTheme }),
    [state, parent.setTheme, parent.resetTheme],
  );
  return (
    <ThemeContext.Provider value={contextValue}>
      <Component
        {...attributes}
        data-suna-theme-scope=""
        {...(transition.active ? { "data-theme-transition": "enabled" } : {})}
        className={classes}
      >
        {children}
      </Component>
    </ThemeContext.Provider>
  );
}

export interface ThemePortalProps {
  readonly children: ReactNode;
  readonly container: Element;
  readonly theme?: ThemePreference;
  readonly forcedTheme?: ThemeMode;
  readonly brand?: string | null;
}

/** Portal children keep React context; the wrapper restores the originating CSS scope at the target. */
export function ThemePortal({ children, container, theme, forcedTheme, brand }: ThemePortalProps) {
  const parent = useTheme();
  const state = useThemeScopeState(theme, forcedTheme, brand);
  const attributes = getThemeAttributes(state);
  const contextValue = useMemo(
    () => ({ ...state, setTheme: parent.setTheme, resetTheme: parent.resetTheme }),
    [state, parent.setTheme, parent.resetTheme],
  );
  return (
    <ThemeContext.Provider value={contextValue}>
      {createPortal(
        <div {...attributes} data-suna-theme-scope="">
          {children}
        </div>,
        container,
      )}
    </ThemeContext.Provider>
  );
}
