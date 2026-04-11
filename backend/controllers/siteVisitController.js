const SiteVisit = require("../models/SiteVisit");
const { sendSiteVisitEmails } = require("../utils/emailService.js"); // ✅ destructured

exports.bookVisit = async (req, res) => {
  try {
    const { name, phone, address, date, note } = req.body;
    const userId = req.user.id;
    const emailId = req.user.email;

    const start = new Date(date);
    start.setHours(0, 0, 0, 0);

    const end = new Date(date);
    end.setHours(23, 59, 59, 999);

    const existing = await SiteVisit.findOne({
      user: userId,
      date: { $gte: start, $lte: end },
    });

    if (existing) {
      return res.status(400).json({
        message: "You already scheduled a visit for this date",
      });
    }

    const visit = await SiteVisit.create({
      user: userId,
      name,
      phone,
      address,
      date,
      note,
    });

    // ✅ email key matches what emailService expects
    sendSiteVisitEmails({ name, phone, address, date, note, email: emailId })
      .then(() => console.log("📧 Emails sent"))
      .catch((err) => console.error("⚠️ Email failed (visit still saved):", err.message));

    return res.status(201).json({
      message: "Visit scheduled successfully",
      visit,
    });

  } catch (err) {
    console.error("❌ Booking error:", err.message);
    return res.status(500).json({
      message: "Error scheduling visit. Please try again later.",
    });
  }
};