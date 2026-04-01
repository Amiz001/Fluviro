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

  const authEmail = process.env.AUTH_EMAIL;
  const authPass = process.env.AUTH_PASS;
  const dryRun = process.env.EMAIL_DRY_RUN?.toLowerCase() === "true";

  if (!dryRun && (!authEmail || !authPass)) throw new Error("Missing AUTH_EMAIL or AUTH_PASS");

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