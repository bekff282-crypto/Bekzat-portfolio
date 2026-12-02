ПРАКТИЧЕСКАЯ РАБОТА — БЕКЗАТ

Файлы:
- index.html — структура страницы
- style.css — оформление
- script.js — JavaScript и подключение Supabase
- supabase-messages.sql — SQL для создания таблицы обратной связи

Как запустить:
1. Распакуйте папку.
2. Откройте index.html в браузере.
3. Кнопка «Проверить JavaScript» работает без настройки базы данных.
4. Для формы обратной связи выполните supabase-messages.sql в Supabase → SQL Editor.
5. В script.js уже указаны Project URL и Publishable key, предоставленные ранее.

Важно:
- Publishable key предназначен для использования в браузере.
- Не вставляйте Secret key или service_role key в script.js.
- Политика SELECT в SQL открывает чтение сообщений всем анонимным посетителям. Это учебная настройка; для настоящего сайта чтение следует ограничить.
- SQL-примеры Games, Books, Readers и Borrowings из страницы выполняются отдельно в SQL Editor или SQLite.
