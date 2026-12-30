// Tracks recent ticket submissions to prevent accidental double-clicks / duplicate records
const recentSubmissions = new Map();

function validateTicketInput(req, res, next) {
  const {
    customerName,
    customerEmail,
    ticketTitle,
    description,
    purchaseAmount,
    requestedRefundAmount,
  } = req.body;

  if (!customerName || !String(customerName).trim()) {
    return res.status(400).json({ error: 'Customer name is required.' });
  }
  if (!ticketTitle || !String(ticketTitle).trim()) {
    return res.status(400).json({ error: 'Ticket title is required.' });
  }
  if (!description || String(description).trim().length < 10) {
    return res
      .status(400)
      .json({ error: 'Customer complaint / description must be at least 10 characters.' });
  }
  if (customerEmail && String(customerEmail).trim()) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(customerEmail).trim())) {
      return res.status(400).json({ error: 'Please provide a valid customer email address.' });
    }
  }

  const pAmt = Number(purchaseAmount ?? 0);
  const rAmt = Number(requestedRefundAmount ?? 0);
  if (Number.isNaN(pAmt) || pAmt < 0) {
    return res.status(400).json({ error: 'Purchase amount must be a valid non-negative number.' });
  }
  if (Number.isNaN(rAmt) || rAmt < 0) {
    return res
      .status(400)
      .json({ error: 'Requested refund amount must be a valid non-negative number.' });
  }

  // Duplicate submission guard (10-second window)
  const fingerprint = `${String(customerName).trim().toLowerCase()}|${String(ticketTitle)
    .trim()
    .toLowerCase()}|${String(req.body.orderId || '').trim().toLowerCase()}|${rAmt}`;
  const now = Date.now();
  const prev = recentSubmissions.get(fingerprint);
  if (prev && now - prev < 10000) {
    return res.status(409).json({
      error: 'Duplicate ticket submission detected. Please wait a few seconds before submitting again.',
    });
  }
  recentSubmissions.set(fingerprint, now);

  next();
}

module.exports = { validateTicketInput };
