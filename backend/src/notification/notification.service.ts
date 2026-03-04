import { Injectable, Logger } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);
  private transporter: nodemailer.Transporter | null = null;
  private testAccount: { user: string; pass: string } | null = null;

  private async getTransporter() {
    if (this.transporter) return this.transporter;

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
      this.transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST ?? 'smtp.ethereal.email',
        port: parseInt(process.env.SMTP_PORT ?? '587', 10),
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
    } else {
      // Auto-create Ethereal test account
      this.testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: { user: this.testAccount.user, pass: this.testAccount.pass },
      });
      this.logger.log(`📧 Ethereal test account created: ${this.testAccount.user}`);
    }

    return this.transporter;
  }

  async sendBookingConfirmation(
    toEmail: string,
    passengerName: string,
    pnr: string,
    itinerary: any[],
  ) {
    const transport = await this.getTransporter();

    const itineraryHtml = itinerary
      .map(
        (j: any) =>
          `<tr>
            <td>${j.flightNumber}</td>
            <td>${j.origin} → ${j.destination}</td>
            <td>${j.departureDate} ${j.departureTime}</td>
            <td>${j.fareClass}</td>
            <td>${j.currency} ${j.price?.toLocaleString()}</td>
          </tr>`,
      )
      .join('');

    const mailOptions = {
      from: '"Qoomlee Airlines" <noreply@qoomlee.com>',
      to: toEmail,
      subject: `Booking Confirmed — PNR: ${pnr}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background: #1e40af; color: white; padding: 24px; text-align: center;">
            <h1 style="margin: 0;">✈️ Qoomlee Airlines</h1>
            <p style="margin: 4px 0 0;">Shine and fly, reach the sky.</p>
          </div>
          <div style="padding: 24px;">
            <h2>Booking Confirmed!</h2>
            <p>Dear <strong>${passengerName}</strong>,</p>
            <p>Your booking has been confirmed. Please save your PNR for future reference.</p>
            <div style="background: #f1f5f9; border-radius: 8px; padding: 16px; text-align: center; margin: 24px 0;">
              <p style="margin: 0; font-size: 14px; color: #64748b;">Passenger Name Record (PNR)</p>
              <p style="margin: 8px 0 0; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #1e40af;">${pnr}</p>
            </div>
            <h3>Your Itinerary</h3>
            <table style="width: 100%; border-collapse: collapse; margin-top: 8px;">
              <thead>
                <tr style="background: #e2e8f0;">
                  <th style="padding: 8px; text-align: left;">Flight</th>
                  <th style="padding: 8px; text-align: left;">Route</th>
                  <th style="padding: 8px; text-align: left;">Departure</th>
                  <th style="padding: 8px; text-align: left;">Class</th>
                  <th style="padding: 8px; text-align: left;">Price</th>
                </tr>
              </thead>
              <tbody>${itineraryHtml}</tbody>
            </table>
            <p style="margin-top: 24px; color: #64748b; font-size: 14px;">
              Online check-in opens 24 hours before departure. Visit our website and enter your PNR and last name.
            </p>
          </div>
          <div style="background: #f8fafc; padding: 16px; text-align: center; color: #94a3b8; font-size: 12px;">
            <p>© 2026 Qoomlee Airlines. All rights reserved.</p>
          </div>
        </div>
      `,
    };

    const info = await transport.sendMail(mailOptions);
    const previewUrl = nodemailer.getTestMessageUrl(info);
    if (previewUrl) {
      this.logger.log(`📧 Email sent! Preview: ${previewUrl}`);
    }

    return info;
  }
}
