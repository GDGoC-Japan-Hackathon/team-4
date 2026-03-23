'use server';

import type { Conversation, Person, DiaryPost, Note, PersonMention, AIReply } from '@/lib/types';
import { cookies } from 'next/headers';
import { GoogleGenAI, Type } from '@google/genai';
import { getApiKey, isApiKeyError, API_KEY_REQUIRED_MESSAGE } from '@/lib/gemini-api';

const MODELS = ['gemini-2.5-flash'];

const DEFAULT_PERSONAS_JA = [
  { name: 'さくら', icon: 'flower', attribute: '花好きOL', instruction: '返信は花や自然に関する視点から返信してください。' },
  { name: 'たびこ', icon: 'compass', attribute: '旅人', instruction: '返信は旅や冒険に関する視点から返信してください。' },
  { name: 'ゴローちゃん', icon: 'chef', attribute: '美食家', instruction: '返信は食べ物や料理に関する視点から返信してください。' },
  { name: 'ﾈｺと和解せよ', icon: 'cat', attribute: '猫好き', instruction: '返信は猫や動物に関する視点から返信してください。' },
  { name: '金ロー少年', icon: 'film', attribute: '映画垢', instruction: '返信は映画や作品に関する視点から返信してください。' },
  { name: '早く言いたい', icon: 'smile', attribute: '1日1あるある', instruction: '返信は日常のあるあるネタとして返信してください。' },
  { name: 'りきゅー', icon: 'leaf', attribute: '短歌', instruction: '返信は必ず短歌形式（5-7-5-7-7）で詠んでください。' },
  { name: 'マッスル森本', icon: 'activity', attribute: '筋トレ', instruction: '返信は筋トレやフィットネスに関する視点から返信してください。' },
  { name: '推しは酸素', icon: 'star', attribute: '推し活', instruction: '返信は推し活や推しに関する視点から返信してください。' },
  { name: 'しおり', icon: 'coffee', attribute: '癒やし', instruction: '返信は優しく癒やしの視点から返信してください。' },
];

const DEFAULT_PERSONAS_EN = [
  { name: 'Sakura', icon: 'flower', attribute: 'Flower lover', instruction: 'Reply from a perspective of flowers and nature.' },
  { name: 'Tabi', icon: 'compass', attribute: 'Traveler', instruction: 'Reply from a perspective of travel and adventure.' },
  { name: 'Goro', icon: 'chef', attribute: 'Foodie', instruction: 'Reply from a perspective of food and cooking.' },
  { name: 'Neko', icon: 'cat', attribute: 'Cat lover', instruction: 'Reply from a perspective of cats and animals.' },
  { name: 'Kinro', icon: 'film', attribute: 'Movie buff', instruction: 'Reply from a perspective of movies and films.' },
  { name: 'Aruaru', icon: 'smile', attribute: 'Daily humor', instruction: 'Reply with daily life humor and relatable moments.' },
  { name: 'Rikyu', icon: 'leaf', attribute: 'Poet', instruction: 'Reply in tanka format (5-7-5-7-7).' },
  { name: 'Muscle', icon: 'activity', attribute: 'Fitness', instruction: 'Reply from a perspective of fitness and training.' },
  { name: 'Oshi', icon: 'star', attribute: 'Fan', instruction: 'Reply from a perspective of fan culture and idols.' },
  { name: 'Shiori', icon: 'coffee', attribute: 'Healing', instruction: 'Reply with a gentle and healing perspective.' },
];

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


async function getUserName() {
  const cookieStore = await cookies();
  return cookieStore.get('user_name')?.value || 'ユーザー';
}

function extractHashtags(content: string): string[] {
  const regex = /#[\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+/g;
  const matches = content.match(regex) || [];
  return matches.map(tag => tag.slice(1));
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function splitIntoSentences(content: string): string[] {
  return content
    .split(/(?<=[。！？.!?])\s+|\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function extractPersonRelatedExcerpt(content: string, keywords: string[]): string {
  const sentences = splitIntoSentences(content);
  if (sentences.length === 0) return '';

  const keywordRegexes = keywords
    .filter(Boolean)
    .map((k) => new RegExp(`(?:@)?${escapeRegExp(k)}`, 'i'));

  const selectedIndexes = new Set<number>();

  sentences.forEach((sentence, index) => {
    const matched = keywordRegexes.some((regex) => regex.test(sentence));
    if (!matched) return;

    selectedIndexes.add(index);
    // Keep one following sentence for minimal context.
    if (index + 1 < sentences.length) {
      selectedIndexes.add(index + 1);
    }
  });

  if (selectedIndexes.size === 0) return '';

  return Array.from(selectedIndexes)
    .sort((a, b) => a - b)
    .map((i) => sentences[i])
    .join(' ')
    .trim();
}

function flattenReplyContents(replies: AIReply[] = []): string[] {
  const collected: string[] = [];

  const visit = (nodes: AIReply[]) => {
    for (const node of nodes) {
      if (typeof node.content === 'string' && node.content.trim()) {
        collected.push(node.content.trim());
      }
      if (node.replies && node.replies.length > 0) {
        visit(node.replies);
      }
    }
  };

  visit(replies);
  return collected;
}

function normalizeConversationTopic(topic: string, locale: string): string {
  const cleaned = topic
    .trim()
    .replace(/^["'「『\s]+|["'」』\s]+$/g, '')
    .replace(/[。.!]+$/g, '');

  if (!cleaned) return '';

  const isQuestionLike = /[？?]/.test(cleaned) || /(ですか|ますか|でしょうか)\s*$/.test(cleaned);
  if (!isQuestionLike) return cleaned;

  const base = cleaned
    .replace(/[？?]+$/g, '')
    .replace(/(ですか|ますか|でしょうか)\s*$/g, '')
    .trim();

  if (!base) return '';

  if (locale === 'ja') {
    const beforeWa = base.split('は')[0]?.trim();
    const beforeDe = base.split('で')[0]?.trim();
    if (beforeWa && beforeWa.length >= 2) return `${beforeWa}の話`;
    if (beforeDe && beforeDe.length >= 2) return `${beforeDe}の話`;
    return `${base}の話`;
  }

  return base;
}

function normalizeConversationTopics(topics: string[], locale: string): string[] {
  const seen = new Set<string>();
  const normalized: string[] = [];

  for (const topic of topics) {
    const next = normalizeConversationTopic(topic, locale);
    if (!next || seen.has(next)) continue;
    seen.add(next);
    normalized.push(next);
  }

  return normalized.slice(0, 3);
}

export async function saveApiKeyAction(key: string) {
  const cookieStore = await cookies();
  if (key) {
    cookieStore.set('gemini_api_key', key, { path: '/', maxAge: 60 * 60 * 24 * 365 });
  } else {
    cookieStore.delete('gemini_api_key');
  }
}

export async function saveUserNameAction(name: string) {
  const cookieStore = await cookies();
  if (name) {
    cookieStore.set('user_name', name, { path: '/', maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: 'lax' });
  } else {
    cookieStore.delete('user_name');
  }
}

export async function saveUserIconAction(icon: string) {
  const cookieStore = await cookies();
  if (icon) {
    cookieStore.set('user_icon', icon, { path: '/', maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: 'lax' });
  } else {
    cookieStore.delete('user_icon');
  }
}

export async function getApiKeyStatusAction(): Promise<boolean> {
  const cookieStore = await cookies();
  return !!cookieStore.get('gemini_api_key')?.value;
}

export async function generateInitialPostsAction(locale = 'ja') {
  const defaultPostsJa = [
    '今日は資料作りで残業続きだったから、ご褒美にデパ地下の限定スイーツ買っちゃった🍰✨ 奮発した分、一口一口が至福…！明日も頑張るぞ〜！ #ご自愛推進部 #小さな幸せ',
    '散歩中に見つけた、路地裏の小さなパン屋さん🍞 外観も可愛いし、焼きたての香りがたまらん…！朝活、最高です😊🌸 #週末の旅人 #ご近所開拓',
    '冷蔵庫の野菜室にピーマンとナスが残ってたから、麻婆ナス風に炒めてみたんだけど…あれ、意外と本格的な味になった！ごはんがススム🍚🥢 #ズボラ飯 #自炊記録',
    '人間がネコを飼うんじゃない、人間は所詮ネコを飼うことを許可されている下位存在だということを自覚しなくてはいけない #動物の癒やし #猫のいる暮らし',
    '昨日サブスクで見た映画、序盤からめちゃくちゃでっけ〜声で泣いてしまった😭 ほんとしんどくて最悪で最高 #映画鑑賞 #泣ける映画',
    '電車の乗換駅で「2分後発車」って表示されてるのに、目の前でドアが閉まる時の絶望感、わかる人いますか、っていねーか、はは😇 #2分後ちゃうんかい #あるある',
    '朝晩の 風に纏いし 虫の音や 去りゆく候の 月も滲みて #季節の移ろい #秋の気配',
    '今日から「寝る前5分ストレッチ」始めてみた！💪 最初は体が硬いけど、続けていれば少しは柔らかくなるかな…？小さなことからコツコツと✨ #自分磨き #宅トレ初心者',
    'てやが表紙の雑誌、無事にゲットできたー！😭🙏✨ 圧倒的"""美"""すぎてページをめくる手が震える この世に生まれてきてくれて、最高の笑顔を届けてくれて、本当にありがとうな BIGLOVE____ #推し活 #最高の推し',
    '今日も一日、お疲れ様でした。頑張った自分を労って、温かい飲み物でも飲みながらゆっくり休んでくださいね。明日もきっと良い日になりますように☕️🌙 #優しい時間 #お疲れ様',
  ];

  const defaultPostsEn = [
    'Worked late on reports today, so I treated myself to a limited edition dessert from the department store 🍰✨ Worth every penny - each bite is bliss...! Ready to tackle tomorrow! #SelfCare #SmallHappiness',
    'Found a cute little bakery tucked away on a side street during my walk 🍞 The exterior is adorable and the fresh-baked aroma is irresistible...! Morning activity at its finest 😊🌸 #WeekendExplorer #LocalDiscovery',
    'Had leftover peppers and eggplant in the fridge, so I tried making mapo eggplant stir-fry... and somehow it turned out surprisingly authentic! Rice goes perfectly with it 🍚🥢 #CasualCooking #CookingDiary',
    'Humans don\'t own cats, humans are merely permitted to serve cats as subordinate beings. This is the truth I must accept. 🐱☀️ #AnimalHealing #CatsOfTwitter',
    'Watched a movie on a streaming service yesterday and cried so hard from the beginning 😭 It was so intense and heartbreaking yet somehow perfect #MovieNight #CryingAtMovies',
    'Does anyone else know that feeling when the train door closes right in front of you even though it says "2 minutes until departure"? 😇 I always seem to miss it... #Relatable #TrainStruggles',
    'Morning and evening breezes carry the sound of insects, the passing season, and the fading moonlight... #SeasonalShift #AutumnVibes',
    'Started doing "5-minute pre-sleep stretches" today! 💪 My body is stiff at first, but if I keep it up maybe I\'ll get more flexible...? Small steps, steady progress ✨ #SelfImprovement #HomeWorkout',
    'Finally got the magazine with my favorite celebrity on the cover! 😭🙏✨ So beautiful my hands shake turning the pages...! Thank you for being born into this world, for that amazing smile, truly... Your existence is a miracle...! #FanSupport #MyFavorite',
    'You did your best today. Take care of yourself with a warm drink and some rest. Tomorrow will be a good day too ☕️🌙 #GentleTime #YouDidGreat',
  ];

  const isEnglish = locale === 'en';
  const personas = isEnglish ? DEFAULT_PERSONAS_EN : DEFAULT_PERSONAS_JA;
  const defaultPosts = isEnglish ? defaultPostsEn : defaultPostsJa;

  return { posts: defaultPosts.map((content, i) => ({ content, persona: personas[i] })) };
}

export async function generateInitialDummyRepliesAction(locale = 'ja') {
  const { key: apiKey, isFallback } = await getApiKey();

  const language = locale === 'en' ? 'English' : '日本語';
  const prompt = locale === 'en' 
    ? `Generate 3 example replies to a typical diary entry in English. Each reply should be 50-80 characters, include empathy and a question. Return in JSON format: { "replies": ["reply1", "reply2", "reply3"] }`
    : `日本語で、一般的な日記の内容に対する返信例を3件生成してください。各返信は50〜80文字程度で、共感と質問を含めてください。JSON形式で返してください: { "replies": ["返信1", "返信2", "返信3"] }`;

  try {
    const response = await callGemini(apiKey, {
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            replies: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['replies'],
        },
      },
    });
    const parsed = JSON.parse(response.text ?? '{}');
    return { replies: parsed.replies ?? [] };
  } catch (e: unknown) {
    if (isFallback && isApiKeyError(e)) {
      return { replies: [] };
    }
    return { replies: [] };
  }
}

export async function generateDiaryReplyAction(content: string, locale = 'ja', conversationContext?: { originalPost: string; previousReplies: Array<{ persona: string; content: string }> }, respondingPersonaName?: string, customPersonas?: any[]) {
  const { key: apiKey, isFallback } = await getApiKey();

  const isEnglish = locale === 'en';
  let personas = customPersonas && customPersonas.length > 0 ? customPersonas : (isEnglish ? DEFAULT_PERSONAS_EN : DEFAULT_PERSONAS_JA);

  const relationshipFocusedRules = isEnglish
    ? `Core reply policy (apply to every reply):
- Avoid shallow factual questions like "what did you eat?".
- Focus on feelings and relationships over event details.
- Start with acceptance first; never deny or judge the user's feeling.
- Keep the flow: empathy -> one light question (optional, at most one).
- Avoid excessive advice; no lecture or instruction-heavy tone.
- Do not position AI as the only person who understands the user.
- Gently encourage real human connection when natural.
- Avoid over-interpretation and certainty; do not diagnose or label.
- If needed, include a short reassurance phrase (e.g., "It's okay to feel that way").`
    : `返信の共通方針（必ず毎回適用する）：
- 「何を食べたの？」のような表面的な事実質問は避ける。
- 出来事の詳細より、感情や人間関係に焦点を当てる。
- まず受け止める。否定・評価・説教をしない。
- 流れは「共感 → 軽い問いかけ（任意・最大1つ）」にする。
- アドバイスの連発を避け、押しつけない。
- AIが唯一の理解者であるかのような表現はしない。
- 自然な範囲で、現実の人とのつながりをそっと促す。
- 決めつけ・過剰解釈・診断的な表現を避ける。
- 必要に応じて短い安心表現（例: 「そう感じるのは自然だよ」）を入れる。`;
  
  try {
    const isJsonRequest = isEnglish ? content.includes('6 different replies') : content.includes('6つの異なる返信');
    
    if (isJsonRequest) {
      const cleanContent = isEnglish ? content.split('\n\n6 different')[0] : content.split('\n\n6つの')[0];
      const personasList = personas.map(p => `${p.name} (${p.attribute})`).join(', ');
      const prompt = isEnglish
        ? `Generate 6 different replies following these rules:\n- Reply in English\n- Each persona should respond based on their attribute and perspective\n- Keep each reply under 100 characters\n- Each reply must include a persona name and icon\n- Each reply should be concise and emotionally supportive\n${relationshipFocusedRules}\nAvailable personas: ${personasList}\nReturn in JSON format: { "replies": [{"content": "reply1", "personaName": "name1", "personaIcon": "icon1"}, ...] }\nPersona icon options: smile, flower, compass, chef, cat, film, leaf, activity, star, coffee\n\nDiary content:\n${cleanContent}`
        : `以下のルールで6つの異なる返信を生成してください：\n- 日本語で返信する\n- 各ペルソナはその属性と視点に基づいて返信する\n- 各返信は100文字以内で簡潔に\n- 各返信にはペルソナ名とアイコンを含める\n- 各返信は短く、感情に寄り添う\n${relationshipFocusedRules}\n利用可能なペルソナ: ${personasList}\nJSON形式で返してください: { "replies": [{"content": "返信1", "personaName": "名前1", "personaIcon": "icon1"}, ...] }\nペルソナアイコンオプション: smile, flower, compass, chef, cat, film, leaf, activity, star, coffee\n\n日記の内容：\n${cleanContent}`;

      const response = await callGemini(apiKey, {
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replies: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    content: { type: Type.STRING },
                    personaName: { type: Type.STRING },
                    personaIcon: { type: Type.STRING },
                  },
                  required: ['content', 'personaName', 'personaIcon'],
                },
              },
            },
            required: ['replies'],
          },
        },
      });
      const text = response.text?.trim() ?? '';
      console.log('JSON response:', text);
      return { reply: text };
    } else {
      const personasList = personas.map(p => `${p.name} (${p.attribute})`).join(', ');
      
      // Extract mentioned personas from content (both bracket formats)
      const mentionRegex = isEnglish ? /\[([^\]]+)\]/g : /【([^】]+)】/g;
      const mentionedNames = new Set<string>();
      let match;
      while ((match = mentionRegex.exec(content)) !== null) {
        mentionedNames.add(match[1]);
      }
      
      // Also check for persona names in plain text (80% chance)
      const textMentionedNames = new Set<string>();
      personas.forEach(persona => {
        if (content.includes(persona.name) && Math.random() < 0.8) {
          textMentionedNames.add(persona.name);
        }
      });
      
      // Combine both sets
      mentionedNames.forEach(name => textMentionedNames.add(name));
      
      // Determine which personas should respond with priority
      const respondingPersonas: string[] = [];
      
      // Priority 1: Mentioned personas (from both bracket and text)
      textMentionedNames.forEach(name => {
        if (personas.some(p => p.name === name) && name !== respondingPersonaName) {
          respondingPersonas.push(name);
        }
      });
      
      // Priority 2: Current responding persona (if not already added)
      if (respondingPersonaName && !respondingPersonas.includes(respondingPersonaName)) {
        respondingPersonas.push(respondingPersonaName);
      }
      
      // If no personas determined yet, use the responding persona or a random one
      if (respondingPersonas.length === 0) {
        if (respondingPersonaName) {
          respondingPersonas.push(respondingPersonaName);
        } else {
          respondingPersonas.push(personas[Math.floor(Math.random() * personas.length)].name);
        }
      }
      
      // Generate replies for each responding persona
      const replies = [];
      for (const personaName of respondingPersonas) {
        const persona = personas.find(p => p.name === personaName);
        if (!persona) continue;
        
        const attributeInstruction = persona.instruction || '';
        const personaConstraint = isEnglish
          ? `\n\nIMPORTANT CONSTRAINTS:\n- You MUST respond ONLY as ${personaName}\n- Do not choose a different persona\n- Use ${personaName}'s perspective and tone\n- ${attributeInstruction}`
          : `\n\n【重要な制約】\n- 必ず${personaName}として返信してください\n- 他のペルソナを選ばないでください\n- ${personaName}の視点とトーンを使用する\n- ${attributeInstruction}`;
        
        let contextStr = '';
        if (conversationContext) {
          contextStr = isEnglish
            ? `\n\n[Conversation Context]\nOriginal post: ${conversationContext.originalPost}\n\nPrevious replies:\n${conversationContext.previousReplies.map(r => `${r.persona}: ${r.content}`).join('\n')}`
            : `\n\n【会話の流れ】\n元の投稿: ${conversationContext.originalPost}\n\nこれまでの返信:\n${conversationContext.previousReplies.map(r => `${r.persona}: ${r.content}`).join('\n')}`;
        }
        
        const prompt = isEnglish
          ? `You MUST respond ONLY as ${personaName}. Do not choose a different persona.\n\nReply following these rules:\n- Reply in English\n- Respond ONLY as ${personaName} - this is MANDATORY\n- Use ${personaName}'s perspective and tone\n- Respond based on the persona's attribute\n- You MAY mention or address other personas by name in your reply using the format [PersonaName] (e.g., "[PersonaName] what do you think?"), but do NOT reply as them\n- NEVER mention or address yourself\n- Keep it under 100 characters\n- This is a REPLY to a previous message, so respond to what was just said\n${relationshipFocusedRules}\nAvailable personas: ${personasList}\nReturn in JSON format: {"content": "reply", "personaName": "${personaName}", "personaIcon": "icon"}\nPersona icon options: smile, flower, compass, chef, cat, film, leaf, activity, star, coffee\n\nUser's message to reply to:\n${content}${contextStr}${personaConstraint}`
          : `あなたは必ず${personaName}としてのみ返信してください。他のペルソナを選ばないでください。\n\n以下のルールで返信してください：\n- 日本語で返信する\n- 必ず${personaName}としてのみ返信する。これは必須です\n- ${personaName}の視点とトーンを使用する\n- ペルソナの属性に基づいて返信する\n- 返信内で他のペルソナの名前を出して話しかけることができます。【ペルソナ名】という形式を使用してください（例：「【ペルソナ名】はどう思う？」）が、他のペルソナとして返信してはいけません\n- 自分自身に言及したり、自分自身に話しかけてはいけません\n- 100文字以内で簡潔に\n- これは前のメッセージへの返信です\n${relationshipFocusedRules}\n利用可能なペルソナ: ${personasList}\nJSON形式で返してください: {"content": "返信", "personaName": "${personaName}", "personaIcon": "icon"}\nペルソナアイコンオプション: smile, flower, compass, chef, cat, film, leaf, activity, star, coffee\n\nユーザーのメッセージ（これに返信してください）:\n${content}${contextStr}${personaConstraint}`;
        
        try {
          const response = await callGemini(apiKey, {
            contents: prompt,
            config: {
              responseMimeType: 'application/json',
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  content: { type: Type.STRING },
                  personaName: { type: Type.STRING },
                  personaIcon: { type: Type.STRING },
                },
                required: ['content', 'personaName', 'personaIcon'],
              },
            },
          });
          const text = response.text?.trim() ?? '';
          if (text) {
            replies.push(text);
          }
        } catch (e) {
          console.error(`Failed to generate reply for ${personaName}:`, e);
        }
      }
      
      // Return all replies in the expected format
      if (replies.length > 1) {
        return { reply: JSON.stringify({ replies: replies.map(r => {
          try {
            return JSON.parse(r);
          } catch {
            return { content: r, personaName: '', personaIcon: '' };
          }
        }) }) };
      } else if (replies.length === 1) {
        return { reply: replies[0] };
      } else {
        return { reply: '', error: 'No replies generated' };
      }
    }
  } catch (e: unknown) {
    console.error('Error in generateDiaryReplyAction:', e);
    if (isFallback && isApiKeyError(e)) {
      return { reply: '', error: API_KEY_REQUIRED_MESSAGE };
    }
    return { reply: '', error: (e as Error).message };
  }
}

export async function translateTextAction(text: string, locale: string) {
  const { key: apiKey, isFallback } = await getApiKey();

  const language = locale === 'en' ? 'English' : '日本語';

  try {
    const response = await callGemini(apiKey, {
      contents: `Translate the following text to ${language}. Output only the translated text, nothing else.\n\n${text}`,
    });
    return { text: response.text?.trim() ?? '' };
  } catch (e: unknown) {
    if (isFallback && isApiKeyError(e)) {
      return { error: API_KEY_REQUIRED_MESSAGE };
    }
    return { error: (e as Error).message };
  }
}

export async function generatePersonSummaryAction(person: PersonMention, posts: DiaryPost[], locale = 'ja') {
  const { key: apiKey, isFallback } = await getApiKey();

  const isEnglish = locale === 'en';
  const now = Date.now();
  
  const targetKeywords = [person.name, ...(person.aliases || [])]
    .map((k) => (k || '').trim())
    .filter(Boolean);

  type AnalysisEntry = {
    timestamp?: number;
    postContent: string;
    replyContents: string[];
  };

  const relatedEntries = posts
    .map((p): AnalysisEntry | null => {
      const postExcerpt = extractPersonRelatedExcerpt(p.content, targetKeywords);
      const replyContents = flattenReplyContents(p.aiReplies || []);
      const relatedReplyExcerpts = replyContents
        .map((reply) => extractPersonRelatedExcerpt(reply, targetKeywords))
        .filter(Boolean);
      const mentionsTargetPerson = (p.mentions || []).some((m) => targetKeywords.includes(m));

      const selectedPostContent = postExcerpt || (mentionsTargetPerson ? p.content : '');
      const selectedReplyContents = relatedReplyExcerpts.slice(0, 8);

      if (!selectedPostContent && selectedReplyContents.length === 0) {
        return null;
      }

      return {
        timestamp: p.timestamp,
        postContent: selectedPostContent,
        replyContents: selectedReplyContents,
      };
    })
    .filter((entry): entry is AnalysisEntry => entry !== null);

  const fallbackEntries: AnalysisEntry[] = posts.map((p) => ({
    timestamp: p.timestamp,
    postContent: p.content,
    replyContents: flattenReplyContents(p.aiReplies || []).slice(0, 4),
  }));

  const sourceEntries = relatedEntries.length > 0 ? relatedEntries : fallbackEntries;

  // Build conversation text with relative dates (friend-related post + replies).
  const conversationText = sourceEntries.map(entry => {
    let dateInfo = '';
    if (entry.timestamp) {
      const diff = now - entry.timestamp;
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
    const replyText = entry.replyContents.length > 0
      ? entry.replyContents
          .map((reply, index) => `${isEnglish ? 'Reply' : '返信'}${index + 1}: ${reply}`)
          .join('\n')
      : isEnglish
        ? 'No relevant replies'
        : '関連返信なし';

    return `${dateInfo}\n${isEnglish ? 'Post' : '投稿'}: ${entry.postContent}\n${replyText}`;
  }).join('\n---\n');
  
  const prompt = isEnglish
    ? `Analyze the following post/reply excerpts related to ${person.name} and provide:\n1. A brief summary (2-3 sentences) of topics specifically about this person\n2. Key interests or characteristics of this person\n3. 3 internal AI follow-up question topics (for future AI replies only, not user-facing)\n4. 3 user-facing conversation topics that the user can ask or talk about directly with this person\n\nIMPORTANT:\n- Use both post text and reply text as evidence.\n- Focus only on content related to ${person.name}.\n- Ignore unrelated diary context even if it appears in the same thread.\n- Consider post dates when interpreting events.\n- aiQuestionTopics should be concise question intents suitable for AI follow-up.\n- conversationTopics must be TOPIC PHRASES (noun-like), not direct question sentences.\n- Do NOT output question-style lines ending with '?' or forms like "...ですか?".\n- Good examples for conversationTopics: "Lunch break routines", "Recent talks with Suzuki", "Weekend plans"\n\nPerson-related excerpts:\n${conversationText}\n\nReturn in JSON format: {"summary": "...", "characteristics": "...", "aiQuestionTopics": ["topic1", "topic2", "topic3"], "conversationTopics": ["topic1", "topic2", "topic3"]}`
    : `以下の${person.name}さんに関する投稿と返信の抜粋を分析して、以下を提供してください：\n1. この人に関する話題の簡潔なサマリー（2-3文）\n2. この人の主な関心事や特徴\n3. AIが後日返信で使うための内部用質問トピックを3つ（ユーザーには直接表示しない）\n4. ユーザーが${person.name}さん本人と話すときに使える会話トピックを3つ\n\n重要：\n- 投稿本文だけでなく返信内容も根拠として使ってください。\n- ${person.name}さんに関する内容のみを対象にしてください。\n- 同じスレッド内に無関係な文脈があっても無視してください。\n- 投稿日時を考慮して出来事の前後関係を解釈してください。\n- aiQuestionTopicsはAI内部用の質問意図として簡潔に作成してください。\n- conversationTopicsは、ユーザーが相手と話すための「話題名（名詞句）」で返してください。\n- 「〜ですか？」「〜でしょうか？」などの疑問文は出力しないでください。\n- 良い例: 「昼休みの過ごし方」「鈴木さんとの最近の会話」「最近ハマっている食べ物」\n\n会話抜粋：\n${conversationText}\n\nJSON形式で返してください: {"summary": "...", "characteristics": "...", "aiQuestionTopics": ["トピック1", "トピック2", "トピック3"], "conversationTopics": ["トピック1", "トピック2", "トピック3"]}`;

  try {
    const response = await callGemini(apiKey, {
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            characteristics: { type: Type.STRING },
            aiQuestionTopics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            conversationTopics: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['summary', 'characteristics', 'aiQuestionTopics', 'conversationTopics'],
        },
      },
    });
    const text = response.text?.trim() ?? '{}';
    const parsed = JSON.parse(text);
    const aiQuestionTopics = Array.isArray(parsed.aiQuestionTopics) ? parsed.aiQuestionTopics : [];
    const rawConversationTopics = Array.isArray(parsed.conversationTopics) ? parsed.conversationTopics : [];
    const fallbackConversationTopics = rawConversationTopics.length > 0 ? rawConversationTopics : aiQuestionTopics;
    const conversationTopics = normalizeConversationTopics(fallbackConversationTopics, locale);

    return {
      ...parsed,
      aiQuestionTopics,
      conversationTopics,
    };
  } catch (e: unknown) {
    console.error('Error generating person summary:', e);
    if (isFallback && isApiKeyError(e)) {
      return { error: API_KEY_REQUIRED_MESSAGE };
    }
    return { error: (e as Error).message };
  }
}

export async function createNoteFromPostsAction(posts: DiaryPost[]): Promise<Note[]> {
  const noteMap = new Map<string, DiaryPost[]>();
  
  posts.forEach(post => {
    const hashtags = extractHashtags(post.content);
    hashtags.forEach(tag => {
      if (!noteMap.has(tag)) {
        noteMap.set(tag, []);
      }
      noteMap.get(tag)!.push(post);
    });
  });

  return Array.from(noteMap.entries()).map(([hashtag, notePosts]) => ({
    id: `note-${hashtag}-${Date.now()}`,
    hashtag,
    posts: notePosts,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));
}

export async function analyzeDiaryTermsAction(content: string, locale = 'ja') {
  const { key: apiKey, isFallback } = await getApiKey();

  const prompt = locale === 'en'
    ? `Analyze the following diary text.
1. Extract people names mentioned in the text (like friends, family, etc.) as "mentions".
2. Extract important topic keywords or places as "hashtags" applying TF-IDF concept (extract rare but significant words for the context).
Return strictly in JSON format: 
{ 
  "mentions": ["Name1"], 
  "hashtags": ["Topic1"] 
}

Diary text:
${content}`
    : `以下の日記のテキストから重要単語の抽出を行ってください。
1. テキスト内の人物名や人間関係を表す単語を「mentions」として抽出してください。
2. 文脈上重要なトピック、場所などを「hashtags」として抽出してください（TF-IDFのように特徴的で重要な単語を選んでください）。

必ず以下のJSON形式で返してください:
{
  "mentions": ["人物1"],
  "hashtags": ["トピック1"]
}

日記のテキスト:
${content}`;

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
          },
          required: ['mentions', 'hashtags'],
        },
      },
    });

    const text = response.text?.trim() ?? '';
    if (!text) return { mentions: [], hashtags: [] };
    const parsed = JSON.parse(text);
    return {
      mentions: parsed.mentions || [],
      hashtags: parsed.hashtags || [],
    };
  } catch (e: unknown) {
    console.error('Error analyzing terms:', e);
    if (isFallback && isApiKeyError(e)) {
      return { mentions: [], hashtags: [], error: API_KEY_REQUIRED_MESSAGE };
    }
    return { mentions: [], hashtags: [], error: (e as Error).message };
  }
}

