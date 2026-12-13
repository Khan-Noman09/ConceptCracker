export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const input = (body.input || body.content || body.prompt || "").trim();
  const depth = body.depth || "Exam-Ready";
  const detectedTag = body.detectedTag || "Engineering Concept";

  if (!input) {
    return res.status(400).json({ error: "Please enter a code snippet or concept first." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is missing in Vercel Environment Variables." });
  }

  const model = "gemini-3.5-flash-lite";
  const start = Date.now();

  const prompt = `You are an engineering tutor (${depth} mode, category: ${detectedTag}).
Deconstruct the input below and return ONLY valid JSON matching this exact schema:
{
  "title": "Short 3-6 word concept title",
  "category": "${detectedTag}",
  "intuition": {
    "summary": "Clear 2-paragraph plain-English explanation of how this works.",
    "mentalModel": "Concrete real-world analogy or mental model in 2-3 sentences.",
    "annotatedCode": {
      "language": "Language or topic label (e.g. Digital Logic, C, Java)",
      "snippet": "Clean key snippet or equation with brief inline comments"
    }
  },
  "trace": [
    { "title": "Step 1 title", "code": "Step 1 expression or line", "note": "What happens in this step" },
    { "title": "Step 2 title", "code": "Step 2 expression or line", "note": "What happens in this step" },
    { "title": "Step 3 title", "code": "Step 3 expression or line", "note": "Final outcome or state" }
  ],
  "complexity": {
    "time": "Time complexity or gate delay (or N/A)",
    "space": "Space complexity or hardware cost (or N/A)",
    "paradigm": "Core engineering principle or paradigm"
  },
  "traps": [
    {
      "badge": "Exam Trap",
      "title": "Common mistake title",
      "explanation": "Why students or engineers get tripped up here",
      "fix": "How to avoid or fix it"
    }
  ],
  "recall": [
    { "question": "Active-recall question 1", "answer": "Concise model answer 1" },
    { "question": "Active-recall question 2", "answer": "Concise model answer 2" }
  ]
}

Input:
"""${input}"""`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Gemini API error" });
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const cleaned = rawText.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
    const parsed = JSON.parse(cleaned);

    return res.status(200).json({
      ...parsed,
      model,
      latencyMs: Date.now() - start
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
