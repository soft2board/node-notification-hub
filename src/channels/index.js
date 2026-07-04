const SlackChannel = require('./slack');
const EmailChannel = require('./email');
const TelegramChannel = require('./telegram');

class NotificationHub {
  constructor(config) {
    this.channels = [];

    if (config.slack?.webhookUrl) {
      this.channels.push(new SlackChannel(config.slack.webhookUrl));
    }

    if (config.email?.host) {
      this.channels.push(new EmailChannel(config.email));
    }

    if (config.telegram?.botToken) {
      this.channels.push(new TelegramChannel(config.telegram.botToken, config.telegram.chatId));
    }
  }

  get activeChannels() {
    return this.channels.filter((c) => c.isConfigured());
  }

  get channelCount() {
    return this.activeChannels.length;
  }

  async sendAll(notification) {
    const results = [];
    for (const channel of this.activeChannels) {
      try {
        await channel.send(notification);
        results.push({
          channel: channel.constructor.name,
          success: true,
        });
      } catch (err) {
        results.push({
          channel: channel.constructor.name,
          success: false,
          error: err.message,
        });
      }
    }
    return results;
  }
}

module.exports = NotificationHub;
