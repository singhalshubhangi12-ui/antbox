const mongoose = require('mongoose');

const EvidenceSchema = new mongoose.Schema(
  {
    sourceDocument: { type: String, required: true },
    policySection: { type: String, required: true },
    explanation: { type: String, required: true },
    verificationStatus: {
      type: String,
      enum: ['Verified', 'Requires Review', 'Conflict Detected'],
      default: 'Requires Review',
    },
  },
  { _id: false }
);

const ConflictingSourceSchema = new mongoose.Schema(
  {
    version: { type: String, required: true },
    documentName: { type: String, required: true },
    window: { type: String, required: true },
    summary: { type: String, required: true },
  },
  { _id: false }
);

const AIAnalysisSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, index: true },
    complaintCategory: { type: String, default: 'Refund Request' },
    severityLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      default: 'Medium',
    },
    sentiment: {
      type: String,
      enum: ['Positive', 'Neutral', 'Frustrated', 'Angry'],
      default: 'Neutral',
    },
    priorityLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Urgent'],
      default: 'Medium',
    },
    recommendation: { type: String, required: true },
    recommendedResolution: { type: String, default: '' },
    confidenceScore: { type: Number, min: 0, max: 100, required: true },
    explanation: { type: String, required: true },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    keyEvidence: { type: [String], default: [] },
    evidence: { type: [EvidenceSchema], default: [] },
    missingInformation: { type: [String], default: [] },
    conflictingSources: { type: [ConflictingSourceSchema], default: [] },
    requiresHumanReview: { type: Boolean, default: true },
    recommendedNextAction: { type: String, default: 'Human Team Lead review required' },
    analysisMode: {
      type: String,
      enum: ['real-ai', 'simulated'],
      default: 'real-ai',
    },
    modelUsed: { type: String, default: 'gemini-2.5-flash' },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('AIAnalysis', AIAnalysisSchema);
