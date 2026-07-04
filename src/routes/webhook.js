const express = require('express');

function createWebhookRouter(hub, history) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const { title, message, level, fields } = req.body;

    if (!message && !title) {
      return res.status(400).json({ error: 'message or title is required' });
    }

    const notification = {
      title: title || 'Notification',
      message: message || '',
      level: level || 'info',
      fields: fields || [],
    };

    const results = await hub.sendAll(notification);
    const allSuccess = results.every((r) => r.success);

    const record = {
      id: Date.now().toString(36),
      receivedAt: new Date().toISOString(),
      notification,
      results,
    };
    history.push(record);
    if (history.length > 100) history.shift();

    res.status(allSuccess ? 200 : 207).json({
      status: allSuccess ? 'sent' : 'partial',
      sent: results.filter((r) => r.success).length,
      failed: results.filter((r) => !r.success).length,
      details: results,
    });
  });

  router.get('/history', (req, res) => {
    const limit = parseInt(req.query.limit) || 20;
    res.json(history.slice(-limit).reverse());
  });

  router.get('/status', (req, res) => {
    res.json({
      activeChannels: hub.channelCount,
      channels: hub.activeChannels.map((c) => c.constructor.name),
      historyCount: history.length,
    });
  });

  return router;
}

module.exports = createWebhookRouter;
