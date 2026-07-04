# Notification Hub

A lightweight API that receives webhooks and sends notifications to multiple channels (Slack, Email, Telegram). Add new channels with a single file.

## Features

- **Multi-channel** — send to Slack, Email, Telegram simultaneously
- **Plugin architecture** — add a new channel in one file (~20 lines)
- **Dashboard** — web UI to send test notifications and view history
- **Docker-ready** — one command to deploy
- **Lightweight** — single process, no database needed

## Quick Start

```bash
cp .env.example .env
# Edit .env with your channel credentials

npm install
npm start
```

Open `http://localhost:3000` for the dashboard.

## API

### Send Notification

```bash
curl -X POST http://localhost:3000/api/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Deploy Complete",
    "message": "v2.1.0 deployed to production",
    "level": "success",
    "fields": [
      {"label": "Version", "value": "2.1.0"},
      {"label": "Environment", "value": "production"}
    ]
  }'
```

### Check Status

```bash
curl http://localhost:3000/api/webhook/status
```

### View History

```bash
curl http://localhost:3000/api/webhook/history?limit=10
```

## Add a New Channel

Create `src/channels/myapp.js`:

```javascript
class MyAppChannel {
  constructor(apiKey) {
    this.apiKey = apiKey;
  }

  isConfigured() {
    return Boolean(this.apiKey);
  }

  async send({ title, message, level, fields }) {
    // Send to your service
  }
}

module.exports = MyAppChannel;
```

Then register it in `src/channels/index.js`.

## Project Structure

```
notification-hub/
├── src/
│   ├── channels/
│   │   ├── index.js        # Hub orchestrator
│   │   ├── slack.js        # Slack webhook
│   │   ├── email.js        # SMTP email
│   │   └── telegram.js     # Telegram bot
│   ├── routes/
│   │   └── webhook.js      # API routes
│   ├── dashboard/
│   │   └── index.html      # Web dashboard
│   └── app.js
├── .env.example
├── package.json
├── docker-compose.yml
├── Dockerfile
└── README.md
```

## Use Cases

- Deploy notifications to Slack/Telegram
- Error alerting from monitoring systems
- Form submission notifications
- Webhook aggregator (GitHub, Stripe, etc.)
- Multi-channel marketing/webhook integration
