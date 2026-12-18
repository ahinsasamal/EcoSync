export function initTheme() {
  localStorage.removeItem("theme");
  document.documentElement.removeAttribute("data-theme");
}
export function setTheme() {}
export function useTheme() {
  return "light";
}