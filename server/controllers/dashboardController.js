const dataStore = require('../services/dataStore');

exports.getDashboardStats = async (req, res) => {
  try {
    const sourceType = req.query.sourceType || 'all';
    const tickets = await dataStore.getTickets({ sourceType });
    const analyses = await dataStore.getAllAnalyses(tickets.map((t) => t.ticketId));

    const latestByTicket = new Map();
    for (const a of analyses) {
      if (!latestByTicket.has(a.ticketId)) latestByTicket.set(a.ticketId, a);
    }

    const totalTickets = tickets.length;
    const ticketsAnalysed = tickets.filter((t) => latestByTicket.has(t.ticketId)).length;
    const approvedRecommendations = tickets.filter((t) => t.status === 'Approved').length;
    const rejectedRecommendations = tickets.filter((t) => t.status === 'Rejected').length;
    const editedRecommendations = tickets.filter((t) => t.status === 'Edited & Approved').length;
    const ticketsAwaitingReview = tickets.filter(
      (t) => t.status === 'Pending Review' || t.status === 'New'
    ).length;

    const totalReviewed = approvedRecommendations + rejectedRecommendations + editedRecommendations;
    const overriddenCount = rejectedRecommendations + editedRecommendations;
    const humanOverrideRate =
      totalReviewed > 0 ? Math.round((overriddenCount / totalReviewed) * 100) : 0;
    const approvalRate =
      totalReviewed > 0 ? Math.round((approvedRecommendations / totalReviewed) * 100) : 0;

    // Confidence distribution from actual analyses
    const buckets = {
      '90-100%': 0,
      '70-89%': 0,
      '50-69%': 0,
      '< 50%': 0,
    };
    let uncertainCases = 0;
    for (const t of tickets) {
      const a = latestByTicket.get(t.ticketId);
      if (!a) continue;
      if (a.confidenceScore < 70) uncertainCases += 1;
      if (a.confidenceScore >= 90) buckets['90-100%'] += 1;
      else if (a.confidenceScore >= 70) buckets['70-89%'] += 1;
      else if (a.confidenceScore >= 50) buckets['50-69%'] += 1;
      else buckets['< 50%'] += 1;
    }

    const demoCount = tickets.filter((t) => t.sourceType === 'demo').length;
    const realCount = tickets.filter((t) => t.sourceType === 'real').length;

    const recentActivity = tickets.slice(0, 6).map((t) => ({
      ...t,
      analysis: latestByTicket.get(t.ticketId) || null,
    }));

    res.json({
      sourceTypeFilter: sourceType,
      totalTickets,
      ticketsAnalysed,
      approvedRecommendations,
      rejectedRecommendations,
      editedRecommendations,
      ticketsAwaitingReview,
      totalReviewed,
      humanOverrideRate,
      approvalRate,
      uncertainCases,
      correctedRecommendations: overriddenCount,
      ticketVolumeBySource: { demo: demoCount, real: realCount },
      confidenceDistribution: Object.entries(buckets).map(([bucket, count]) => ({
        bucket,
        count,
      })),
      recentActivity,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute dashboard statistics', details: err.message });
  }
};
