export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const userText = (body.content || body.prompt || body.input || body.code || "").trim();
  if (!userText) {
    return res.status(400).json({ error: "No input provided" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing GEMINI_API_KEY in Vercel environment variables" });
  }

  const model = "gemini-2.5-flash";
  const depth = body.depth || "Exam-Ready";
  const start = Date.now();

  const prompt = `You are an engineering tutor (${depth} mode). Analyze this input and return ONLY valid JSON with keys: intuition, trace, traps, quiz.

Input:
"""${userText}"""`;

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

    const rawContent = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const latencyMs = Date.now() - start;

    return res.status(200).json({
      result: rawContent,
      data: rawContent,
      model,
      latencyMs
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
