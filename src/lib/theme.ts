// Day / night (Dec 2026, owner's request): day is the default, night is the original navy look. Remembered per browser.
import { ref, watch } from "vue";

export type Theme = "day" | "night";
const KEY = "qa-theme";
const saved = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
export const theme = ref<Theme>(saved === "night" ? "night" : "day");
const apply = (v: Theme) => { if (typeof document !== "undefined") document.documentElement.dataset.theme = v; };
apply(theme.value);
watch(theme, v => { apply(v); try { localStorage.setItem(KEY, v); } catch { /* private mode */ } });
export const toggleTheme = () => (theme.value = theme.value === "day" ? "night" : "day");
