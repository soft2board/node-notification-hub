const nodemailer = require('nodemailer');

class EmailChannel {
  constructor(config) {
    this.config = config;
    this.transporter = null;
  }

  isConfigured() {
    return Boolean(this.config.host && this.config.user && this.config.pass);
  }

  async ensureTransporter() {
    if (!this.transporter) {
      this.transporter = nodemailer.createTransport({
        host: this.config.host,
        port: parseInt(this.config.port) || 587,
        secure: parseInt(this.config.port) === 465,
        auth: {
          user: this.config.user,
          pass: this.config.pass,
        },
      });
    }
    return this.transporter;
  }

  async send({ title, message, level, fields }) {
    const transporter = await this.ensureTransporter();
    const html = this.buildHtml({ title, message, level, fields });

    await transporter.sendMail({
      from: this.config.from,
      to: this.config.to,
      subject: `[${level?.toUpperCase() || 'INFO'}] ${title || 'Notification'}`,
      html,
    });
  }

  buildHtml({ title, message, level, fields }) {
    const color =
      level === 'error' ? '#FF0000' :
      level === 'warn' ? '#FFA500' :
      level === 'success' ? '#2EB67D' :
      '#36A64F';

    let fieldsHtml = '';
    if (fields && fields.length) {
      fieldsHtml = fields
        .map(
          (f) => `<tr><td style="padding:4px 8px;font-weight:bold">${f.label}</td><td style="padding:4px 8px">${f.value}</td></tr>`
        )
        .join('');
    }

    return `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
        <div style="background:${color};color:white;padding:12px 20px;font-size:18px;font-weight:bold">
          ${title || 'Notification'}
        </div>
        <div style="padding:20px;border:1px solid #ddd;border-top:0">
          <p>${message}</p>
          ${fieldsHtml ? `<table style="width:100%;border-collapse:collapse">${fieldsHtml}</table>` : ''}
          <p style="color:#999;font-size:12px;margin-top:20px">Sent via Notification Hub</p>
        </div>
      </div>
    `;
  }
}

module.exports = EmailChannel;
