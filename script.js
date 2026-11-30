// Интерактивность портфолио: тема, поиск, фильтр и Supabase.
document.addEventListener("DOMContentLoaded", () => {
  const themeButton = document.getElementById("themeToggle");
  themeButton?.addEventListener("click", () => {
    const enabled = document.body.classList.toggle("light-theme");
    themeButton.setAttribute("aria-pressed", String(enabled));
    themeButton.textContent = enabled ? "Включить тёмную тему" : "Включить светлую тему";
    localStorage.setItem("portfolio-theme", enabled ? "light" : "dark");
  });
  if (localStorage.getItem("portfolio-theme") === "light") {
    document.body.classList.add("light-theme");
    if (themeButton) {
      themeButton.textContent = "Включить тёмную тему";
      themeButton.setAttribute("aria-pressed", "true");
    }
  }

  const search = document.getElementById("projectSearch");
  const cards = [...document.querySelectorAll(".project-card")];
  const count = document.getElementById("projectCount");
  let activeFilter = "all";
  function updateProjects() {
    const term = (search?.value || "").trim().toLocaleLowerCase("ru");
    let visible = 0;
    cards.forEach(card => {
      const matchesText = card.textContent.toLocaleLowerCase("ru").includes(term);
      const matchesCategory = activeFilter === "all" || card.dataset.category === activeFilter;
      const show = matchesText && matchesCategory;
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });
    if (count) count.textContent = `Показано проектов: ${visible} из ${cards.length}`;
  }
  search?.addEventListener("input", updateProjects);
  document.querySelectorAll(".filter-btn").forEach(button => {
    button.addEventListener("click", () => {
      if (!button.dataset.filter) return;
      activeFilter = button.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach(item => item.classList.toggle("active", item === button));
      updateProjects();
    });
  });
  updateProjects();

  // Настройте Supabase URL и anon key в этом блоке после создания проекта.
  const SUPABASE_URL = "ВСТАВЬТЕ_SUPABASE_PROJECT_URL";
  const SUPABASE_ANON_KEY = "ВСТАВЬТЕ_SUPABASE_ANON_KEY";
  const configured = window.supabase && SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("ВСТАВЬТЕ") && !SUPABASE_ANON_KEY.includes("ВСТАВЬТЕ");
  const status = document.getElementById("formStatus");
  const adminStatus = document.getElementById("adminStatus");
  const form = document.getElementById("feedbackForm");
  const records = document.getElementById("adminRecords");
  let db = null;

  if (configured) {
    db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    if (status) status.textContent = "База данных подключена. Можно отправить отзыв.";
    if (adminStatus) adminStatus.textContent = "Введите данные владельца Supabase для управления записями.";
  }

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (!db) {
      status.textContent = "База данных ещё не подключена. Заполните настройки Supabase в script.js и выполните SQL из README.";
      return;
    }
    const payload = {
      name: document.getElementById("visitorName").value.trim(),
      topic: document.getElementById("feedbackTopic").value.trim() || null,
      message: document.getElementById("feedbackMessage").value.trim()
    };
    if (!payload.name || !payload.message) {
      status.textContent = "Заполните обязательные поля.";
      return;
    }
    status.textContent = "Отправка…";
    const { error } = await db.from("portfolio_feedback").insert(payload);
    if (error) {
      status.textContent = `Не удалось сохранить запись: ${error.message}`;
    } else {
      status.textContent = "Спасибо! Отзыв успешно сохранён.";
      form.reset();
    }
  });

  async function loadRecords() {
    if (!db) {
      adminStatus.textContent = "Сначала настройте Supabase URL и anon key в script.js.";
      return;
    }
    const { data, error } = await db.from("portfolio_feedback").select("id,name,topic,message,created_at").order("created_at", { ascending: false });
    if (error) {
      adminStatus.textContent = `Ошибка загрузки: ${error.message}`;
      return;
    }
    records.replaceChildren();
    if (!data.length) {
      records.textContent = "Записей пока нет.";
      return;
    }
    data.forEach(item => {
      const article = document.createElement("article");
      article.className = "admin-record";
      const title = document.createElement("strong");
      title.textContent = item.name + (item.topic ? ` — ${item.topic}` : "");
      const message = document.createElement("p");
      message.textContent = item.message;
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "Изменить";
      edit.addEventListener("click", async () => {
        const changed = prompt("Изменить текст сообщения:", item.message);
        if (changed === null || !changed.trim()) return;
        const { error: updateError } = await db.from("portfolio_feedback").update({ message: changed.trim() }).eq("id", item.id);
        adminStatus.textContent = updateError ? `Ошибка изменения: ${updateError.message}` : "Запись изменена.";
        if (!updateError) loadRecords();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "secondary";
      remove.textContent = "Удалить";
      remove.addEventListener("click", async () => {
        if (!confirm("Удалить эту запись?")) return;
        const { error: deleteError } = await db.from("portfolio_feedback").delete().eq("id", item.id);
        adminStatus.textContent = deleteError ? `Ошибка удаления: ${deleteError.message}` : "Запись удалена.";
        if (!deleteError) loadRecords();
      });
      article.append(title, message, edit, remove);
      records.append(article);
    });
    adminStatus.textContent = `Загружено записей: ${data.length}.`;
  }

  document.getElementById("adminLogin")?.addEventListener("click", async () => {
    if (!db) return loadRecords();
    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;
    const { error } = await db.auth.signInWithPassword({ email, password });
    adminStatus.textContent = error ? `Ошибка входа: ${error.message}` : "Вход выполнен.";
    if (!error) loadRecords();
  });
  document.getElementById("adminRefresh")?.addEventListener("click", loadRecords);
  document.getElementById("adminLogout")?.addEventListener("click", async () => {
    if (!db) return;
    const { error } = await db.auth.signOut();
    adminStatus.textContent = error ? `Ошибка выхода: ${error.message}` : "Вы вышли из панели владельца.";
    records.replaceChildren();
  });
});
