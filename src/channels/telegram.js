const axios = require('axios');

class TelegramChannel {
  constructor(botToken, chatId) {
    this.botToken = botToken;
    this.chatId = chatId;
    this.apiBase = `https://api.telegram.org/bot${botToken}`;
  }

  isConfigured() {
    return Boolean(this.botToken && this.chatId);
  }

  async send({ title, message, level }) {
    const emojis = {
      error: '🔴',
      warn: '🟡',
      info: '🔵',
      success: '🟢',
    };

    const emoji = emojis[level] || emojis.info;
    const text = `${emoji} *${title || 'Notification'}*\n\n${message}`;

    await axios.post(`${this.apiBase}/sendMessage`, {
      chat_id: this.chatId,
      text,
      parse_mode: 'Markdown',
    });
  }
}

module.exports = TelegramChannel;
