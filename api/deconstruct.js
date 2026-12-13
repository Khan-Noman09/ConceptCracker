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

  const prompt = `You are an engineering tutor (${depth} mode, topic type: ${detectedTag}).
Deconstruct this input and return ONLY valid JSON with keys:
- "intuition": clear plain-English explanation and mental model
- "trace": step-by-step execution or reasoning walkthrough
- "traps": array of common exam mistakes, edge cases, or bugs
- "quiz": array of 2 active-recall questions with "question" and "answer"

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
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = { raw: rawText };
    }

    return res.status(200).json({
      ...parsed,
      model,
      latencyMs: Date.now() - start
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
