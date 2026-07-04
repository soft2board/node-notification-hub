const axios = require('axios');

class SlackChannel {
  constructor(webhookUrl) {
    this.webhookUrl = webhookUrl;
  }

  isConfigured() {
    return Boolean(this.webhookUrl);
  }

  async send({ title, message, level = 'info', fields = [] }) {
    const colors = {
      error: '#FF0000',
      warn: '#FFA500',
      info: '#36A64F',
      success: '#2EB67D',
    };

    const payload = {
      attachments: [
        {
          color: colors[level] || colors.info,
          title: title || 'Notification',
          text: message,
          fields: fields.map((f) => ({
            title: f.label,
            value: f.value,
            short: true,
          })),
          footer: 'Notification Hub',
          ts: Math.floor(Date.now() / 1000),
        },
      ],
    };

    await axios.post(this.webhookUrl, payload);
  }
}

module.exports = SlackChannel;
