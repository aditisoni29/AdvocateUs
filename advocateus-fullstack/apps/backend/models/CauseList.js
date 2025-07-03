const mongoose = require('mongoose');

const CauseListSchema = new mongoose.Schema({
  caseNumber: { type: String, required: true },
  partyName: { type: String, required: true },
  hearingDate: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('CauseList', CauseListSchema);
