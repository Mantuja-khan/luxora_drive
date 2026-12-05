const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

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
