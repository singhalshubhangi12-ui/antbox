const dataStore = require('../services/dataStore');

exports.getAuditLogs = async (req, res) => {
  try {
    const {
      sourceType = 'all',
      humanAction = 'All',
      ticketId = '',
      dateFrom = '',
      dateTo = '',
      search = '',
    } = req.query;

    let logs = await dataStore.getAuditLogs({ sourceType, humanAction, ticketId });

    if (dateFrom) {
      const fromTs = new Date(dateFrom).getTime();
      if (!Number.isNaN(fromTs)) {
        logs = logs.filter((l) => new Date(l.createdAt).getTime() >= fromTs);
      }
    }
    if (dateTo) {
      const toTs = new Date(dateTo).getTime() + 24 * 60 * 60 * 1000 - 1;
      if (!Number.isNaN(toTs)) {
        logs = logs.filter((l) => new Date(l.createdAt).getTime() <= toTs);
      }
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      logs = logs.filter(
        (l) =>
          l.ticketId.toLowerCase().includes(q) ||
          (l.customerName || '').toLowerCase().includes(q) ||
          l.originalRecommendation.toLowerCase().includes(q) ||
          l.finalRecommendation.toLowerCase().includes(q) ||
          l.correctionReason.toLowerCase().includes(q)
      );
    }

    res.json({ auditLogs: logs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load audit logs', details: err.message });
  }
};
