const mongoose = require('mongoose');

const ELibraryDocSchema = new mongoose.Schema({
  title: { type: String, required: true },
  citation: { type: String },
  link: { type: String, required: true, unique: true },
  summary: { type: String },
  date: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('ELibraryDoc', ELibraryDocSchema);
