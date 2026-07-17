// import nodemailer from 'nodemailer';
import sgMail from '@sendgrid/mail';
import ApiError from './apierror.js';
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
export default class Email {
  constructor(user, url) {
    this.to = user.email;
    this.firstName = user?.name?.split(' ')[0];
    this.url = url;
    this.from = process.env.SENDGRID_EMAIL_FROM;
    // Set the SendGrid API key once in the constructor
    console.log(process.env.SENDGRID_APIKEY);
    sgMail.setApiKey(process.env.SENDGRID_APIKEY);
  }
  // Create transporter
  // transporter = nodemailer.createTransport({
  //   host: process.env.EMAIL_HOST,
  //   port: process.env.EMAIL_PORT,
  //   secure: false, // If false, use TLS, otherwise SSL
  //   auth: {
  //     user: process.env.EMAIL_USER,
  //     pass: process.env.EMAIL_PASSWORD,
  //   },
  // });

  // Send email method
  async send(subject) {
  const mailOptions = {
    from: this.from,
    to: this.to,
    subject,
    text: `Hello ${this.firstName},\n\nPlease use the following link to reset your password: ${this.url}\n\nThe link is valid for 10 minutes.`,
    html: `<p>Hello <strong>${this.firstName}</strong>,</p>
           <p>Please use the following link to reset your password:</p>
           <a href="${this.url}">${this.url}</a>
           <p>The link is valid for 10 minutes.</p>`,
  };

  const MAX_RETRIES = 3;
  let lastError;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      await sgMail.send(mailOptions);
      console.log(`✅ Email sent successfully (attempt ${attempt})`);
      return; 
    } catch (error) {
      lastError = error;
      const status = error?.code || error?.response?.statusCode;
      const isRetryable = status === 429 || (status >= 500 && status < 600);

      if (!isRetryable || attempt === MAX_RETRIES) {
        console.error(`Email failed on attempt ${attempt}:`, error?.message || error);
        break;
      }

      const backoffMs = 500 * 2 ** (attempt - 1);
      console.warn(`Attempt ${attempt} failed (status ${status}), retrying in ${backoffMs}ms...`);
      await wait(backoffMs);
    }
  }

  throw new ApiError('Error in sending mail. Try again later.', 500);
}

  async sendPasswordReset() {
    const subject = 'Your password reset token (valid for only 10 minutes)';
    await this.send(subject);
  }
}
