const express = require('express');
const path = require('path');
const NotificationHub = require('./channels');
const createWebhookRouter = require('./routes/webhook');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

const hub = new NotificationHub({
  slack: {
    webhookUrl: process.env.SLACK_WEBHOOK_URL,
  },
  email: {
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
    from: process.env.EMAIL_FROM,
    to: process.env.EMAIL_TO,
  },
  telegram: {
    botToken: process.env.TELEGRAM_BOT_TOKEN,
    chatId: process.env.TELEGRAM_CHAT_ID,
  },
});

const history = [];

app.use('/api/webhook', createWebhookRouter(hub, history));

app.use('/dashboard', express.static(path.join(__dirname, 'dashboard')));

app.get('/', (req, res) => {
  res.redirect('/dashboard');
});

app.listen(PORT, () => {
  console.log(`Notification Hub running on http://localhost:${PORT}`);
  console.log(`Dashboard: http://localhost:${PORT}/dashboard`);
  console.log(`Webhook: POST http://localhost:${PORT}/api/webhook`);
  console.log(`Active channels: ${hub.channelCount}`);

  if (hub.channelCount === 0) {
    console.log('No channels configured. Set environment variables or create .env file.');
  }
});
