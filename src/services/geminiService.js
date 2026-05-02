import { GoogleGenAI } from '@google/genai';

let client = null;

const getClient = (apiKey) => {
  if (!apiKey) throw new Error('Gemini API key not set. Please add it in Settings.');
  client = new GoogleGenAI({ apiKey });
  return client;
};

// Collector Agent: extract receipt data from raw OCR text
export async function extractReceiptData(apiKey, rawText) {
  const ai = getClient(apiKey);
  const prompt = `You are the TaxSense Collector Agent for MSMEs in Cagayan de Oro, Philippines.
Given the following raw text extracted via OCR from a BIR official receipt or sales invoice, extract structured data.

Return ONLY a valid JSON object with these fields (use null if not found):
{
  "vendor": "string - name of issuing business",
  "date": "YYYY-MM-DD",
  "amount": number - total amount in PHP,
  "tin": "string - BIR TIN if present",
  "orNumber": "string - Official Receipt number",
  "description": "string - brief description of goods/services",
  "type": "income" or "expense",
  "category": one of ["Food & Beverage", "Office Supplies", "Utilities", "Rent", "Services", "Sales", "Other"]
}

Raw OCR Text:
"""
${rawText}
"""

Return ONLY the JSON, no markdown, no explanation.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  const text = response.text.trim().replace(/```json|```/g, '').trim();
  return JSON.parse(text);
}

// Compliance Agent: analyze revenue trend and generate audit assessment
export async function analyzeCompliance(apiKey, business, receipts, growthRate, isAuditRisk) {
  const ai = getClient(apiKey);
  const incomeTotal = receipts.filter(r => r.type === 'income').reduce((s, r) => s + (r.amount || 0), 0);
  const expenseTotal = receipts.filter(r => r.type === 'expense').reduce((s, r) => s + (r.amount || 0), 0);

  const prompt = `You are the TaxSense Compliance Agent for MSMEs in Cagayan de Oro City, Philippines.

Business Profile:
- Name: ${business.name || 'MSME Business'}
- Sector: ${business.sector}
- Previous Year Revenue: ₱${business.prevYearRevenue?.toLocaleString()}
- Current Year Revenue: ₱${business.currentYearRevenue?.toLocaleString()}
- Revenue from Scanned Receipts: ₱${incomeTotal.toLocaleString()}
- Expenses from Scanned Receipts: ₱${expenseTotal.toLocaleString()}
- Actual Growth Rate: ${growthRate.toFixed(2)}%
- CDO Projected Growth Threshold: 10%
- Audit Risk Triggered: ${isAuditRisk}

Context:
- The CDO City Treasurer's Office applies a standard 10% projected annual growth for business permit renewals.
- If actual growth is ≤5%, an "Audit Shield" alert is triggered per TaxSense CDO rules.
- Reference: CDO Local Revenue Code, BPLD Guidelines 2025.

Provide a compliance analysis with:
1. A brief assessment (2-3 sentences) of the business's tax compliance status.
2. Specific risks identified (list format).
3. Recommended actions for CDO BPLD compliance.
4. Whether an Affidavit of Reduced Revenue is recommended (yes/no + reason).

Format your response in clear sections with headers. Be specific to CDO local ordinances.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  return response.text;
}

// Document Agent: generate Affidavit of Reduced Revenue content
export async function generateAffidavit(apiKey, business, growthRate, prevRevenue, currRevenue) {
  const ai = getClient(apiKey);
  const today = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  const deviation = 10 - growthRate;

  const prompt = `You are the TaxSense Document Agent. Generate a formal Affidavit of Reduced Revenue for a CDO MSME business.

Business Details:
- Business Name: ${business.name || '[BUSINESS NAME]'}
- Owner: ${business.owner || '[OWNER NAME]'}
- Address: ${business.address || 'Cagayan de Oro City'}
- TIN: ${business.tin || '[TIN]'}
- BPLD Permit No.: ${business.bpld || '[BPLD NO.]'}
- Sector: ${business.sector}
- Previous Year Gross Revenue: ₱${Number(prevRevenue).toLocaleString()}
- Current Year Gross Revenue: ₱${Number(currRevenue).toLocaleString()}
- Actual Growth Rate: ${growthRate.toFixed(2)}%
- CDO Projected Growth (10%): Deviation of ${deviation.toFixed(2)} percentage points
- Date: ${today}

Generate a professional, legally-formatted Affidavit of Reduced Revenue that:
1. Follows Philippine notarial affidavit format
2. States the facts of reduced/lower-than-projected revenue
3. Cites specific CDO ordinance context (Local Revenue Code)
4. Includes a verification/jurat section for notarization
5. Uses formal legal language appropriate for submission to CDO City Hall / BPLD

The affidavit should be complete and ready for the business owner to review and sign. Include [NOTARY PUBLIC] placeholder at the bottom.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  return response.text;
}

// Chat with TaxSense AI assistant
export async function chatWithAgent(apiKey, message, context) {
  const ai = getClient(apiKey);

  const prompt = `You are TaxSense CDO Assistant, an AI tax compliance advisor specialized in Cagayan de Oro City, Philippines local tax laws and MSME compliance.

Business Context:
${context}

User Question: ${message}

Respond helpfully and specifically to CDO local tax regulations, BPLD requirements, and MSME concerns. Be concise (max 200 words). If referencing ordinances, cite them specifically.`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.0-flash',
    contents: prompt,
  });

  return response.text;
}
