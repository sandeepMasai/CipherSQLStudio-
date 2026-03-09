import { Router } from 'express';

const hintsRouter = Router();

async function getHintFromLLM(question, tableInfo, userQuery, provider = 'openai') {
  const apiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY;
  const apiUrl = process.env.OPENAI_API_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.LLM_MODEL || 'gpt-4o-mini';

  if (!apiKey) {
    throw new Error('LLM API key not configured. Set OPENAI_API_KEY or LLM_API_KEY.');
  }

  const systemPrompt = `You are a helpful SQL tutor. Your role is to give HINTS only, never full solutions or complete queries.
Rules:
- Do NOT write complete SQL or show the exact answer.
- Give at most 1-2 concrete hints (e.g. which clause to use, which column to consider, or a small conceptual nudge).
- If the student's query is close, point out what to fix without writing the full fix.
- Keep each hint short (1-3 sentences).`;

  const userPrompt = `Assignment question: ${question}

Relevant tables/schema (for context): ${JSON.stringify(tableInfo)}

Student's current SQL (they may be stuck or wrong): ${userQuery || '(no query yet)'}

Give a brief hint to guide them toward the solution. Do not give the solution.`;

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 200,
      temperature: 0.3,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`LLM API error: ${response.status} ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content?.trim();
  if (!content) throw new Error('Empty response from LLM');
  return content;
}

hintsRouter.post('/', async (req, res, next) => {
  try {
    const { question, tableInfo, userQuery } = req.body;
    if (!question) {
      return res.status(400).json({ error: 'Missing question in request body.' });
    }

    const hint = await getHintFromLLM(
      question,
      tableInfo || {},
      userQuery || ''
    );
    res.json({ hint });
  } catch (err) {
    next(err);
  }
});

export { hintsRouter };
