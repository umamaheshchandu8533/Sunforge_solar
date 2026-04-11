const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendSiteVisitEmails = async ({ name, phone, address, date, note, email }) => {
  const formattedDate = new Date(date).toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const userMail = {
    from: `"Sunforge Solar" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: "✅ Site Visit Confirmed!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background: #1a1a2e; padding: 24px; text-align: center;">
          <h1 style="color: #fff; margin: 0;">Visit Confirmed 🏠</h1>
        </div>
        <div style="padding: 24px;">
          <p>Hi <strong>${name}</strong>,</p>
          <p>Your site visit has been successfully scheduled. Here are your details:</p>
          <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📅 Date</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${formattedDate}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📍 Address</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${address}</td>
            </tr>
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📞 Phone</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📝 Note</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${note || "NA"}</td>
            </tr>
          </table>
          <p>Our team will reach out to confirm timing. See you soon!</p>
          <p style="color: #888; font-size: 13px;">If you didn't book this, please contact us immediately.</p>
        </div>
        <div style="background: #f5f5f5; padding: 12px; text-align: center; font-size: 12px; color: #999;">
          © 2026 Sunforge Solar. All rights reserved.
        </div>
      </div>
    `,
  };

  const ownerMail = {
    from: `"Booking System" <${process.env.EMAIL_USER}>`,
    to: process.env.OWNER_EMAIL,
    subject: `🔔 New Site Visit Booked — ${name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background: #e63946; padding: 24px; text-align: center;">
          <h1 style="color: #fff; margin: 0;">New Booking Alert 🔔</h1>
        </div>
        <div style="padding: 24px;">
          <p>A new site visit has been scheduled. Details below:</p>
          <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">👤 Name</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📧 Email</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${email}</td>
            </tr>
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📞 Phone</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${phone}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📅 Date</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${formattedDate}</td>
            </tr>
            <tr style="background: #f5f5f5;">
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📍 Address</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${address}</td>
            </tr>
            <tr>
              <td style="padding: 10px; font-weight: bold; border: 1px solid #ddd;">📝 Note</td>
              <td style="padding: 10px; border: 1px solid #ddd;">${note || "NA"}</td>
            </tr>
          </table>
        </div>
      </div>
    `,
  };

  await Promise.all([
    transporter.sendMail(userMail),
    transporter.sendMail(ownerMail),
  ]);
};

module.exports = { sendSiteVisitEmails };