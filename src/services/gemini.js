/**
 * Google AI Studio Gemini API Service (Free Tier)
 * Default Model: gemini-2.0-flash
 * 1500 Requests/day free, top reasoning & code generation
 */
export async function callGeminiAPI({ apiKey, systemInstruction, prompt, history = [] }) {
  if (!apiKey) {
    throw new Error('Google Gemini API ključ nije podešen. Unesite ga u Podešavanjima (besplatno na aistudio.google.com).');
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey.trim()}`;

  const contents = [];
  
  // Format past history if available
  if (history && history.length > 0) {
    for (const msg of history) {
      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      });
    }
  }

  // Add current prompt
  contents.push({
    role: 'user',
    parts: [{ text: prompt }]
  });

  const payload = {
    contents,
    generationConfig: {
      temperature: 0.6,
      maxOutputTokens: 4096
    }
  };

  if (systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `Google Gemini API greška (${response.status})`);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error('Gemini model nije vratio sadržaj (možda je aktiviran sigurnosni filter).');
  }

  return text;
}
