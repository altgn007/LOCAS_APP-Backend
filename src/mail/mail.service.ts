import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';
import type { EnvironmentVariables } from '../config/env.validation.js';

/**
 * Sends mail over SMTP. Locally that is Mailpit (docker compose), which
 * catches every message and shows it at http://localhost:8025 instead of
 * delivering it. Without SMTP_HOST the message is only logged.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transport: Transporter | null;
  private readonly from: string;

  constructor(config: ConfigService<EnvironmentVariables, true>) {
    const host = config.get('SMTP_HOST', { infer: true });
    this.from = config.get('MAIL_FROM', { infer: true });
    this.transport = host
      ? createTransport({
          host,
          port: config.get('SMTP_PORT', { infer: true }),
          secure: false,
        })
      : null;
  }

  async send(to: string, subject: string, text: string): Promise<void> {
    if (!this.transport) {
      this.logger.warn(
        `SMTP not configured; mail to ${to} not sent: ${subject}`,
      );
      return;
    }
    await this.transport.sendMail({ from: this.from, to, subject, text });
  }
}
