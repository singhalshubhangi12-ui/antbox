const dataStore = require('../services/dataStore');
const { analyzeComplaintWithGemini, GeminiServiceError } = require('../services/geminiService');
const { runSimulatedAnalysis } = require('../services/aiService');

exports.analyzeTicket = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const ticket = await dataStore.getTicketById(ticketId);
    if (!ticket) {
      return res.status(404).json({ error: `Ticket ${ticketId} not found.` });
    }

    let aiResult;
    if (ticket.sourceType === 'real') {
      // Real complaints MUST use the real Google Gemini API — never silently fall back to fake results
      aiResult = await analyzeComplaintWithGemini(ticket);
    } else {
      // Demo tickets: use Gemini if configured, otherwise preserve simulated demo behavior
      if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
        aiResult = await analyzeComplaintWithGemini(ticket);
      } else {
        aiResult = runSimulatedAnalysis(ticket);
      }
    }

    const analysisDoc = {
      ticketId: ticket.ticketId,
      ...aiResult,
      createdAt: new Date().toISOString(),
    };

    const savedAnalysis = await dataStore.saveAnalysis(analysisDoc);

    let updatedTicket = ticket;
    if (ticket.status === 'New') {
      updatedTicket = await dataStore.updateTicket(ticket.ticketId, {
        status: 'Pending Review',
      });
    }

    res.status(201).json({
      ticket: { ...updatedTicket, analysis: savedAnalysis },
      analysis: savedAnalysis,
    });
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      return res.status(err.statusCode).json({
        error: err.message,
        code: err.code,
      });
    }
    res.status(500).json({ error: 'AI analysis failed', details: err.message });
  }
};

exports.getAnalysis = async (req, res) => {
  try {
    const { ticketId } = req.params;
    const analysis = await dataStore.getLatestAnalysis(ticketId);
    if (!analysis) {
      return res.status(404).json({ error: `No AI analysis found for ticket ${ticketId}.` });
    }
    res.json({ analysis });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch AI analysis', details: err.message });
  }
};
