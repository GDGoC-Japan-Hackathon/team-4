const fs = require('fs');

const content = `
export async function analyzeDiaryTermsAction(content: string, locale = 'ja') {
  const apiKey = await getApiKey();
  if (!apiKey) {
    return { mentions: [], hashtags: [], relationships: [], error: 'Missing API key.' };
  }

  const prompt = locale === 'en'
    ? \`Analyze the following diary text.
1. Extract people names mentioned in the text (like friends, family, etc.) as "mentions" (without @).
2. Extract important topic keywords or places as "hashtags" (without #) considering TF-IDF to find rare but key words for the context.
3. Identify relationships between extracted words (e.g., between two people, or between a person and a topic).
Return strictly in JSON format: 
{ 
  "mentions": ["Name1"], 
  "hashtags": ["Topic1"], 
  "relationships": [{"source": "Name1", "target": "Topic1", "relation": "went to"}] 
}

Diary text:
\${content}\`
    : \`以下の日記のテキストから重要単語の抽出と関係性分析を行ってください。
1. テキスト内の人物名や人間関係を表す単語を「mentions（@なし）」として抽出
2. 文脈上重要なトピック、場所などを、TF-IDFのように特徴的な単語を選び「hashtags（#なし）」として抽出
3. 抽出された単語間の関係性（例：人物とトピック、人物同士のつながりなど）を「relationships」として抽出

必ず以下のJSON形式で返してください:
{
  "mentions": ["人物1"],
  "hashtags": ["トピック1"],
  "relationships": [{"source": "人物1", "target": "トピック1", "relation": "一緒に行った"}]
}

日記のテキスト:
\${content}\`;

  try {
    const response = await callGemini(apiKey, {
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            mentions: { type: Type.ARRAY, items: { type: Type.STRING } },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            relationships: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  source: { type: Type.STRING },
                  target: { type: Type.STRING },
                  relation: { type: Type.STRING },
                },
                required: ['source', 'target', 'relation']
              }
            }
          },
          required: ['mentions', 'hashtags', 'relationships'],
        },
      },
    });

    const text = response.text?.trim() ?? '';
    if (!text) return { mentions: [], hashtags: [], relationships: [] };
    const parsed = JSON.parse(text);
    return {
      mentions: parsed.mentions || [],
      hashtags: parsed.hashtags || [],
      relationships: parsed.relationships || [],
    };
  } catch (e: any) {
    console.error('Error analyzing terms:', e);
    return { mentions: [], hashtags: [], relationships: [], error: e.message };
  }
}
`;

fs.appendFileSync('src/app/actions.ts', content);
