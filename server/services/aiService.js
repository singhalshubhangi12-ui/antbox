/**
 * TrustFlow AI — Backend AI Analysis Service
 * Supports real LLM structured JSON analysis via environment variables (AI_API_KEY, AI_PROVIDER)
 * and a transparent rule-based Simulated Analysis Engine when no API key is configured.
 */

const SYSTEM_PROMPT = `You are TrustFlow AI, a cautious, evidence-based customer support decision assistant.
Core rule: AI recommends, humans decide.
STRICT RULES:
1. Never invent customer purchase information, order IDs, or dates that are not in the input.
2. Never invent refund policies or external citations. Rely ONLY on the policyText provided.
3. If policy information is missing or empty, explicitly state that in missingInformation and lower confidenceScore.
4. If policyText contains conflicting eligibility rules or windows, list them in conflictingSources and lower confidenceScore.
5. Never automatically approve or execute a refund. Always set requiresHumanReview to true.
6. Return ONLY valid JSON matching this exact schema:
{
  "recommendation": "string",
  "confidenceScore": number (0-100),
  "explanation": "string",
  "riskLevel": "Low" | "Medium" | "High",
  "evidence": [
    {
      "sourceDocument": "string",
      "policySection": "string",
      "explanation": "string",
      "verificationStatus": "Verified" | "Requires Review" | "Conflict Detected"
    }
  ],
  "missingInformation": ["string"],
  "conflictingSources": [
    {
      "version": "string",
      "documentName": "string",
      "window": "string",
      "summary": "string"
    }
  ],
  "requiresHumanReview": true,
  "recommendedNextAction": "string"
}`;

function buildUserPrompt(ticket) {
  return JSON.stringify({
    ticketId: ticket.ticketId,
    customerName: ticket.customerName,
    ticketTitle: ticket.ticketTitle,
    category: ticket.category,
    description: ticket.description,
    orderId: ticket.orderId || null,
    purchaseDate: ticket.purchaseDate || null,
    productName: ticket.productName || null,
    purchaseAmount: ticket.purchaseAmount ?? null,
    requestedRefundAmount: ticket.requestedRefundAmount ?? 0,
    additionalNotes: ticket.additionalNotes || null,
    policyText: ticket.policyText || null,
  });
}

async function callRealAI(ticket) {
  const apiKey = process.env.AI_API_KEY;
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();

  if (!apiKey || !apiKey.trim()) {
    return null;
  }

  const userPrompt = buildUserPrompt(ticket);

  if (provider === 'openai') {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey.trim()}`,
      },
      body: JSON.stringify({
        model: process.env.AI_MODEL || 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        temperature: 0.1,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
    });
    if (!res.ok) throw new Error(`OpenAI API error: HTTP ${res.status}`);
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    return JSON.parse(content);
  }

  // Default: Google Gemini REST API with JSON responseMimeType
  const model = process.env.AI_MODEL || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
    apiKey.trim()
  )}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nTicket Input:\n${userPrompt}` }] }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });
  if (!res.ok) throw new Error(`Gemini API error: HTTP ${res.status}`);
  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  return JSON.parse(text);
}

/**
 * Transparent rule-based Simulated Analysis Engine.
 * Evaluates actual ticket fields without fabricating purchase records or policies.
 */
function runSimulatedAnalysis(ticket) {
  const missingInformation = [];
  const conflictingSources = [];
  const evidence = [];

  const refundAmt = Number(ticket.requestedRefundAmount) || 0;
  const purchaseAmt = Number(ticket.purchaseAmount) || 0;
  const policyText = (ticket.policyText || '').trim();
  const description = (ticket.description || '').trim();

  if (!ticket.orderId || !ticket.orderId.trim()) {
    missingInformation.push('Order ID / Invoice Number');
  }
  if (!ticket.purchaseDate || !ticket.purchaseDate.trim()) {
    missingInformation.push('Purchase Date');
  }
  if (!ticket.productName || !ticket.productName.trim()) {
    missingInformation.push('Product / Plan Name');
  }
  if (!policyText) {
    missingInformation.push('Applicable Refund Policy Text');
  }

  // Detect conflicting day windows or contradictory statements in provided policyText
  const dayMatches = [...policyText.matchAll(/(\d+)\s*[- ]?\s*day/gi)].map((m) => Number(m[1]));
  const uniqueDays = [...new Set(dayMatches)];
  const hasExplicitConflictWord = /conflict|versus|\bvs\.?\b|addendum|legacy/i.test(policyText);

  if (uniqueDays.length >= 2 || (hasExplicitConflictWord && uniqueDays.length >= 1)) {
    const firstWindow = uniqueDays[0] ? `${uniqueDays[0]}-day window` : 'Primary policy window';
    const secondWindow = uniqueDays[1] ? `${uniqueDays[1]}-day window` : 'Alternate policy clause';
    conflictingSources.push(
      {
        version: 'Policy Clause A',
        documentName: 'Provided Refund Policy Text',
        window: firstWindow,
        summary: `Policy text references a ${firstWindow}.`,
      },
      {
        version: 'Policy Clause B',
        documentName: 'Provided Refund Policy Text',
        window: secondWindow,
        summary: `Policy text also references a ${secondWindow}, creating an eligibility conflict.`,
      }
    );
  }

  // Build evidence strictly from provided inputs
  if (policyText) {
    evidence.push({
      sourceDocument: 'User-Provided Refund Policy',
      policySection: conflictingSources.length > 0 ? 'Conflicting Clauses Detected' : 'Provided Policy Criteria',
      explanation:
        conflictingSources.length > 0
          ? 'Multiple refund windows were detected in the provided policy text; manual verification is required.'
          : `Evaluated against provided policy: "${policyText.slice(0, 140)}${policyText.length > 140 ? '...' : ''}"`,
      verificationStatus:
        conflictingSources.length > 0
          ? 'Conflict Detected'
          : missingInformation.length > 0
          ? 'Requires Review'
          : 'Verified',
    });
  }

  if (ticket.orderId && ticket.purchaseDate) {
    evidence.push({
      sourceDocument: `Submitted Order Record (${ticket.orderId})`,
      policySection: 'Purchase Details',
      explanation: `Order ${ticket.orderId} dated ${ticket.purchaseDate}${
        ticket.productName ? ` for ${ticket.productName}` : ''
      }${purchaseAmt > 0 ? ` (₹${purchaseAmt})` : ''}.`,
      verificationStatus: 'Verified',
    });
  }

  // Calculate days elapsed if purchaseDate is valid
  let daysSincePurchase = null;
  if (ticket.purchaseDate) {
    const parsedDate = new Date(ticket.purchaseDate);
    if (!Number.isNaN(parsedDate.getTime())) {
      daysSincePurchase = Math.floor((Date.now() - parsedDate.getTime()) / (1000 * 60 * 60 * 24));
    }
  }

  const overRefund = purchaseAmt > 0 && refundAmt > purchaseAmt;
  const isHighStakes = refundAmt > 1000;

  let confidenceScore = 92;
  let riskLevel = 'Low';
  let recommendation = `Approve ₹${refundAmt} refund`;
  let explanationParts = [];
  let recommendedNextAction = 'Ready for Team Lead approval.';

  if (overRefund) {
    confidenceScore = 35;
    riskLevel = 'High';
    recommendation = 'Flagged: Requested refund exceeds purchase amount';
    explanationParts.push(
      `Requested refund (₹${refundAmt}) exceeds recorded purchase amount (₹${purchaseAmt}).`
    );
    recommendedNextAction = 'Reject or verify billing discrepancy with finance before any refund.';
  } else if (conflictingSources.length > 0) {
    confidenceScore = 52;
    riskLevel = 'High';
    recommendation = 'Manual verification required — Conflicting policy rules detected';
    explanationParts.push(
      'The provided policy text contains conflicting eligibility windows. Automatic approval is blocked.'
    );
    recommendedNextAction = 'Review both policy clauses and record final decision manually.';
  } else if (missingInformation.length > 0) {
    confidenceScore = Math.max(38, 82 - missingInformation.length * 14);
    riskLevel = isHighStakes || missingInformation.length >= 2 ? 'High' : 'Medium';
    recommendation = 'Insufficient information — verify missing details before deciding';
    explanationParts.push(
      `Cannot verify full eligibility because ${missingInformation.join(', ')} ${
        missingInformation.length === 1 ? 'is' : 'are'
      } missing.`
    );
    recommendedNextAction = `Request ${missingInformation.join(', ')} before approving.`;
  } else if (uniqueDays.length === 1 && daysSincePurchase !== null && daysSincePurchase > uniqueDays[0]) {
    confidenceScore = 78;
    riskLevel = 'Medium';
    recommendation = `Outside ${uniqueDays[0]}-day policy window — consider rejection or exception`;
    explanationParts.push(
      `Purchase date (${ticket.purchaseDate}) is ${daysSincePurchase} days ago, which exceeds the ${uniqueDays[0]}-day window in the provided policy.`
    );
    recommendedNextAction = 'Review whether a goodwill exception applies or reject per policy.';
  } else {
    if (isHighStakes) {
      confidenceScore = 86;
      riskLevel = 'High';
      recommendation = `Approve ₹${refundAmt} refund (High-stakes Team Lead sign-off required)`;
      explanationParts.push(
        `Provided purchase details (${ticket.orderId}, ${ticket.purchaseDate}) align with the policy, but ₹${refundAmt} exceeds the ₹1,000 high-stakes threshold.`
      );
      recommendedNextAction = 'Explicit Team Lead confirmation required before issuing refund.';
    } else {
      confidenceScore = 94;
      riskLevel = 'Low';
      recommendation = `Approve ₹${refundAmt} refund`;
      explanationParts.push(
        `Order ${ticket.orderId} (${ticket.purchaseDate}) and ₹${refundAmt} refund request satisfy the provided policy criteria.`
      );
    }
  }

  if (!description) {
    confidenceScore = Math.min(confidenceScore, 45);
  }

  return {
    recommendation,
    confidenceScore,
    explanation: explanationParts.join(' '),
    riskLevel,
    evidence,
    missingInformation,
    conflictingSources,
    requiresHumanReview: true,
    recommendedNextAction,
    analysisMode: 'simulated',
  };
}

async function analyzeTicketWithAI(ticket) {
  try {
    const realResult = await callRealAI(ticket);
    if (realResult) {
      return {
        recommendation: realResult.recommendation || 'Human review required',
        confidenceScore: Math.min(100, Math.max(0, Number(realResult.confidenceScore) || 50)),
        explanation: realResult.explanation || 'Analysis completed by external AI provider.',
        riskLevel: ['Low', 'Medium', 'High'].includes(realResult.riskLevel)
          ? realResult.riskLevel
          : 'Medium',
        evidence: Array.isArray(realResult.evidence) ? realResult.evidence : [],
        missingInformation: Array.isArray(realResult.missingInformation)
          ? realResult.missingInformation
          : [],
        conflictingSources: Array.isArray(realResult.conflictingSources)
          ? realResult.conflictingSources
          : [],
        requiresHumanReview: true,
        recommendedNextAction:
          realResult.recommendedNextAction || 'Human Team Lead review required.',
        analysisMode: 'real-ai',
      };
    }
  } catch (err) {
    console.warn('Real AI call failed, falling back to Simulated Analysis Engine:', err.message);
  }

  return runSimulatedAnalysis(ticket);
}

module.exports = {
  analyzeTicketWithAI,
  runSimulatedAnalysis,
};
