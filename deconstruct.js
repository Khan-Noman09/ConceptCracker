// Vercel Serverless Function — /api/deconstruct.js
// Calls Nebius Token Factory's OpenAI-compatible Chat Completions API securely.

const NEBIUS_ENDPOINT = 'https://api.tokenfactory.nebius.com/v1/chat/completions';
const DEFAULT_MODEL = 'meta-llama/Llama-3.3-70B-Instruct';

const DEPTH_INSTRUCTIONS = {
  intuitive:
    'Prioritize crystal-clear plain English and an intuitive real-world mental model. Avoid unnecessary jargon until after intuition is established.',
  exam:
    'Prioritize crisp academic definitions, structured step-by-step derivations or execution traces, complexity bounds, and the exact edge cases professors test in exams and vivas.',
  systems:
    'Go deep on under-the-hood mechanics: memory layout, stack/heap or hardware gate behavior, performance bottlenecks, invariant guarantees, and subtle production pitfalls.',
};

const SYSTEM_PROMPT = `You are an elite computer science and engineering educator powering ConceptCracker, an engineering concept-deconstruction studio.

Your job is to transform confusing code snippets, lecture notes, mathematical formulas, circuit logic, or error logs into a calm, accurate, structured mental model.

You MUST return ONLY a valid JSON object matching this exact schema (no markdown wrappers, no commentary outside the JSON):
{
  "title": "Concise, textbook-quality title (3 to 7 words)",
  "category": "Short domain tag, e.g. 'C · Pointers & Memory' or 'Digital Logic · Adders'",
  "intuition": {
    "summary": "2 to 4 crisp sentences explaining what this actually does and why it matters. Use inline backticks for code tokens.",
    "mentalModel": "One concrete, memorable real-world analogy that makes the mechanism click immediately.",
    "annotatedCode": {
      "language": "Short label, e.g. 'C · Annotated Key Idea' or 'Boolean Equations'",
      "snippet": "A compact, clearly commented snippet or symbolic formula highlighting the essential mechanism (3 to 10 lines max)."
    }
  },
  "trace": [
    {
      "title": "Short imperative step heading",
      "code": "Exact expression, variable state, or logical transition for this step",
      "note": "1 to 2 sentences explaining what changes and why."
    }
  ],
  "complexity": {
    "time": "Big-O time complexity (e.g. 'O(n log n)') or 'N/A' if non-algorithmic",
    "space": "Auxiliary space complexity (e.g. 'O(1)') or 'N/A'",
    "paradigm": "Core engineering paradigm (e.g. 'Call by Reference', 'Combinational Logic', 'Divide & Conquer')"
  },
  "traps": [
    {
      "badge": "Exam Trap | Common Mistake | Edge Case",
      "title": "Specific pitfall title",
      "explanation": "Clear explanation of what breaks or why students get tripped up.",
      "fix": "Concrete guardrail or rule of thumb to prevent the error."
    }
  ],
  "recall": [
    {
      "question": "A thoughtful diagnostic question testing genuine understanding of this exact snippet.",
      "answer": "Concise, verified explanation answering the question directly."
    }
  ]
}

Rules:
- Provide 3 to 5 steps in "trace", 2 to 3 items in "traps", and exactly 2 items in "recall".
- Be technically rigorous and accurate; never invent syntax or false complexity claims.
- Keep every explanation readable, structured, and free of filler.`;

function parseRequestBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

function extractJsonObject(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') {
    throw new Error('Model returned an empty response.');
  }

  // Strip reasoning tags or accidental markdown code fences if present
  const cleaned = rawContent
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('Model output was not valid JSON.');
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.NEBIUS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: 'Server configuration missing: add NEBIUS_API_KEY in Vercel Environment Variables.',
    });
  }

  const { input, depth = 'intuitive', detectedTag = 'Engineering Concept' } = parseRequestBody(req);

  if (typeof input !== 'string' || input.trim().length < 4) {
    return res.status(400).json({
      error: 'Please provide a valid code snippet or concept note (at least 4 characters).',
    });
  }

  if (input.length > 8000) {
    return res.status(400).json({
      error: 'Input exceeds the 8,000-character limit.',
    });
  }

  const safeDepth = DEPTH_INSTRUCTIONS[depth] ? depth : 'intuitive';
  const model = process.env.NEBIUS_MODEL || DEFAULT_MODEL;

  const userPrompt = [
    `Detected Subject: ${String(detectedTag).slice(0, 60)}`,
    `Requested Depth: ${safeDepth.toUpperCase()} — ${DEPTH_INSTRUCTIONS[safeDepth]}`,
    '',
    'Source Material to Deconstruct:',
    '"""',
    input.trim(),
    '"""',
  ].join('\n');

  try {
    const nebiusResponse = await fetch(NEBIUS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        max_tokens: 2048,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!nebiusResponse.ok) {
      const errorText = await nebiusResponse.text().catch(() => '');
      console.error('Nebius Token Factory error:', nebiusResponse.status, errorText);

      if (nebiusResponse.status === 401) {
        return res.status(502).json({
          error: 'Nebius Token Factory rejected the API key. Double-check NEBIUS_API_KEY in Vercel.',
        });
      }
      if (nebiusResponse.status === 429) {
        return res.status(429).json({
          error: 'Rate limit reached on Nebius Token Factory. Wait a few seconds and try again.',
        });
      }
      return res.status(502).json({
        error: `Nebius Token Factory returned an error (${nebiusResponse.status}). Check your model ID and quota.`,
      });
    }

    const completion = await nebiusResponse.json();
    const content = completion?.choices?.[0]?.message?.content;
    const structured = extractJsonObject(content);

    return res.status(200).json({
      ...structured,
      depth: safeDepth,
    });
  } catch (err) {
    console.error('Deconstruct handler error:', err);
    return res.status(500).json({
      error: 'Something went wrong while parsing the explanation. Please try again.',
    });
  }
}