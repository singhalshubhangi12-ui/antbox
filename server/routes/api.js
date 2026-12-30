const express = require('express');
const ticketController = require('../controllers/ticketController');
const aiController = require('../controllers/aiController');
const reviewController = require('../controllers/reviewController');
const auditController = require('../controllers/auditController');
const dashboardController = require('../controllers/dashboardController');
const dataStore = require('../services/dataStore');
const { DEMO_POLICIES } = require('../data/seedData');
const { validateTicketInput } = require('../middleware/validate');
const { createRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();
const aiRateLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 20 });

router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'TrustFlow AI API',
    storageMode: dataStore.getStorageMode(),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()),
    aiProvider: 'google-gemini',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  });
});

router.get('/policies', (req, res) => {
  res.json({ policies: DEMO_POLICIES });
});

// Tickets CRUD
router.post('/tickets', validateTicketInput, ticketController.createTicket);
router.get('/tickets', ticketController.getTickets);
router.get('/tickets/:id', ticketController.getTicketById);
router.put('/tickets/:id', ticketController.updateTicket);
router.delete('/tickets/:id', ticketController.deleteTicket);

// AI Analysis
router.post('/ai/analyze/:ticketId', aiRateLimiter, aiController.analyzeTicket);
router.get('/ai/analysis/:ticketId', aiController.getAnalysis);

// Human Review & Override Workflow
router.post('/reviews/:ticketId/approve', reviewController.approveTicket);
router.post('/reviews/:ticketId/reject', reviewController.rejectTicket);
router.post('/reviews/:ticketId/correct', reviewController.correctTicket);

// Audit Log & Dashboard Stats
router.get('/audit-logs', auditController.getAuditLogs);
router.get('/dashboard/stats', dashboardController.getDashboardStats);

// Reset ONLY demo data — real user-entered records are preserved
router.post('/demo/reset', async (req, res) => {
  try {
    await dataStore.resetDemoOnly();
    res.json({ message: 'Demo data reset successfully. Real records were preserved.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset demo data', details: err.message });
  }
});

module.exports = router;
