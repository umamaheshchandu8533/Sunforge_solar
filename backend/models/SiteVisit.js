// models/SiteVisit.js
const mongoose = require("mongoose");

const siteVisitSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  name: String,
  phone: String,
  address: String,
  date: {
    type: Date,
    required: true,
  },
  note: String,
}, { timestamps: true });

module.exports = mongoose.model("SiteVisit", siteVisitSchema);