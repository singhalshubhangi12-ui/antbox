const dataStore = require('../services/dataStore');

exports.createTicket = async (req, res) => {
  try {
    const {
      customerName,
      customerEmail,
      ticketTitle,
      description,
      category,
      orderId,
      purchaseDate,
      productName,
      purchaseAmount,
      requestedRefundAmount,
      additionalNotes,
      policyText,
    } = req.body;

    const existing = await dataStore.getTickets();
    const realCount = existing.filter((t) => t.sourceType === 'real').length;
    const ticketId = `REAL-${1001 + realCount}-${Math.floor(100 + Math.random() * 900)}`;

    const newTicket = {
      ticketId,
      customerName: customerName.trim(),
      customerEmail: (customerEmail || '').trim(),
      ticketTitle: ticketTitle.trim(),
      description: description.trim(),
      category: category || 'Refund Request',
      orderId: (orderId || '').trim(),
      purchaseDate: (purchaseDate || '').trim(),
      productName: (productName || '').trim(),
      purchaseAmount: Number(purchaseAmount) || 0,
      requestedRefundAmount: Number(requestedRefundAmount) || 0,
      additionalNotes: (additionalNotes || '').trim(),
      policyText: (policyText || '').trim(),
      sourceType: 'real',
      status: 'New',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const created = await dataStore.createTicket(newTicket);
    res.status(201).json({ ticket: created });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create ticket', details: err.message });
  }
};

exports.getTickets = async (req, res) => {
  try {
    const { sourceType = 'all', status = 'All', search = '' } = req.query;
    let tickets = await dataStore.getTickets({ sourceType, status });

    if (search.trim()) {
      const q = search.toLowerCase();
      tickets = tickets.filter(
        (t) =>
          t.ticketId.toLowerCase().includes(q) ||
          (t.ticketTitle || '').toLowerCase().includes(q) ||
          t.customerName.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          (t.orderId || '').toLowerCase().includes(q)
      );
    }

    const analyses = await dataStore.getAllAnalyses(tickets.map((t) => t.ticketId));
    const latestByTicket = new Map();
    for (const a of analyses) {
      if (!latestByTicket.has(a.ticketId)) {
        latestByTicket.set(a.ticketId, a);
      }
    }

    const enriched = tickets.map((t) => ({
      ...t,
      analysis: latestByTicket.get(t.ticketId) || null,
    }));

    res.json({ tickets: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tickets', details: err.message });
  }
};

exports.getTicketById = async (req, res) => {
  try {
    const ticket = await dataStore.getTicketById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ error: `Ticket ${req.params.id} not found.` });
    }
    const analysis = await dataStore.getLatestAnalysis(ticket.ticketId);
    res.json({ ticket: { ...ticket, analysis } });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch ticket', details: err.message });
  }
};

exports.updateTicket = async (req, res) => {
  try {
    const allowed = [
      'customerName',
      'customerEmail',
      'ticketTitle',
      'description',
      'category',
      'orderId',
      'purchaseDate',
      'productName',
      'purchaseAmount',
      'requestedRefundAmount',
      'additionalNotes',
      'policyText',
      'status',
    ];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const updated = await dataStore.updateTicket(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ error: `Ticket ${req.params.id} not found.` });
    }
    res.json({ ticket: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update ticket', details: err.message });
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const deleted = await dataStore.deleteTicket(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: `Ticket ${req.params.id} not found.` });
    }
    res.json({ message: `Ticket ${req.params.id} deleted.`, ticket: deleted });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete ticket', details: err.message });
  }
};
