const { GoogleGenAI, Type } = require('@google/genai');

class GeminiServiceError extends Error {
  constructor(message, statusCode = 502, code = 'GEMINI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    complaintCategory: { type: Type.STRING },
    severityLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Critical'] },
    sentiment: { type: Type.STRING, enum: ['Positive', 'Neutral', 'Frustrated', 'Angry'] },
    priorityLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High', 'Urgent'] },
    confidenceScore: { type: Type.NUMBER },
    recommendedResolution: { type: Type.STRING },
    riskLevel: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
    explanation: { type: Type.STRING },
    recommendedNextAction: { type: Type.STRING },
    keyEvidence: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    missingInformation: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    evidence: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sourceDocument: { type: Type.STRING },
          policySection: { type: Type.STRING },
          explanation: { type: Type.STRING },
          verificationStatus: {
            type: Type.STRING,
            enum: ['Verified', 'Requires Review', 'Conflict Detected'],
          },
        },
        required: ['sourceDocument', 'policySection', 'explanation', 'verificationStatus'],
      },
    },
    conflictingSources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          version: { type: Type.STRING },
          documentName: { type: Type.STRING },
          window: { type: Type.STRING },
          summary: { type: Type.STRING },
        },
        required: ['version', 'documentName', 'window', 'summary'],
      },
    },
  },
  required: [
    'complaintCategory',
    'severityLevel',
    'sentiment',
    'priorityLevel',
    'confidenceScore',
    'recommendedResolution',
    'riskLevel',
    'explanation',
    'recommendedNextAction',
    'keyEvidence',
    'missingInformation',
    'evidence',
    'conflictingSources',
  ],
};

const SYSTEM_INSTRUCTION = `You are TrustFlow AI, an evidence-based customer support workflow assistant.
Core philosophy: AI recommends, humans decide.

STRICT RULES:
1. Analyse ONLY the actual ticket complaint, purchase details, and policy text provided.
2. NEVER invent order IDs, purchase dates, amounts, or refund policies not present in the input.
3. Extract exact keyEvidence quotes/facts from the complaint and policy text.
4. If orderId, purchaseDate, productName, or policyText is missing or incomplete, list them in missingInformation and lower confidenceScore.
5. If policyText contains conflicting rules or refund windows, list them in conflictingSources and set riskLevel to High.
6. Never automatically approve or execute refunds; all recommendations require human review.
7. Return strictly valid JSON matching the requested schema.`;

function validateGeminiOutput(parsed) {
  if (!parsed || typeof parsed !== 'object') {
    throw new GeminiServiceError('Gemini returned an empty or non-object response.', 502, 'MALFORMED_RESPONSE');
  }
  const requiredStrings = [
    'complaintCategory',
    'severityLevel',
    'sentiment',
    'priorityLevel',
    'recommendedResolution',
    'riskLevel',
    'explanation',
    'recommendedNextAction',
  ];
  for (const field of requiredStrings) {
    if (typeof parsed[field] !== 'string' || !parsed[field].trim()) {
      throw new GeminiServiceError(
        `Gemini response failed validation: missing or invalid "${field}".`,
        502,
        'INVALID_SCHEMA'
      );
    }
  }
  if (
    typeof parsed.confidenceScore !== 'number' ||
    Number.isNaN(parsed.confidenceScore) ||
    parsed.confidenceScore < 0 ||
    parsed.confidenceScore > 100
  ) {
    throw new GeminiServiceError(
      'Gemini response failed validation: confidenceScore must be a number between 0 and 100.',
      502,
      'INVALID_SCHEMA'
    );
  }
  if (!Array.isArray(parsed.keyEvidence) || !Array.isArray(parsed.missingInformation)) {
    throw new GeminiServiceError(
      'Gemini response failed validation: keyEvidence and missingInformation must be arrays.',
      502,
      'INVALID_SCHEMA'
    );
  }
  return parsed;
}

async function analyzeComplaintWithGemini(ticket) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured in server/.env. Real AI analysis cannot run without a valid Gemini API key.',
      503,
      'MISSING_API_KEY'
    );
  }

  const ai = new GoogleGenAI({ apiKey: apiKey.trim() });

  const promptPayload = {
    ticketId: ticket.ticketId,
    customerName: ticket.customerName,
    ticketTitle: ticket.ticketTitle,
    submittedCategory: ticket.category,
    complaintDescription: ticket.description,
    orderId: ticket.orderId || null,
    purchaseDate: ticket.purchaseDate || null,
    productName: ticket.productName || null,
    purchaseAmount: ticket.purchaseAmount ?? null,
    requestedRefundAmount: ticket.requestedRefundAmount ?? 0,
    additionalNotes: ticket.additionalNotes || null,
    policyText: ticket.policyText || null,
  };

  let response;
  try {
    response = await ai.models.generateContent({
      model: DEFAULT_MODEL,
      contents: `Analyse this customer support ticket and return structured JSON:\n${JSON.stringify(
        promptPayload,
        null,
        2
      )}`,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.1,
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    });
  } catch (err) {
    const msg = err?.message || String(err);
    const status = err?.status || err?.statusCode;

    if (status === 429 || /rate limit|quota|RESOURCE_EXHAUSTED/i.test(msg)) {
      throw new GeminiServiceError(
        'Gemini API rate limit or quota exceeded. Please wait and try again.',
        429,
        'RATE_LIMITED'
      );
    }
    if (status === 401 || status === 403 || /API_KEY_INVALID|invalid api key|unauthorized/i.test(msg)) {
      throw new GeminiServiceError(
        'Invalid GEMINI_API_KEY. Please check server/.env and restart the backend.',
        502,
        'INVALID_API_KEY'
      );
    }
    throw new GeminiServiceError(`Gemini API request failed: ${msg}`, 502, 'API_FAILURE');
  }

  const rawText = response?.text;
  if (!rawText || !rawText.trim()) {
    throw new GeminiServiceError('Gemini returned an empty response body.', 502, 'EMPTY_RESPONSE');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new GeminiServiceError(
      'Gemini returned malformed JSON that could not be parsed.',
      502,
      'MALFORMED_JSON'
    );
  }

  const validated = validateGeminiOutput(parsed);

  return {
    complaintCategory: validated.complaintCategory,
    severityLevel: validated.severityLevel,
    sentiment: validated.sentiment,
    priorityLevel: validated.priorityLevel,
    recommendation: validated.recommendedResolution,
    recommendedResolution: validated.recommendedResolution,
    confidenceScore: Math.round(validated.confidenceScore),
    explanation: validated.explanation,
    riskLevel: validated.riskLevel,
    keyEvidence: validated.keyEvidence,
    evidence: Array.isArray(validated.evidence) ? validated.evidence : [],
    missingInformation: validated.missingInformation,
    conflictingSources: Array.isArray(validated.conflictingSources)
      ? validated.conflictingSources
      : [],
    requiresHumanReview: true,
    recommendedNextAction: validated.recommendedNextAction,
    analysisMode: 'real-ai',
    modelUsed: DEFAULT_MODEL,
  };
}

module.exports = {
  analyzeComplaintWithGemini,
  GeminiServiceError,
  validateGeminiOutput,
};
