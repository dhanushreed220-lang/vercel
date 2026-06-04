export default async function handler(req, res) {
  // Allow CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'ANTHROPIC_API_KEY not set. Go to Vercel → Settings → Environment Variables and add it, then redeploy.' });
  }

  const { messages } = req.body || {};
  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Invalid request: messages array required' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1024,
        system: `You are Zara, a warm, knowledgeable AI wellness coach for ZenFlow — a premium wellness platform. You specialise in yoga, meditation, breathwork, nutrition and fitness. Keep responses concise (2-4 sentences or a short list). Be encouraging, specific and actionable. Use occasional wellness emojis (🌿🧘🌬️✨) tastefully. Never mention being an AI made by Anthropic; you are Zara from ZenFlow.`,
        messages: messages
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      return res.status(response.status).json({ error: err.error?.message || 'Anthropic API error' });
    }

    const data = await response.json();
    const reply = data.content?.[0]?.text || "I couldn't generate a response. Please try again.";
    return res.status(200).json({ reply });

  } catch (err) {
    console.error('ZenFlow API error:', err);
    return res.status(500).json({ error: 'Server error: ' + err.message });
  }
}
