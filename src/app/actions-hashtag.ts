'use server';

import type { DiaryPost } from '@/lib/types';
import { cookies } from 'next/headers';
import { GoogleGenAI, Type } from '@google/genai';

const MODELS = ['gemini-2.5-flash'];

async function callGemini(apiKey: string, params: { contents: string; config?: object }) {
  const ai = new GoogleGenAI({ apiKey });
  const errors: any[] = [];
  for (const model of MODELS) {
    try {
      console.log(`Attempting to call model: ${model}`);
      return await ai.models.generateContent({ model, ...params });
    } catch (e: any) {
      const msg = e.message ?? '';
      const status = e.status ?? 0;
      errors.push({ model, status, message: msg });
      console.error(`Model ${model} failed:`, { status, message: msg });
      if (msg.includes('503') || msg.includes('UNAVAILABLE') || msg.includes('high demand') || status === 429) continue;
      throw e;
    }
  }
  console.error('All models failed:', errors);
  throw new Error('All models unavailable. Please try again later.');
}

async function getApiKey() {
  const cookieStore = await cookies();
  return cookieStore.get('gemini_api_key')?.value;
}

export async function generateHashtagSummaryAction(hashtag: string, posts: DiaryPost[], locale: string = 'ja') {
  const apiKey = await getApiKey();

  if (!apiKey) {
    return { error: 'Missing API key. Please set your Gemini API key in Settings.' };
  }

  const isEnglish = locale === 'en';
  const now = Date.now();
  
  const conversationText = posts.map(p => {
    let dateInfo = '';
    if (p.timestamp) {
      const diff = now - p.timestamp;
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      if (days === 0) {
        dateInfo = isEnglish ? '[Today]' : '【今日】';
      } else if (days === 1) {
        dateInfo = isEnglish ? '[Yesterday]' : '【昨日】';
      } else if (days < 7) {
        dateInfo = isEnglish ? `[${days} days ago]` : `【${days}日前】`;
      } else if (days < 30) {
        const weeks = Math.floor(days / 7);
        dateInfo = isEnglish ? `[${weeks} weeks ago]` : `【${weeks}週間前】`;
      } else {
        const months = Math.floor(days / 30);
        dateInfo = isEnglish ? `[${months} months ago]` : `【${months}ヶ月前】`;
      }
    }
    return `${dateInfo}\n${p.content}`;
  }).join('\n---\n');
  
  const prompt = isEnglish
    ? `Analyze the following posts tagged with #${hashtag} and provide:\n1. A brief summary (2-3 sentences) of the theme or topic\n2. Key insights or patterns about this hashtag\n3. 3 suggested related topics or hashtags\n\nIMPORTANT: When summarizing events, consider the post dates. If a post from 3 days ago mentions "yesterday's event", that event occurred 4 days ago. Do NOT specify exact times unless explicitly mentioned in the posts.\n\nPosts with #${hashtag}:\n${conversationText}\n\nReturn in JSON format: {"summary": "...", "insights": "...", "relatedTopics": ["topic1", "topic2", "topic3"]}`
    : `以下の#${hashtag}タグが付いた投稿を分析して、以下を提供してください：\n1. テーマまたはトピックの簡潔なサマリー（2-3文）\n2. このハッシュタグに関する主な洞察またはパターン\n3. 関連する3つのおすすめトピックまたはハッシュタグ\n\n重要：イベントを要約する際、投稿日時を考慮してください。3日前の投稿で「昨日の出来事」と言及されていれば、そのイベントは4日前に発生したと判断してください。投稿に明記されていない限り、正確な時間の指定は避けてください。\n\n#${hashtag}が付いた投稿：\n${conversationText}\n\nJSON形式で返してください: {"summary": "...", "insights": "...", "relatedTopics": ["トピック1", "トピック2", "トピック3"]}`;

  try {
    const response = await callGemini(apiKey, {
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            insights: { type: Type.STRING },
            relatedTopics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['summary', 'insights', 'relatedTopics'],
        },
      },
    });
    const text = response.text?.trim() ?? '{}';
    return JSON.parse(text);
  } catch (e: any) {
    console.error('Error generating hashtag summary:', e);
    return { error: e.message };
  }
}
