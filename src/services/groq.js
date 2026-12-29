/**
 * Groq Cloud API Service (Free Tier)
 * Default Model: llama-3.3-70b-versatile
 * Extreme speed, 100% free, OpenAI-compatible
 */
export async function callGroqAPI({ apiKey, messages, temperature = 0.6 }) {
  if (!apiKey) {
    throw new Error('Groq API ključ nije podešen. Unesite ga u Podešavanjima (besplatno na console.groq.com).');
  }

  const endpoint = 'https://api.groq.com/openai/v1/chat/completions';
  
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey.trim()}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages,
      temperature,
      max_tokens: 4096
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Groq API greška (${response.status})`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || '';
}
