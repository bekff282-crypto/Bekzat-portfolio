/* Дополнительные функции интерфейса. Основной script.js и Supabase не изменяются. */

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const themeButton = document.getElementById("themeToggle");
  const menu = document.querySelector(".section-menu");

  // Настройка темы
  let theme = "dark";

  try {
    theme = localStorage.getItem("bekzat-theme") || "dark";
  } catch (e) {}

  function applyTheme(value) {
    const isLight = value === "light";

    // Правильный класс из style.css
    body.classList.toggle("light", isLight);

    if (themeButton) {
      themeButton.textContent = isLight
        ? "Тёмная тема"
        : "Белая тема";

      themeButton.setAttribute(
        "aria-pressed",
        String(isLight)
      );
    }
  }

  applyTheme(theme);

  if (themeButton) {
    themeButton.addEventListener("click", () => {
      theme = body.classList.contains("light")
        ? "dark"
        : "light";

      applyTheme(theme);

      try {
        localStorage.setItem("bekzat-theme", theme);
      } catch (e) {}
    });
  }

  // Закрытие меню
  menu?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      menu.open = false;
    });
  });

  document.addEventListener("click", event => {
    if (menu?.open && !menu.contains(event.target)) {
      menu.open = false;
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu) {
      menu.open = false;
    }
  });

  // Появление элементов при прокрутке
  const items = document.querySelectorAll(
    "main > .box, main section.box, .grid .card"
  );

  items.forEach(item => item.classList.add("reveal"));

  if (
    "IntersectionObserver" in window &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    body.classList.add("reveal-ready");

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.07 });

    items.forEach(item => observer.observe(item));
  }
});
