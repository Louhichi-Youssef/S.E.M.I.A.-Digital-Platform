import { GoogleGenerativeAI } from '@google/generative-ai';
import { z } from 'zod';

// ── Gemini response schema ──────────────────────────────────────────────────
const GeminiResponseSchema = z.object({
  summary: z.string(),
  insights: z.array(z.string()),
  keyMetrics: z.array(
    z.object({
      label: z.string(),
      value: z.string(),
    })
  ),
  warnings: z.array(z.string()),
});

export type AgentAnalysisResult = z.infer<typeof GeminiResponseSchema>;

// ── Token budget: cap at 200 rows ──────────────────────────────────────────
const MAX_ROWS = 200;

function buildPrompt(parsedData: object[], sheetNames: string[], lang: string = 'fr'): string {
  const rowCount = parsedData.length;
  const sample = parsedData.slice(0, MAX_ROWS);

  let langInstruction = '';
  if (lang === 'ar') {
    langInstruction = `CRITICAL LANGUAGE REQUIREMENT:
The user interface is set to ARABIC (العربية).
You MUST write all textual content (the "summary", each item in "insights", each "label" and "value" in "keyMetrics", and each item in "warnings") in high-quality, professional ARABIC (اللغة العربية الفصحى المهنية والمعاصرة).
Do NOT reply in English or French. The entire output content MUST be in Arabic.`;
  } else if (lang === 'en') {
    langInstruction = `CRITICAL LANGUAGE REQUIREMENT:
You MUST write all textual content (summary, insights, keyMetrics labels/values, warnings) in professional English.`;
  } else {
    langInstruction = `CRITICAL LANGUAGE REQUIREMENT:
L'interface est en Français. Vous DEVEZ rédiger l'ensemble du contenu textuel (summary, insights, libellés et valeurs de keyMetrics, warnings) en Français professionnel.`;
  }

  return `You are an expert industrial data analyst for SEMIA, a Tunisian manufacturer of agricultural and industrial equipment based in Sfax.
Analyse the following Excel data (${rowCount} total rows${rowCount > MAX_ROWS ? `, first ${MAX_ROWS} shown` : ''}) from sheet(s): ${sheetNames.join(', ')}.

${langInstruction}

Data (JSON):
${JSON.stringify(sample, null, 2)}

Return STRICT JSON only — no markdown fences, no extra text, no comments.
The JSON must exactly match this structure:
{
  "summary": "<2-3 sentence plain-language summary in the required language>",
  "insights": ["<insight 1 in the required language>", "<insight 2 in the required language>", ...],
  "keyMetrics": [
    { "label": "<metric name in the required language>", "value": "<metric value with unit in the required language>" }
  ],
  "warnings": ["<warning 1 in the required language>", "<warning 2 in the required language>"]
}

Guidelines:
- summary: describe what the dataset contains and its overall significance.
- insights: 3-6 actionable or notable findings from the data (costs, quantities, anomalies, trends).
- keyMetrics: 3-8 key numbers extracted or computed from the data (totals, averages, counts, min/max).
- warnings: flag missing values, suspicious entries, outliers, or data quality issues. Empty array [] if none.
Respond ONLY with valid JSON in the requested language.`;
}

async function callGemini(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const result = await model.generateContent(prompt);
  return result.response.text();
}

function parseGeminiResponse(raw: string): AgentAnalysisResult {
  // Strip accidental markdown fences if Gemini adds them despite instructions
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const parsed: unknown = JSON.parse(cleaned);
  return GeminiResponseSchema.parse(parsed);
}

// ── Main exported function ─────────────────────────────────────────────────
export async function analyzeExcelData(
  parsedData: object[],
  sheetNames: string[],
  lang: string = 'fr'
): Promise<AgentAnalysisResult> {
  const prompt = buildPrompt(parsedData, sheetNames, lang);

  let rawResponse: string;

  try {
    rawResponse = await callGemini(prompt);
  } catch (err) {
    throw new Error(
      `Gemini API call failed: ${err instanceof Error ? err.message : String(err)}`
    );
  }

  // First attempt to parse
  try {
    return parseGeminiResponse(rawResponse);
  } catch {
    // Retry once with a stricter prompt
    const retryPrompt = `${prompt}\n\nIMPORTANT: Your previous response was not valid JSON. Return ONLY the JSON object, nothing else.`;

    let retryResponse: string;
    try {
      retryResponse = await callGemini(retryPrompt);
    } catch (err) {
      throw new Error(
        `Gemini retry API call failed: ${err instanceof Error ? err.message : String(err)}`
      );
    }

    try {
      return parseGeminiResponse(retryResponse);
    } catch (parseErr) {
      throw new Error(
        `Gemini returned invalid JSON after retry: ${parseErr instanceof Error ? parseErr.message : String(parseErr)}`
      );
    }
  }
}
