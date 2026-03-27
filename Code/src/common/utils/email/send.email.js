import nodemailer from "nodemailer";
import {
  Application_Name,
  EMAIL_APP,
  EMAIL_APP_PASSWORD,
} from "../../../../config/config.service.js";

export const sendEmail = async ({
  to,
  cc,
  bcc,
  subject,
  html,
  attachments,
} = {}) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: `${EMAIL_APP}`,
      pass: `${EMAIL_APP_PASSWORD}`,
    },
  });

  // Send an email using async/await
  const info = await transporter.sendMail({
    from: `"${Application_Name}" <${EMAIL_APP}>`,
    to,
    cc,
    bcc,
    subject,
    html, // HTML version of the message
    attachments,
  });

  console.log("Message sent:", info.messageId);
};
