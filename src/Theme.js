/*Copyright Christian Brooks 2026. This file is part of SVGcut, see the copyright and LICENSE at the root of the distribution. */

/**
 * Key under which the user's theme choice is stored in localStorage.
 */
const THEME_KEY = "svgcut-theme";

/**
 * Manages the light/dark theme of the application.
 *
 * Bootstrap 5.3 themes the whole UI from the `data-bs-theme` attribute
 * on the document element, so all this class has to do is decide which
 * theme to use, apply it, and remember the user's choice. On first use
 * the system preference (`prefers-color-scheme`) is honoured; once the
 * user toggles the theme manually, that choice is stored in
 * localStorage and wins over the system preference.
 *
 * The toggle button itself is wired up here rather than through
 * knockout, because the theme is an application preference, not part
 * of the project data, and is deliberately not saved with projects.
 */
export class Theme {

  /**
   * The theme toggle button, if it is present in the document.
   * @member {Element?}
   */
  #button = document.getElementById("ThemeToggle");

  /**
   * Watcher for the system colour scheme preference.
   * @member {MediaQueryList}
   */
  #system = window.matchMedia("(prefers-color-scheme: dark)");

  constructor() {
    this.#apply(this.#preferred());

    if (this.#button)
      this.#button.addEventListener("click", () => this.toggle());

    // Follow the system preference until the user makes an explicit choice.
    this.#system.addEventListener("change", e => {
      if (!localStorage.getItem(THEME_KEY))
        this.#apply(e.matches ? "dark" : "light");
    });
  }

  /**
   * The theme to use at startup: the saved choice if there is one,
   * otherwise the system preference.
   * @return {string} "light" or "dark"
   */
  #preferred() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark")
      return saved;
    return this.#system.matches ? "dark" : "light";
  }

  /**
   * The theme currently applied to the document.
   * @return {string} "light" or "dark"
   */
  #current() {
    return document.documentElement.getAttribute("data-bs-theme") === "dark"
      ? "dark" : "light";
  }

  /**
   * Apply a theme to the document and refresh the toggle button.
   * @param {string} theme "light" or "dark"
   */
  #apply(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    this.#describe(theme);
  }

  /**
   * Update the toggle button's accessibility state and tooltip to
   * describe the theme that will be selected next.
   * @param {string} theme the theme currently applied
   */
  #describe(theme) {
    if (!this.#button)
      return;
    this.#button.setAttribute(
      "aria-pressed", theme === "dark" ? "true" : "false");
    this.#button.title = theme === "dark"
      ? "Switch to light mode" : "Switch to dark mode";
    const label = document.getElementById("ThemeToggleLabel");
    if (label)
      label.textContent = theme === "dark" ? "Dark" : "Light";
  }

  /**
   * Toggle between light and dark themes, remembering the choice.
   * Invoked from the toolbar button.
   */
  toggle() {
    const next = this.#current() === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    this.#apply(next);
  }
}