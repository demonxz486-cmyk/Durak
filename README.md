# 🃏 Durak Online Pro

Продвинутая реализация игры «Дурак» для Telegram Mini Apps с real-time мультиплеером.

## 🛠 Технологический стек
- **Backend**: Node.js, Express, Telegraf (Bot API), Socket.io (WebSocket).
- **Frontend**: HTML5, Tailwind CSS, Lucide Icons, Telegram WebApp SDK.
- **Hosting**: Оптимизировано для Render.com.

## 🚀 Возможности
- **Real-time Matchmaking**: Игроки автоматически соединяются в пары.
- **Room System**: Генерация уникальных ссылок для игры с друзьями через `bot.action`.
- **Haptic Feedback**: Использование нативной вибрации при ходах.
- **Responsive Design**: Идеально выглядит на любых экранах смартфонов.

## 🔧 Установка и запуск
1. Установите зависимости: `npm install`.
2. Укажите `BOT_TOKEN` и `WEBAPP_URL` в окружении.
3. Запустите: `npm start`.

*Для работы на Render порт и хост настроены автоматически (0.0.0.0:3000).* 