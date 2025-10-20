import nodemailer from 'nodemailer';
import { config } from '../config/index.js';
import util from 'util';

let transporter = null;
let usingEthereal = false;
let providerName = 'none';


async function buildTransporter() {
  if (transporter) return transporter;

  const smtpHost = (process.env.SEND_SMTP_HOST || config.sendgrid.host || '').toString().trim();
  const smtpPort = Number((process.env.SEND_SMTP_PORT || config.sendgrid.port || 587));
  const smtpUser = (process.env.SEND_SMTP_USER || config.sendgrid.user || '').toString().trim();
  const smtpPass = (process.env.SEND_SMTP_PASS || config.sendgrid.pass || '').toString().trim();

  if (smtpHost && smtpUser && smtpPass) {
    providerName = `SMTP (${smtpHost})`;
    transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: { user: smtpUser, pass: smtpPass },
      tls: { rejectUnauthorized: false }
    });

    try {
      await transporter.verify();
      console.info('[email.service]', providerName, 'transporter ready', smtpHost, smtpPort);
    } catch (err) {
      // still return transporter; sendMail will surface errors, but log clearly
      console.warn('[email.service]', providerName, 'transporter verify failed:', err && err.message ? err.message : err);
    }
    return transporter;
  }

  // 2) Ethereal for development
  if ((process.env.NODE_ENV || config.nodeEnv) === 'development') {
    const testAccount = await nodemailer.createTestAccount();
    transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: { user: testAccount.user, pass: testAccount.pass }
    });
    usingEthereal = true;
    providerName = 'Ethereal (dev)';
    console.info('[email.service] Using Ethereal test account for emails. Preview URLs will be logged.');
    return transporter;
  }

  throw new Error('No SMTP configuration found. Set SEND_SMTP_HOST / SEND_SMTP_USER / SEND_SMTP_PASS in .env');
}


export async function sendMail({ to, subject, html, text }) {
  if (!to) throw new Error('Missing "to" in sendMail');

  const t = await buildTransporter();

  const from = (process.env.FROM_EMAIL || config.fromEmail || 'no-reply@telemed.local').toString().trim();

  
  console.info('[email.service] sending email via', providerName, 'from', from, 'to', to);

  const info = await t.sendMail({
    from,
    to,
    subject: subject || '(no subject)',
    text: text || undefined,
    html: html || undefined
  });


  if (usingEthereal) {
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.info('[email.service] Ethereal preview URL:', preview);
  }

  return info;
}


export async function sendOTPEmail(to, otp) {
  const minutes = Number(process.env.OTP_EXPIRY_MINUTES || 10);
  const subject = 'Your TeleMed OTP';
  const html = `<p>Your TeleMed OTP is <b>${otp}</b>. It will expire in ${minutes} minutes.</p>`;
  const text = `Your TeleMed OTP is ${otp}. It will expire in ${minutes} minutes.`;

  try {
    return await sendMail({ to, subject, html, text });
  } catch (err) {
    console.error('[email.service] sendOTPEmail failed:', err && err.message ? err.message : err);
    throw err;
  }
}
