import nodemailer from "nodemailer";

const isValidEmail = (email) =>
  typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());


// Send email using nodemailer
export const sendMail = async (userEmail, emailSubject, emailBody) => {
  const to = userEmail?.trim() || "";
  const subject = emailSubject?.trim() || "";
  const htmlBody = emailBody?.trim() || "";

  if (!isValidEmail(to)) throw new Error("Invalid recipient email");
  if (!subject) throw new Error("Email subject is required");
  if (!htmlBody) throw new Error("Email body is required");

  const rawAuthEmail = process.env.AUTH_EMAIL || process.env.EMAIL_USER;
  const rawAuthPass = process.env.AUTH_PASS || process.env.EMAIL_PASS;
  const authEmail = rawAuthEmail?.trim();
  // Gmail app passwords are often stored as 4-char groups with spaces.
  const authPass = rawAuthPass?.replace(/\s+/g, "");
  const dryRun = process.env.EMAIL_DRY_RUN?.toLowerCase() === "true";

  if (!dryRun && (!authEmail || !authPass)) {
    throw new Error("Missing email credentials (AUTH_EMAIL/AUTH_PASS or EMAIL_USER/EMAIL_PASS)");
  }

  if (dryRun) {
    return {
      messageId: "dry-run",
      accepted: [to],
      rejected: [],
      response: "EMAIL_DRY_RUN enabled: mail not sent",
      dryRun: true,
    };
  }

  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: authEmail, pass: authPass },
    });

    const info = await transporter.sendMail({ from: authEmail, to, subject, html: htmlBody });
    return { ...info, dryRun: false };
  } catch (error) {
    console.error("Error sending email:", error.message);
    throw error;
  }
};