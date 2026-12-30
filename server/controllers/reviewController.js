const dataStore = require('../services/dataStore');

async function handleReviewAction(req, res, action) {
  try {
    const { ticketId } = req.params;
    const { finalRecommendation, correctionReason, performedBy } = req.body;

    const ticket = await dataStore.getTicketById(ticketId);
    if (!ticket) {
      return res.status(404).json({ error: `Ticket ${ticketId} not found.` });
    }

    const analysis = await dataStore.getLatestAnalysis(ticketId);
    if (!analysis) {
      return res.status(400).json({
        error: `Ticket ${ticketId} must be analysed before a human review decision can be recorded.`,
      });
    }

    if (
      action === 'Approved' &&
      analysis.conflictingSources &&
      analysis.conflictingSources.length > 0
    ) {
      return res.status(400).json({
        error:
          'Automatic approval is blocked when conflicting policy sources exist. Please reject or edit with a manual decision.',
      });
    }

    if ((action === 'Rejected' || action === 'Edited') && (!correctionReason || !correctionReason.trim())) {
      return res.status(400).json({
        error: 'A correction reason is required when rejecting or editing an AI recommendation.',
      });
    }

    const newStatus =
      action === 'Approved' ? 'Approved' : action === 'Rejected' ? 'Rejected' : 'Edited & Approved';
    const resolvedFinal =
      action === 'Approved'
        ? analysis.recommendation
        : (finalRecommendation || '').trim() || 'Manual override applied';
    const reasonText =
      action === 'Approved'
        ? (correctionReason || '').trim() || 'Human verified evidence and approved AI recommendation'
        : correctionReason.trim();
    const reviewer = performedBy || 'Ananya Sharma (Team Lead)';

    const updatedTicket = await dataStore.updateTicket(ticketId, {
      status: newStatus,
      humanDecision: resolvedFinal,
      correctionReason: reasonText,
      reviewedBy: reviewer,
      reviewedAt: new Date().toISOString(),
    });

    const auditLog = await dataStore.createAuditLog({
      ticketId: ticket.ticketId,
      customerName: ticket.customerName,
      originalRecommendation: analysis.recommendation,
      finalRecommendation: resolvedFinal,
      humanAction: action,
      correctionReason: reasonText,
      confidenceScore: analysis.confidenceScore,
      sourceType: ticket.sourceType,
      performedBy: reviewer,
      createdAt: new Date().toISOString(),
    });

    res.json({
      ticket: { ...updatedTicket, analysis },
      auditLog,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record review decision', details: err.message });
  }
}

exports.approveTicket = (req, res) => handleReviewAction(req, res, 'Approved');
exports.rejectTicket = (req, res) => handleReviewAction(req, res, 'Rejected');
exports.correctTicket = (req, res) => handleReviewAction(req, res, 'Edited');
