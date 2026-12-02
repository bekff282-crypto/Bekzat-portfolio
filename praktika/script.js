"use strict";

// Проверка JavaScript
const testButton = document.getElementById("testButton");
const testResult = document.getElementById("testResult");

testButton.addEventListener("click", () => {
    testResult.textContent = "JavaScript работает успешно!";
});

// Данные проекта Supabase
const SUPABASE_URL = "https://zldvqdbclqcufarwjgqu.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_pB-E_wCFyeNUMI5pj1rhng_O77mlnsc";

const form = document.getElementById("messageForm");
const result = document.getElementById("result");
const messagesContainer = document.getElementById("messages");

let supabaseClient = null;

if (window.supabase) {
    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );
}

// Загрузка сообщений из таблицы messages
async function loadMessages() {
    if (!supabaseClient) {
        messagesContainer.textContent = "Библиотека Supabase не загрузилась. Проверь подключение к интернету.";
        return;
    }

    const { data, error } = await supabaseClient
        .from("messages")
        .select("id, name, email, message, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        messagesContainer.textContent = "Не удалось загрузить сообщения: " + error.message;
        return;
    }

    messagesContainer.replaceChildren();

    data.forEach((item) => {
        const card = document.createElement("div");
        card.className = "message-card";

        const title = document.createElement("h3");
        title.textContent = item.name;

        const email = document.createElement("p");
        email.textContent = item.email;

        const message = document.createElement("p");
        message.textContent = item.message;

        card.append(title, email, message);
        messagesContainer.appendChild(card);
    });

    if (data.length === 0) {
        messagesContainer.textContent = "Пока сообщений нет.";
    }
}

// Отправка сообщения
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!supabaseClient) {
        result.textContent = "Supabase не подключён. Проверь интернет и настройки.";
        return;
    }

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !message) {
        result.textContent = "Заполни все поля.";
        return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    result.textContent = "Отправка...";

    const { error } = await supabaseClient
        .from("messages")
        .insert([{ name, email, message }]);

    submitButton.disabled = false;

    if (error) {
        result.textContent = "Ошибка отправки: " + error.message;
        return;
    }

    result.textContent = "Сообщение успешно отправлено!";
    form.reset();
    await loadMessages();
});

// Первоначальная загрузка
loadMessages();
