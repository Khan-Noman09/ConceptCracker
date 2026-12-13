export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
  const userText = (body.content || body.prompt || body.input || body.code || "").trim();
  if (!userText) {
    return res.status(400).json({ error: "No input provided" });
  }

  const apiKey = process.env.NEBIUS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing NEBIUS_API_KEY in Vercel environment variables" });
  }

  const model = body.model || "deepseek-ai/DeepSeek-V4.1-Flash-1017";
  const depth = body.depth || "Exam-Ready";
  const start = Date.now();

  try {
    const response = await fetch("https://api.tokenfactory.nebius.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content: `You are an engineering tutor (${depth} mode). Return valid JSON with keys: intuition, trace, traps, quiz.`
          },
          { role: "user", content: userText }
        ]
      })
    });

    const data = await response.json();
    if (!response.ok) {
      return res.status(response.status).json({ error: data.error?.message || "Nebius API error" });
    }

    const rawContent = data.choices?.[0]?.message?.content || "";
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
