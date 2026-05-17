import Anthropic from '@anthropic-ai/sdk';

const apiKey = process.env.ANTHROPIC_API_KEY;

export async function chat(systemPrompt, userPrompt) {
  if (!apiKey) {
    throw new Error(
      'ANTHROPIC_API_KEY is not set.\n' +
      'Set it via environment variable or add it to your .env file:\n' +
      '  ANTHROPIC_API_KEY=sk-ant-...\n' +
      'Get your key at: https://console.anthropic.com/'
    );
  }
  const client = new Anthropic({ apiKey });
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }]
  });
  return response.content[0].text;
}
