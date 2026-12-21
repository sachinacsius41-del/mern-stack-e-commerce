
import nodemailer from 'nodemailer';

const sendEmail = async ({ to, subject, html, text }) => {
  const {
    EMAIL_HOST,
    EMAIL_PORT,
    EMAIL_USER,
    EMAIL_PASS,
    EMAIL_FROM,
  } = process.env;

  if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS) {
    throw new Error(
      'Email service is not configured. Check EMAIL_HOST, EMAIL_USER and EMAIL_PASS.',
    );
  }

  const port = Number(EMAIL_PORT || 587);

  const transporter = nodemailer.createTransport({
    host: EMAIL_HOST,
    port,
    secure: port === 465,
    auth: {
      user: EMAIL_USER,
      pass: EMAIL_PASS,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });

  try {
    const result = await transporter.sendMail({
      from: EMAIL_FROM || EMAIL_USER,
      to,
      subject,
      text,
      html,
    });

    console.log('Email sent successfully:', {
      messageId: result.messageId,
      to,
    });

    return result;
  } catch (error) {
    console.error('SMTP EMAIL ERROR:', {
      message: error.message,
      code: error.code,
      response: error.response,
      responseCode: error.responseCode,
      command: error.command,
    });

    throw error;
  }
};

export default sendEmail;
