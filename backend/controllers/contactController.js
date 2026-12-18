import tls from "tls";

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const escapeImapString = (str = "") =>
  String(str).replace(/\\/g, "\\\\").replace(/"/g, '\\"');

/**
 * Delivers an enquiry email directly into Gmail's INBOX folder via IMAP APPEND.
 * Why: Sending through Gmail SMTP with SMTP_USER === CONTACT_TO_EMAIL causes
 * Gmail to save a duplicate copy in [Gmail]/Sent Mail as well as Inbox.
 * Appending to INBOX places the unread message in Inbox only.
 */
const appendToGmailInbox = ({ smtpUser, smtpPass, rawMessage }) =>
  new Promise((resolve, reject) => {
    const rawBuf = Buffer.isBuffer(rawMessage)
      ? rawMessage
      : Buffer.from(String(rawMessage), "utf8");

    const socket = tls.connect(993, "imap.gmail.com", {
      servername: "imap.gmail.com",
    });
    socket.setTimeout(15000);

    let settled = false;
    let buffer = "";
    let stage = "greeting"; // greeting -> login -> append_prompt -> append_done -> logout

    const finish = (err) => {
      if (settled) return;
      settled = true;
      try {
        socket.destroy();
      } catch {
        // ignore socket cleanup errors
      }
      if (err) reject(err);
      else resolve(true);
    };

    socket.on("timeout", () => finish(new Error("Gmail IMAP connection timed out")));
    socket.on("error", (err) => finish(err));

    const handleLine = (line) => {
      if (stage === "greeting") {
        if (line.startsWith("* OK")) {
          stage = "login";
          socket.write(
            `A001 LOGIN "${escapeImapString(smtpUser)}" "${escapeImapString(smtpPass)}"\r\n`
          );
        } else if (line.startsWith("* BYE") || line.startsWith("* NO")) {
          finish(new Error(`IMAP greeting rejected: ${line}`));
        }
        return;
      }

      if (stage === "login") {
        if (/^A001 OK/i.test(line)) {
          stage = "append_prompt";
          socket.write(`A002 APPEND "INBOX" () {${rawBuf.length}}\r\n`);
        } else if (/^A001 (NO|BAD)/i.test(line)) {
          finish(new Error(`IMAP login failed: ${line}`));
        }
        return;
      }

      if (stage === "append_prompt") {
        if (line.startsWith("+")) {
          stage = "append_done";
          socket.write(rawBuf);
          socket.write("\r\n");
        } else if (/^A002 (NO|BAD)/i.test(line)) {
          finish(new Error(`IMAP APPEND rejected: ${line}`));
        }
        return;
      }

      if (stage === "append_done") {
        if (/^A002 OK/i.test(line)) {
          stage = "logout";
          socket.write("A003 LOGOUT\r\n");
          finish(null);
        } else if (/^A002 (NO|BAD)/i.test(line)) {
          finish(new Error(`IMAP APPEND failed: ${line}`));
        }
      }
    };

    socket.on("data", (chunk) => {
      buffer += chunk.toString("latin1");
      const lines = buffer.split("\r\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (settled) return;
        handleLine(line);
      }
    });
  });

// POST /api/contact
export const sendContactEmail = async (req, res) => {
  try {
    const name = String(req.body?.name || "").trim();
    const phone = String(req.body?.phone || "").trim();
    const email = String(req.body?.email || "").trim();
    const serviceType = String(req.body?.serviceType || "Luxury / Supercar Rental").trim();
    const location = String(req.body?.location || "Al Barsha").trim();
    const message = String(req.body?.message || "").trim();

    if (!name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, phone/WhatsApp number, and message are required.",
      });
    }

    const smtpUser = (process.env.SMTP_USER || "luxoradriveuae@gmail.com").trim();
    const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").trim();
    const toEmail = (process.env.CONTACT_TO_EMAIL || "luxoradriveuae@gmail.com").trim();

    if (!smtpPass) {
      return res.status(503).json({
        success: false,
        message: "Email service is not configured yet. Please set SMTP_PASS in backend/.env.",
      });
    }

    const { default: nodemailer } = await import("nodemailer");

    const subject = `Luxora Drive Inquiry: ${serviceType} - ${name}`;

    const text = [
      "New Website Contact Inquiry - Luxora Drive",
      "-------------------------------------------",
      `Name: ${name}`,
      `Phone / WhatsApp: ${phone}`,
      `Email: ${email || "Not provided"}`,
      `Service: ${serviceType}`,
      `Location: ${location}`,
      "",
      "Message:",
      message,
    ].join("\n");

    const html = `
      <div style="font-family: Arial, sans-serif; color: #111827; max-width: 600px; line-height: 1.5;">
        <h2 style="margin: 0 0 12px; color: #111827; border-bottom: 2px solid #FFE600; padding-bottom: 8px;">
          New Inquiry - Luxora Drive Dubai
        </h2>
        <p style="margin: 6px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p style="margin: 6px 0;"><strong>Phone / WhatsApp:</strong> ${escapeHtml(phone)}</p>
        <p style="margin: 6px 0;"><strong>Email:</strong> ${escapeHtml(email || "Not provided")}</p>
        <p style="margin: 6px 0;"><strong>Service:</strong> ${escapeHtml(serviceType)}</p>
        <p style="margin: 6px 0;"><strong>Location:</strong> ${escapeHtml(location)}</p>
        <div style="margin-top: 14px; padding: 12px; background: #f9fafb; border-left: 3px solid #111827;">
          <p style="margin: 0 0 6px;"><strong>Message:</strong></p>
          <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(message)}</p>
        </div>
      </div>
    `;

    // Safe sender label that does not trigger Gmail "me" / Sent self-copy semantics
    const safeSenderName = name.replace(/["\r\n<>]/g, "").trim() || "Luxora Drive Customer";
    const customerIsValidExternal =
      email &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
      email.toLowerCase() !== toEmail.toLowerCase();
    const inboxFromHeader = customerIsValidExternal
      ? `"${safeSenderName}" <${email}>`
      : `"Luxora Drive Website (${safeSenderName})" <no-reply@luxoradrive.com>`;

    const sameAccountGmail = smtpUser.toLowerCase() === toEmail.toLowerCase();

    if (sameAccountGmail) {
      try {
        const composer = nodemailer.createTransport({
          streamTransport: true,
          newline: "windows",
          buffer: true,
        });
        const built = await composer.sendMail({
          from: inboxFromHeader,
          to: toEmail,
          ...(email ? { replyTo: email } : {}),
          subject,
          text,
          html,
        });
        await appendToGmailInbox({
          smtpUser,
          smtpPass,
          rawMessage: built.message,
        });
        return res.json({
          success: true,
          message: "Inquiry sent successfully.",
        });
      } catch (imapErr) {
        console.warn("[Contact Email] IMAP INBOX append failed, falling back to SMTP:", imapErr?.message || imapErr);
      }
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"Luxora Drive Website" <${smtpUser}>`,
      to: toEmail,
      ...(email ? { replyTo: email } : {}),
      subject,
      text,
      html,
    });

    return res.json({
      success: true,
      message: "Inquiry sent successfully.",
    });
  } catch (error) {
    console.error("[Contact Email Error]:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to send email right now. Please try again or contact us on WhatsApp.",
    });
  }
};
