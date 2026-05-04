const { Telegraf, Markup } = require('telegraf');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const BOT_TOKEN = process.env.BOT_TOKEN || 'YOUR_BOT_TOKEN_HERE';
const WEBAPP_URL = process.env.WEBAPP_URL || 'https://your-app-url.onrender.com';

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

const bot = new Telegraf(BOT_TOKEN);

// Состояние игры
const activeRooms = new Map();
const matchmakingQueue = [];

// Статика
app.get('/', (req, res) => {
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
  res.send(html);
});

// Логика Socket.io
io.on('connection', (socket) => {
  console.log('Новое подключение:', socket.id);

  socket.on('join_matchmaking', (userData) => {
    matchmakingQueue.push({ socketId: socket.id, ...userData });
    if (matchmakingQueue.length >= 2) {
      const p1 = matchmakingQueue.shift();
      const p2 = matchmakingQueue.shift();
      const roomId = uuidv4().slice(0, 8);
      
      activeRooms.set(roomId, { p1, p2, state: 'playing' });
      
      io.to(p1.socketId).emit('game_start', { roomId, opponent: p2.name, isAttacker: true });
      io.to(p2.socketId).emit('game_start', { roomId, opponent: p1.name, isAttacker: false });
    }
  });

  socket.on('play_card', ({ roomId, card }) => {
    socket.to(roomId).emit('opponent_played', card);
  });

  socket.on('disconnect', () => {
    const index = matchmakingQueue.findIndex(p => p.socketId === socket.id);
    if (index !== -1) matchmakingQueue.splice(index, 1);
  });
});

// Команды бота
bot.start((ctx) => {
  const welcomeMsg = `🃏 *ДУРАК ОНЛАЙН*\n\nПривет, ${ctx.from.first_name}! Готов перекинуться картами?\n\n• Играй с реальными людьми\n• Создавай приватные столы\n• Поднимайся в рейтинге`;
  
  ctx.replyWithMarkdownV2(welcomeMsg, Markup.inlineKeyboard([
    [Markup.button.webApp('🚀 БЫСТРАЯ ИГРА', WEBAPP_URL)],
    [Markup.button.callback('👥 СОЗДАТЬ КОМНАТУ', 'create_room')],
    [Markup.button.callback('🏆 РЕЙТИНГ', 'stats'), Markup.button.callback('⚙️ НАСТРОЙКИ', 'prefs')]
  ]));
});

bot.action('create_room', async (ctx) => {
  const roomId = uuidv4().slice(0, 6).toUpperCase();
  const inviteLink = `${WEBAPP_URL}?room=${roomId}`;
  
  await ctx.answerCbQuery();
  await ctx.reply(`🏠 *Комната #${roomId} создана!*\n\nОтправь ссылку другу, чтобы начать дуэль:`, {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard([
      [Markup.button.webApp('Войти в игру', inviteLink)],
      [Markup.button.switchToChat('Пригласить друга ✉️', `Играй со мной в Дурака! ${inviteLink}`)]
    ])
  });
});

bot.action('stats', (ctx) => {
  ctx.answerCbQuery('Загрузка топа...');
  ctx.reply('📊 *Таблица лидеров*\n\n1. 👑 MasterCard - 3200\n2. 🃏 Joker - 2950\n3. ⚡️ Flash - 2800\n\nТвой ранг: #1240 (1200 MMR)', { parse_mode: 'Markdown' });
});

bot.catch((err) => console.error('Bot Error:', err));

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`>>> Сервер запущен на порту ${PORT}`);
  bot.launch();
});

process.once('SIGINT', () => { bot.stop('SIGINT'); server.close(); });
process.once('SIGTERM', () => { bot.stop('SIGTERM'); server.close(); });