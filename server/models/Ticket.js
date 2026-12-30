const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, default: '', trim: true },
    ticketTitle: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: [
        'Refund Request',
        'Billing Dispute',
        'Damaged Item',
        'Subscription Cancellation',
        'Escalation',
      ],
      default: 'Refund Request',
    },
    orderId: { type: String, default: '', trim: true },
    purchaseDate: { type: String, default: '', trim: true },
    productName: { type: String, default: '', trim: true },
    purchaseAmount: { type: Number, default: 0, min: 0 },
    requestedRefundAmount: { type: Number, default: 0, min: 0 },
    additionalNotes: { type: String, default: '', trim: true },
    policyText: { type: String, default: '', trim: true },
    sourceType: {
      type: String,
      enum: ['demo', 'real'],
      default: 'real',
      index: true,
    },
    status: {
      type: String,
      enum: ['New', 'Pending Review', 'Approved', 'Rejected', 'Edited & Approved'],
      default: 'New',
    },
    humanDecision: { type: String, default: '' },
    correctionReason: { type: String, default: '' },
    reviewedBy: { type: String, default: '' },
    reviewedAt: { type: Date },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', TicketSchema);
