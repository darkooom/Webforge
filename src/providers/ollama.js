import axios from 'axios';
import { getConfig } from '../config.js';

export async function chat(systemPrompt, userPrompt) {
  const config = getConfig();
  const host = config.ollama?.host || 'http://localhost:11434';
  const model = config.ollama?.model || 'llama3.2';
  const url = `${host}/api/generate`;

  try {
    const response = await axios.post(
      url,
      {
        model,
        prompt: `${systemPrompt}\n\n${userPrompt}`,
        stream: false
      },
      { timeout: 300000 }
    );
    return response.data?.response || '';
  } catch (err) {
    if (err.code === 'ECONNREFUSED') {
      throw new Error(
        `Ollama is not reachable at ${host}.\n` +
        'Make sure Ollama is installed and running:\n' +
        '  https://ollama.com/download'
      );
    }
    throw new Error(`Ollama error: ${err.message}`);
  }
}
