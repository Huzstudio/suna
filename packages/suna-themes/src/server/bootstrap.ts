import {
  assertThemeMode,
  assertThemePreference,
  assertThemeStorageKey,
} from "../core/validation.js";
import type { ThemeMode, ThemePreference } from "../core/types.js";

export interface ThemeBootstrapOptions {
  readonly storageKey?: string;
  readonly defaultTheme?: ThemePreference;
  readonly controlledTheme?: ThemePreference;
  readonly forcedTheme?: ThemeMode;
}

/** Returns deterministic inline script bytes. The caller supplies a CSP nonce or hash. */
export function getThemeBootstrapScript(options: ThemeBootstrapOptions = {}): string {
  const storageKey = options.storageKey ?? "suna-theme";
  const defaultTheme = options.defaultTheme ?? "system";
  assertThemeStorageKey(storageKey);
  assertThemePreference(defaultTheme);
  if (options.controlledTheme !== undefined) assertThemePreference(options.controlledTheme);
  if (options.forcedTheme !== undefined) assertThemeMode(options.forcedTheme);

  const config = JSON.stringify({
    key: storageKey,
    fallback: options.controlledTheme ?? defaultTheme,
    controlled: options.controlledTheme !== undefined,
    forced: options.forcedTheme ?? null,
  }).replaceAll("<", "\\u003c");

  return `(()=>{const c=${config};const r=document.documentElement;const v=x=>x==="light"||x==="dark"||x==="system";let p=c.fallback;if(!c.controlled){let k=null;try{for(const e of document.cookie.split(";")){const i=e.indexOf("=");if(i<0||e.slice(0,i).trim()!==c.key)continue;try{k=decodeURIComponent(e.slice(i+1).trim())}catch{k=null}break}}catch{}if(!v(k)){try{k=localStorage.getItem(c.key)}catch{k=null}}if(v(k))p=k}let m=c.forced;if(!m){m=p==="system"?"light":p;if(p==="system"){try{const q=matchMedia("(prefers-color-scheme: dark)");m=q.matches?"dark":"light"}catch{m="light"}}}r.setAttribute("data-theme-preference",p);r.setAttribute("data-theme",m);r.setAttribute("data-suna-theme",m)})();`;
}
