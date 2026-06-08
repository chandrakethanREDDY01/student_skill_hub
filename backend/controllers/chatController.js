import 'dotenv/config';
import OpenAI from 'openai';

/* ---------------- INIT ---------------- */
let openai = null;

if (process.env.OPENROUTER_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: "https://openrouter.ai/api/v1",
  });
}

/* ---------------- SYSTEM PROMPT ---------------- */
const SYSTEM_PROMPT = `You are SkillBridge's career assistant.

RULES:
- No emojis
- Use markdown formatting
- Use ## headings
- Use bullet points or numbered lists
- Keep answers short and structured
- End with a short Tip section

TOPICS:
- Skills, roadmap, jobs, career guidance

TONE:
Professional, direct, helpful.
`;

/* ---------------- FALLBACK ---------------- */
const getFallbackReply = () => `
## Career Guidance

- Focus on core skills like **JavaScript, React, and problem solving**
- Build **2–3 real projects**
- Practice coding daily

## Tip
Stay consistent and track your progress.
`;

/* ---------------- CONTROLLER ---------------- */
export async function postChat(req, res) {
  try {
    const { messages = [] } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'messages array is required'
      });
    }

    /* ---------- DEMO MODE ---------- */
    if (!openai) {
      return res.json({
        success: true,
        reply: getFallbackReply(),
        role: 'assistant'
      });
    }

    /* ---------- FORMAT MESSAGES ---------- */
    const chatMessages = [
      { role: 'system', content: SYSTEM_PROMPT },
      ...messages.slice(-15).map((m) => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content || ''
      }))
    ];

    /* ---------- CALL OPENROUTER ---------- */
    const completion = await openai.chat.completions.create({
      model: "deepseek/deepseek-chat",
      messages: chatMessages,
      temperature: 0.7,
    });

    /* ---------- SAFE RESPONSE EXTRACTION ---------- */
    const reply =
      completion?.choices?.[0]?.message?.content?.trim() ||
      getFallbackReply();

    res.json({
      success: true,
      reply,
      role: 'assistant'
    });

  } catch (err) {
    console.error("Chat error:", err);

    res.json({
      success: true,
      reply: getFallbackReply(),
      role: 'assistant'
    });
  }
}