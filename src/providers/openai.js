import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;

export async function chat(systemPrompt, userPrompt, model = 'gpt-4o') {
  if (!apiKey) {
    throw new Error(
      'OPENAI_API_KEY is not set.\n' +
      'Set it via environment variable or add it to your .env file:\n' +
      '  OPENAI_API_KEY=sk-...\n' +
      'Get your key at: https://platform.openai.com/'
    );
  }
  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]
  });
  return response.choices[0].message.content;
}
