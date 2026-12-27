export type Theme = "light" | "dark";
/** Coinciden con --paper en styles.css. */
export const THEME_COLORS: Record<Theme, string> = { light: "#f5f7fa", dark: "#0d141f" };
/** Se ejecuta antes del primer pintado y solo cuando no hay una preferencia guardada. */
export const SYSTEM_THEME_SCRIPT = `if(matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.dataset.theme="dark"`;
