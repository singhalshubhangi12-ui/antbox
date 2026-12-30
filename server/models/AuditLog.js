const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, index: true },
    customerName: { type: String, default: 'Customer' },
    originalRecommendation: { type: String, required: true },
    finalRecommendation: { type: String, required: true },
    humanAction: {
      type: String,
      enum: ['Approved', 'Rejected', 'Edited'],
      required: true,
    },
    correctionReason: {
      type: String,
      default: 'N/A — AI recommendation verified and approved',
    },
    confidenceScore: { type: Number, min: 0, max: 100, required: true },
    sourceType: {
      type: String,
      enum: ['demo', 'real'],
      default: 'real',
      index: true,
    },
    performedBy: { type: String, default: 'Support Team Lead' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', AuditLogSchema);
