'use client';
import { useAiTasks } from '@/hooks/use-ai-tasks';
import { addAiTask, removeAiTask } from '@/lib/aiTasks';
import { saveStoredPosts, getStoredPosts, POSTS_UPDATED_EVENT } from '@/lib/postsStore';


import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from 'next/navigation';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, ChevronUp, Send, Loader2, Flower, Compass, ChefHat, Cat, Film, Smile, Leaf, Activity, Star, Coffee, MoreVertical, Trash2, Edit2, Tags } from 'lucide-react';
import { generateDiaryReplyAction, analyzeDiaryTermsAction, getApiKeyStatusAction } from '@/app/actions';
import { API_KEY_REQUIRED_MESSAGE } from '@/lib/api-constants';
import { savePersonaMemory } from '@/lib/persona-memory';
import { extractPersonMentions, getExistingPeople, findPersonByName, addPersonMention } from '@/lib/personMentions';
import { addNotification } from '@/lib/notifications';
import RichTextarea from '@/components/rich-textarea';
import { AiReplyLoading } from '@/components/ai-reply-loading';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { DiaryPost, AIReply, PersonMention } from '@/lib/types';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

const PERSONAS_DATA = {
  ja: [
    { name: 'さくら', icon: 'flower', attribute: '花好きOL' },
    { name: 'たびこ', icon: 'compass', attribute: '旅人' },
    { name: 'ゴローちゃん', icon: 'chef', attribute: '美食家' },
    { name: 'ﾈｺと和解せよ', icon: 'cat', attribute: '猫好き' },
    { name: '金ロー少年', icon: 'film', attribute: '映画垢' },
    { name: '早く言いたい', icon: 'smile', attribute: '1日1あるある' },
    { name: 'りきゅー', icon: 'leaf', attribute: '短歌' },
    { name: 'マッスル森本', icon: 'activity', attribute: '筋トレ' },
    { name: '推しは酸素', icon: 'star', attribute: '推し活' },
    { name: 'しおり', icon: 'coffee', attribute: '癒やし' },
  ],
  en: [
    { name: 'Sakura', icon: 'flower', attribute: 'Flower lover' },
    { name: 'Tabi', icon: 'compass', attribute: 'Traveler' },
    { name: 'Goro', icon: 'chef', attribute: 'Foodie' },
    { name: 'Neko', icon: 'cat', attribute: 'Cat lover' },
    { name: 'Kinro', icon: 'film', attribute: 'Movie buff' },
    { name: 'Aruaru', icon: 'smile', attribute: 'Humor' },
    { name: 'Rikyu', icon: 'leaf', attribute: 'Poet' },
    { name: 'Muscle', icon: 'activity', attribute: 'Fitness' },
    { name: 'Oshi', icon: 'star', attribute: 'Fan' },
    { name: 'Shiori', icon: 'coffee', attribute: 'Healing' },
  ],
};

function getPersonaByName(personaName: string, locale: string) {
  try {
    const stored = localStorage.getItem('aiPersonas');
    if (stored) {
      const personas = JSON.parse(stored);
      const persona = personas.find((p: any) => p.name === personaName);
      if (persona) return persona;
    }
  } catch (e) {
    console.error('Failed to get persona from localStorage:', e);
  }
  const personas = locale === 'en' ? PERSONAS_DATA.en : PERSONAS_DATA.ja;
  return personas.find(p => p.name === personaName) || null;
}

function getRandomPersona(locale: string) {
  try {
    const stored = localStorage.getItem('aiPersonas');
    if (stored) {
      const personas = JSON.parse(stored);
      if (personas.length > 0) {
        return personas[Math.floor(Math.random() * personas.length)];
      }
    }
  } catch (e) {
    console.error('Failed to get random persona from localStorage:', e);
  }
  const personas = locale === 'en' ? PERSONAS_DATA.en : PERSONAS_DATA.ja;
  return personas[Math.floor(Math.random() * personas.length)];
}

function getIconComponent(iconName?: string) {
  const iconMap: Record<string, React.ReactNode> = {
    flower: <Flower className="h-5 w-5" />,
    compass: <Compass className="h-5 w-5" />,
    chef: <ChefHat className="h-5 w-5" />,
    cat: <Cat className="h-5 w-5" />,
    film: <Film className="h-5 w-5" />,
    smile: <Smile className="h-5 w-5" />,
    leaf: <Leaf className="h-5 w-5" />,
    activity: <Activity className="h-5 w-5" />,
    star: <Star className="h-5 w-5" />,
    coffee: <Coffee className="h-5 w-5" />,
  };
  return iconMap[iconName || 'smile'] || <Smile className="h-5 w-5" />;
}

function parseMentions(text: string) {
  return [...text.matchAll(/@([\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+)/g)].map(m => m[1]);
}
function parseHashtags(text: string) {
  return [...text.matchAll(/#([\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+)/g)].map(m => m[1]);
}
function renderHighlighted(text: string) {
  const parts = text.split(/([@#][\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('@')) return <span key={i} className="text-blue-500 font-medium">{part}</span>;
    if (part.startsWith('#')) return <span key={i} className="text-green-600 font-medium">{part}</span>;
    return <span key={i}>{part}</span>;
  });
}

function ReplyThread({
  reply,
  onReply,
  aiReplying,
  aiPreReplying,
  depth = 0,
  t,
  userName,
  userIcon,
}: {
  reply: AIReply;
  onReply: (replyId: string, text: string) => Promise<void>;
  aiReplying: boolean;
  aiPreReplying: boolean;
  depth?: number;
  t: any;
  userName: string;
  userIcon: string;
}) {
  const [showReplies, setShowReplies] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setIsReplying(true);
    await onReply(reply.id, replyText.trim());
    setReplyText('');
    setIsReplying(false);
  };

  const hasReplies = reply.replies && reply.replies.length > 0;

  return (
    <div className={`space-y-3 ${depth > 0 ? 'border-l-2 border-muted pl-4' : ''}`}>
      <div className="flex gap-3">
        {reply.isUser ? (
          <div className="h-8 w-8 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
            {getIconComponent(userIcon)}
          </div>
        ) : (
          <div className="h-8 w-8 shrink-0 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
            {getIconComponent(reply.persona?.icon)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">
              {reply.isUser ? (userName || 'You') : (reply.persona?.name || t('aiName'))}
              {reply.persona?.attribute && <span className="text-xs text-muted-foreground ml-1">｜{reply.persona.attribute}</span>}
            </span>
            <span className="text-xs text-muted-foreground">{reply.createdAt}</span>
          </div>
          <p className="mt-1 text-sm leading-relaxed">{renderHighlighted(reply.content)}</p>

          {/* 返信入力 */}
          <div className="mt-3 flex gap-2">
            <RichTextarea
              value={replyText}
              onChange={setReplyText}
              placeholder={t('replyPlaceholder')}
              rows={1}
              className="flex-1 min-h-[36px]"
              submitOnEnter
              onSubmit={handleReply}
            />
            <Button size="sm" onClick={handleReply} disabled={isReplying || !replyText.trim()} className="shrink-0">
              {isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* ネストされた返信 */}
      {hasReplies && (
        <>
          <button
            onClick={() => setShowReplies(v => !v)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            {showReplies ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            {showReplies ? t('hideReplies') : t('showReplies')} ({reply.replies!.length})
          </button>

          {showReplies && (
            <div className="space-y-3 border-l-2 border-muted pl-4">
              {reply.replies!.map(nestedReply => (
                <div key={nestedReply.id} className="animate-float-up">
                  <ReplyThread
                    reply={nestedReply}
                    onReply={onReply}
                    aiReplying={aiReplying}
                    aiPreReplying={aiPreReplying}
                    depth={depth + 1}
                    t={t}
                    userName={userName}
                    userIcon={userIcon}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* AIが返信中 */}
      {(aiReplying || aiPreReplying) && (
        <AiReplyLoading
          isPreparing={aiPreReplying}
          preparingLabel={`${t('aiName')} ${t('typing')}`}
          waitingLabel={t('aiReplying')}
        />
      )}
    </div>
  );
}

function PostCard({
  post,
  onReply,
  onDelete,
  onEdit,
  aiReplying,
  aiPreReplying,
  userName,
  userIcon,
  onApproveTag,
  onRejectTag,
}: {
  post: DiaryPost;
  onReply: (postId: string, text: string) => Promise<void>;
  onDelete: (postId: string) => void;
  onEdit: (postId: string, content: string, tags?: { mentions: string[], hashtags: string[], suggestedMentions: string[], suggestedHashtags: string[] }) => void;
  aiReplying: boolean;
  aiPreReplying: boolean;
  userName: string;
  userIcon: string;
  onApproveTag?: (postId: string, type: 'mention' | 'hashtag', value: string) => void;
  onRejectTag?: (postId: string, type: 'mention' | 'hashtag', value: string) => void;
}) {
  const t = useTranslations('feed');
  const router = useRouter();
  const [showReplies, setShowReplies] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const [editMentions, setEditMentions] = useState<string[]>(post.mentions || []);
  const [editHashtags, setEditHashtags] = useState<string[]>(post.hashtags || []);
  const [editSugMentions, setEditSugMentions] = useState<string[]>((post.suggestedMentions || []).filter(m => !(post.mentions || []).includes(m)));
  const [editSugHashtags, setEditSugHashtags] = useState<string[]>((post.suggestedHashtags || []).filter(h => !(post.hashtags || []).includes(h)));

  useEffect(() => {
    if (isEditing) return;
    setEditText(post.content);
    setEditMentions(post.mentions || []);
    setEditHashtags(post.hashtags || []);
    setEditSugMentions((post.suggestedMentions || []).filter(m => !(post.mentions || []).includes(m)));
    setEditSugHashtags((post.suggestedHashtags || []).filter(h => !(post.hashtags || []).includes(h)));
  }, [post, isEditing]);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setIsReplying(true);
    await onReply(post.id, replyText.trim());
    setReplyText('');
    setIsReplying(false);
  };

  const handleEditSave = () => {
    if (editText.trim()) {
      onEdit(post.id, editText.trim(), {
        mentions: editMentions,
        hashtags: editHashtags,
        suggestedMentions: editSugMentions,
        suggestedHashtags: editSugHashtags
      });
      setIsEditing(false);
    }
  };

  const handleEditCancel = () => {
    setEditText(post.content);
    setEditMentions(post.mentions || []);
    setEditHashtags(post.hashtags || []);
    setEditSugMentions(post.suggestedMentions || []);
    setEditSugHashtags(post.suggestedHashtags || []);
    setIsEditing(false);
  };

  const handlePersonNav = (name: string) => {
    const stored = localStorage.getItem('personMentions');
    if (stored) {
      const people = JSON.parse(stored);
      const found = people.find((p: any) => p.name === name || (p.aliases && p.aliases.includes(name)));
      if (found) {
        router.push('/people/' + found.id);
        return;
      }
    }
  };

  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      {/* 投稿本文 */}
      <div className="flex gap-3">
        {post.isAiPost ? (
          <div className="h-9 w-9 shrink-0 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
            {getIconComponent(post.persona?.icon)}
          </div>
        ) : (
          <div className="h-9 w-9 shrink-0 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
            {getIconComponent(userIcon)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">
                {post.isAiPost ? (post.persona?.name || t('aiName')) : (userName || 'You')}
                {post.persona?.attribute && <span className="text-xs text-muted-foreground ml-1">｜{post.persona.attribute}</span>}
              </span>
              <span className="text-xs text-muted-foreground">{post.createdAt}</span>
            </div>
            {!post.isAiPost && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-6 w-6">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setIsEditing(true)}>
                    <Edit2 className="h-4 w-4 mr-2" />
                    編集
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onDelete(post.id)} className="text-destructive">
                    <Trash2 className="h-4 w-4 mr-2" />
                    削除
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
          {isEditing ? (
            <div className="mt-3 space-y-2">
              <RichTextarea
                value={editText}
                onChange={setEditText}
                placeholder={t('placeholder')}
                rows={4}
                className="w-full"
              />
              <div className="border rounded-md p-3 bg-muted/30">
                <p className="text-xs font-semibold mb-2">タグの編集 (クリックで採用/未採用の切り替え)</p>
                <div className="flex flex-wrap gap-2">
                  {editMentions.map(m => (
                    <button key={'em-'+m} onClick={() => { setEditMentions(p => p.filter(x => x !== m)); setEditSugMentions(p => [...p, m]); }} className="text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded px-2 py-1">
                      @{m} ×
                    </button>
                  ))}
                  {editHashtags.map(h => (
                    <button key={'eh-'+h} onClick={() => { setEditHashtags(p => p.filter(x => x !== h)); setEditSugHashtags(p => [...p, h]); }} className="text-sm bg-green-50 text-green-700 border border-green-200 rounded px-2 py-1">
                      #{h} ×
                    </button>
                  ))}
                  {editSugMentions.map(m => (
                    <button key={'esm-'+m} onClick={() => { setEditSugMentions(p => p.filter(x => x !== m)); setEditMentions(p => [...p, m]); }} className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 opacity-60 hover:opacity-100">
                      @{m} +
                    </button>
                  ))}
                  {editSugHashtags.map(h => (
                    <button key={'esh-'+h} onClick={() => { setEditSugHashtags(p => p.filter(x => x !== h)); setEditHashtags(p => [...p, h]); }} className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 opacity-60 hover:opacity-100">
                      #{h} +
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button size="sm" variant="outline" onClick={handleEditCancel}>
                  キャンセル
                </Button>
                <Button size="sm" onClick={handleEditSave}>
                  保存
                </Button>
              </div>
            </div>
          ) : (
            <>
              <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap cursor-pointer hover:opacity-80" onClick={() => router.push(`/post/${post.id}`)}>{renderHighlighted(post.content)}</p>
              
              {/* 抽出されたタグを表示 */}
                            {((post.mentions?.length ?? 0) > 0 || (post.hashtags?.length ?? 0) > 0 || (post.suggestedMentions?.length ?? 0) > 0 || (post.suggestedHashtags?.length ?? 0) > 0) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.mentions?.map(mention => (
                    <button 
                      key={`m-${mention}`}
                      onClick={(e) => { e.stopPropagation(); handlePersonNav(mention); }}
                      className="text-sm bg-blue-50 text-blue-700 rounded px-2 py-1 hover:bg-blue-100"
                      title="詳細を見る"
                    >
                      @{mention}
                    </button>
                  ))}
                  {post.hashtags?.map(tag => (
                    <button 
                      key={`h-${tag}`}
                      onClick={(e) => { e.stopPropagation(); router.push('/notes/' + tag); }}
                      className="text-sm bg-green-50 text-green-700 rounded px-2 py-1 hover:bg-green-100"
                      title="ノートを見る"
                    >
                      #{tag}
                    </button>
                  ))}
                  {post.suggestedMentions?.filter(m => !(post.mentions || []).includes(m)).map(mention => (
                    <button 
                      key={`sug-m-${mention}`}
                      onClick={() => {
                        setIsEditing(true);
                        setEditSugMentions(p => p.filter(x => x !== mention));
                        setEditMentions(p => [...p, mention]);
                      }}
                      className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 cursor-pointer hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                      title="クリックで採用"
                    >
                      @{mention}
                    </button>
                  ))}
                  {post.suggestedHashtags?.filter(h => !(post.hashtags || []).includes(h)).map(tag => (
                    <button 
                      key={`sug-h-${tag}`}
                      onClick={() => {
                        setIsEditing(true);
                        setEditSugHashtags(p => p.filter(x => x !== tag));
                        setEditHashtags(p => [...p, tag]);
                      }}
                      className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 cursor-pointer hover:bg-green-50 hover:text-green-700 hover:border-green-200 transition-colors"
                      title="クリックで採用"
                    >
                      #{tag}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* ツリー返信 */}
      {post.aiReplies.length > 0 && (
        <>
          <button
            onClick={() => setShowReplies(v => !v)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
          >
            {showReplies ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            {showReplies ? t('hideReplies') : t('showReplies')} ({post.aiReplies.length})
          </button>

          {showReplies && (
            <div className="space-y-3 border-l-2 border-muted pl-4">
              {post.aiReplies.map(reply => (
                <div key={reply.id} className="animate-float-up">
                  <ReplyThread
                    reply={reply}
                    onReply={onReply}
                    aiReplying={aiReplying}
                    aiPreReplying={aiPreReplying}
                    t={t}
                    userName={userName}
                    userIcon={userIcon}
                  />
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* AIが返信中 */}
      {(aiReplying || aiPreReplying) && (
        <AiReplyLoading
          isPreparing={aiPreReplying}
          preparingLabel={`${t('aiName')} ${t('typing')}`}
          waitingLabel={t('aiReplying')}
        />
      )}

      {/* 返信入力 */}
      <div className="flex gap-2">
        <RichTextarea
          value={replyText}
          onChange={setReplyText}
          placeholder={t('replyPlaceholder')}
          rows={1}
          className="flex-1 min-h-[36px]"
          submitOnEnter
          onSubmit={handleReply}
        />
        <Button size="sm" onClick={handleReply} disabled={isReplying || !replyText.trim()} className="shrink-0">
          {isReplying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </div>
    </div>
  );
}

export default function DiaryFeed() {
  const { hasTask } = useAiTasks();

  const mergeUnique = (...lists: Array<string[] | undefined>) => {
    const set = new Set<string>();
    lists.forEach((list) => {
      (list || []).forEach((item) => {
        if (item) set.add(item);
      });
    });
    return Array.from(set);
  };
  
  const updateAndSavePosts = (updater: (prev: DiaryPost[]) => DiaryPost[]) => {
    const current = getStoredPosts();
    const next = updater(current);
    setPosts(next);
    saveStoredPosts(next);
  };

  useEffect(() => {
    const handleSync = () => {
      const saved = localStorage.getItem('diaryPosts');
      if (saved) setPosts(JSON.parse(saved));
    };
    window.addEventListener(POSTS_UPDATED_EVENT, handleSync);
    return () => window.removeEventListener(POSTS_UPDATED_EVENT, handleSync);
  }, []);

  const t = useTranslations('feed');
  const locale = useLocale();
  const router = useRouter();
  const [posts, setPosts] = useState<DiaryPost[]>([]);
  const [text, setText] = useState('');
  const [isPosting, setIsPosting] = useState(false);
  
  const [aiPreReplyingId, setAiPreReplyingId] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [userName, setUserName] = useState('');
  const [userIcon, setUserIcon] = useState('smile');
  const [pendingMentions, setPendingMentions] = useState<string[]>([]);
  const [currentMentionIndex, setCurrentMentionIndex] = useState(0);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [existingPeople, setExistingPeople] = useState<any[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);
  const [pendingPostId, setPendingPostId] = useState<string | null>(null);
  const [hasApiKey, setHasApiKey] = useState(true);

  useEffect(() => {
    const checkApiKeyStatus = async () => {
      try {
        const status = await getApiKeyStatusAction();
        setHasApiKey(status);
      } catch (error) {
        console.error('Failed to check API key status:', error);
      }
    };

    checkApiKeyStatus();
    window.addEventListener('focus', checkApiKeyStatus);
    return () => window.removeEventListener('focus', checkApiKeyStatus);
  }, []);

  const checkApiKeyError = (error: string | undefined) => {
    if (error?.includes(API_KEY_REQUIRED_MESSAGE) || error?.includes('API key') || error?.includes('Settings')) {
      setHasApiKey(false);
    }
  };

  const syncPersonMentionsWithPosts = (latestPosts: DiaryPost[]) => {
    try {
      const storedPeople = localStorage.getItem('personMentions');
      if (!storedPeople) return;

      const people = JSON.parse(storedPeople) as any[];
      const postById = new Map(latestPosts.map((p) => [p.id, p]));

      const updatedPeople = people.map((person) => {
        const aliases = person.aliases || [];
        const mentionNames = new Set([person.name, ...aliases]);

        const existingIds = new Set<string>((person.posts || []).map((p: DiaryPost) => p.id));
        const mentionMatchedIds = latestPosts
          .filter((post) => (post.mentions || []).some((m) => mentionNames.has(m)))
          .map((post) => post.id);

        mentionMatchedIds.forEach((id) => existingIds.add(id));

        const normalizedPosts = Array.from(existingIds)
          .map((id) => postById.get(id))
          .filter((p): p is DiaryPost => !!p)
          .sort((a, b) => {
            const aTs = a.timestamp || new Date(a.createdAt).getTime() || 0;
            const bTs = b.timestamp || new Date(b.createdAt).getTime() || 0;
            return bTs - aTs;
          });

        return {
          ...person,
          posts: normalizedPosts,
          updatedAt: new Date().toISOString(),
        };
      });

      localStorage.setItem('personMentions', JSON.stringify(updatedPeople));
      window.dispatchEvent(new Event('personMentionsUpdated'));
    } catch (error) {
      console.error('Failed to sync person mentions with posts:', error);
    }
  };

  // ユーザー名とアイコンを読み込む
  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    const savedIcon = localStorage.getItem('userIcon');
    if (savedName) setUserName(savedName);
    if (savedIcon) setUserIcon(savedIcon);
  }, []);

  // ユーザー名とアイコンの変更を監視
  useEffect(() => {
    const handleProfileChange = () => {
      const savedName = localStorage.getItem('userName');
      const savedIcon = localStorage.getItem('userIcon');
      if (savedName) setUserName(savedName);
      if (savedIcon) setUserIcon(savedIcon);
    };

    const handlePersonasUpdated = () => {
      // Personas have been updated, no need to reload posts
      // The getPersonaByName and getRandomPersona functions will use the updated personas
    };

    window.addEventListener('userNameChanged', handleProfileChange);
    window.addEventListener('userIconChanged', handleProfileChange);
    window.addEventListener('personasUpdated', handlePersonasUpdated);
    return () => {
      window.removeEventListener('userNameChanged', handleProfileChange);
      window.removeEventListener('userIconChanged', handleProfileChange);
      window.removeEventListener('personasUpdated', handlePersonasUpdated);
    };
  }, []);

  // 初期化処理
  useEffect(() => {
    const initializePosts = async () => {
      try {
        const saved = localStorage.getItem('diaryPosts');
        if (saved) {
          setPosts(JSON.parse(saved));
          setInitialized(true);
          return;
        }

        // 初回起動時はAI投稿を生成せず、空のタイムラインで開始する。
        setPosts([]);
        setInitialized(true);
      } catch (error) {
        console.error('Failed to initialize posts:', error);
        setInitialized(true);
      }
    };

    initializePosts();
  }, [locale, t]);

  // postsが変更されたときにLocalStorageに保存
  useEffect(() => {
    if (initialized && posts.length > 0) {
      try {
        localStorage.setItem('diaryPosts', JSON.stringify(posts));
        syncPersonMentionsWithPosts(posts);
        
        // 自分の投稿と返信のハッシュタグからNotesを生成
        const noteMap = new Map<string, DiaryPost[]>();
        posts.forEach(post => {
          // 自分の投稿のハッシュタグを追加
          if (!post.isAiPost && post.hashtags && post.hashtags.length > 0) {
            post.hashtags.forEach(tag => {
              if (!noteMap.has(tag)) {
                noteMap.set(tag, []);
              }
              if (!noteMap.get(tag)!.some(p => p.id === post.id)) {
                noteMap.get(tag)!.push(post);
              }
            });
          }
          
          // 自分の返信のハッシュタグを追加
          const extractHashtagsFromReplies = (replies: AIReply[]): string[] => {
            const tags: string[] = [];
            replies.forEach(reply => {
              if (reply.isUser) {
                const replyTags = parseHashtags(reply.content);
                tags.push(...replyTags);
              }
              if (reply.replies) {
                tags.push(...extractHashtagsFromReplies(reply.replies));
              }
            });
            return tags;
          };
          
          const replyHashtags = extractHashtagsFromReplies(post.aiReplies);
          replyHashtags.forEach(tag => {
            if (!noteMap.has(tag)) {
              noteMap.set(tag, []);
            }
            if (!noteMap.get(tag)!.some(p => p.id === post.id)) {
              noteMap.get(tag)!.push(post);
            }
          });
        });
        
        const notes = Array.from(noteMap.entries()).map(([hashtag, notePosts]) => ({
          id: `note-${hashtag}-${Date.now()}`,
          hashtag,
          posts: notePosts,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }));
        
        if (notes.length > 0) {
          localStorage.setItem('notes', JSON.stringify(notes));
        }
      } catch (error) {
        console.error('Failed to save posts to storage:', error);
      }
    }
  }, [posts, initialized]);

  useEffect(() => {
    console.log('Mention effect triggered:', { pendingMentions, currentMentionIndex, isConfirmDialogOpen });
    if (pendingMentions.length === 0) return;
    if (currentMentionIndex >= pendingMentions.length) {
      console.log('All mentions processed');
      setPendingMentions([]);
      setCurrentMentionIndex(0);
      return;
    }

    const currentName = pendingMentions[currentMentionIndex];
    console.log('Processing mention:', currentName);
    const people = getExistingPeople();
    console.log('Existing people:', people);
    const existing = findPersonByName(currentName, people);
    console.log('Found existing person:', existing);
    
    if (existing) {
      if (pendingPostId) {
        addPersonMention(currentName, pendingPostId, existing.id);
      }
      console.log('Person already exists, linked post and moving to next');
      setCurrentMentionIndex(prev => prev + 1);
    } else {
      console.log('New person, opening dialog');
      setExistingPeople(people);
      setSelectedPersonId(null);
      setIsConfirmDialogOpen(true);
    }
  }, [pendingMentions, currentMentionIndex]);

  const handleMentionConfirm = (mergeWithId: string | null) => {
    if (pendingPostId && pendingMentions.length > 0) {
      const currentName = pendingMentions[currentMentionIndex];
      addPersonMention(currentName, pendingPostId, mergeWithId || undefined);
    }
    setIsConfirmDialogOpen(false);
    setCurrentMentionIndex(prev => prev + 1);
  };

  const handlePost = async () => {
    if (!text.trim()) return;
    setIsPosting(true);

    const newPost: DiaryPost = {
      id: generateId(),
      content: text.trim(),
      createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      mentions: parseMentions(text),
      hashtags: parseHashtags(text),
      aiReplies: [],
      isAiPost: false,
    };

    updateAndSavePosts(prev => [newPost, ...prev]);
    const postTextCopy = text;
    setText('');
    setIsPosting(false);
    addAiTask(newPost.id, 'replying');

    // AI抽出タスクを非同期で開始
    analyzeDiaryTermsAction(postTextCopy, locale).then(analysis => {
      if (analysis?.error) checkApiKeyError(analysis.error);
      if (analysis && !analysis.error) {
        updateAndSavePosts(prev => prev.map(p => {
          if (p.id === newPost.id) {
            // 元々のタグと統合
            const newMentions = p.mentions;
            const newHashtags = p.hashtags;
            const mergedSuggestedMentions = mergeUnique(p.suggestedMentions, analysis.mentions).filter((m: string) => !newMentions.includes(m));
            const mergedSuggestedHashtags = mergeUnique(p.suggestedHashtags, analysis.hashtags).filter((h: string) => !newHashtags.includes(h));
            return {
              ...p,
              mentions: newMentions,
              hashtags: newHashtags,
              suggestedMentions: mergedSuggestedMentions,
              suggestedHashtags: mergedSuggestedHashtags
            };
          }
          return p;
        }));

        // AIが見つけた人物メンションがあれば、ペルソナ登録フローをトリガーする
        if (analysis.mentions && analysis.mentions.length > 0) {
          setPendingMentions(prev => {
            const added = analysis.mentions.filter((m: string) => !prev.includes(m) && !mentions.includes(m));
            return added.length > 0 ? [...prev, ...added] : prev;
          });
          if (!pendingPostId) {
             setPendingPostId(newPost.id);
          }
        }
      }
    }).catch(err => {
      console.error('Failed to analyze tags with AI:', err);
    });

    const mentions = extractPersonMentions(postTextCopy);
    console.log('Extracted mentions from post:', mentions);
    if (mentions.length > 0) {
      console.log('Setting pending mentions:', mentions);
      setPendingMentions(mentions);
      setCurrentMentionIndex(0);
      setPendingPostId(newPost.id);
      
      // Trigger automatic profile update for mentioned people (non-blocking)
      setTimeout(async () => {
        try {
          const stored = localStorage.getItem('personMentions');
          if (stored) {
            const people = JSON.parse(stored) as PersonMention[];
            const allPosts = localStorage.getItem('diaryPosts') ? JSON.parse(localStorage.getItem('diaryPosts')!) as DiaryPost[] : [];
            
            for (const mention of mentions) {
              const person = people.find(p => p.name === mention || (p.aliases && p.aliases.includes(mention)));
              if (person) {
                const relatedPosts = allPosts.filter(post =>
                  (post.mentions && post.mentions.some(m => m === person.name || (person.aliases && person.aliases.includes(m)))) ||
                  post.content.includes(person.name) ||
                  (person.aliases && person.aliases.some((alias: string) => post.content.includes(alias)))
                );
                
                if (relatedPosts.length > 0) {
                  // Dynamically import the action function
                  const { generatePersonSummaryAction } = await import('@/app/actions');
                  const result = await generatePersonSummaryAction(person, relatedPosts, locale);

                  if (result?.error) checkApiKeyError(result.error);
                  if (result && !result.error) {
                    const aiQuestionTopics = Array.isArray(result.aiQuestionTopics) ? result.aiQuestionTopics : [];
                    const conversationTopics = Array.isArray(result.conversationTopics) ? result.conversationTopics : [];
                    // Update person with new profile data
                    const updated = people.map(p =>
                      p.id === person.id ? {
                        ...p,
                        analysisSummary: result.summary,
                        analysisCharacteristics: result.characteristics,
                        analysisNextTopics: aiQuestionTopics,
                        analysisConversationTopics: conversationTopics,
                        analysisUpdatedAt: new Date().toISOString(),
                        analysisPostCount: relatedPosts.length,
                        analysisLatestPostAt: Math.max(...relatedPosts.map(post => post.timestamp || 0)),
                        analysisVersion: 6,
                        // Update auto-extracted profile
                        personalityProfile: {
                          traits: result.personalityTraits || [],
                          summary: p.personalityProfile?.summary,
                        },
                        interestsProfile: {
                          topics: result.interestsTopics || [],
                          description: p.interestsProfile?.description,
                        },
                        communicationStyle: {
                          style: result.communicationStyle || [],
                          preference: p.communicationStyle?.preference,
                        },
                      } : p
                    );
                    localStorage.setItem('personMentions', JSON.stringify(updated));
                    window.dispatchEvent(new Event('personMentionsUpdated'));

                    const latestSuggestion = conversationTopics[0];
                    if (latestSuggestion) {
                      addNotification({
                        type: 'conversation-suggestion',
                        personId: person.id,
                        personName: person.name,
                        suggestion: latestSuggestion,
                        message: `${person.name}さんへの最新の会話提案: ${latestSuggestion}`,
                      });
                    }
                  }
                }
              }
            }
          }
        } catch (err) {
          console.error('Failed to auto-update person profiles:', err);
        }
      }, 1000);
    }

    try {
      const stored = localStorage.getItem('aiPersonas');
      const customPersonas = stored ? JSON.parse(stored) : null;
      const result = await generateDiaryReplyAction(newPost.content, locale, undefined, undefined, customPersonas);
      console.log('Reply result:', result);
      
      if (result.reply && result.reply.trim()) {
        let replyContent = result.reply.trim();
        let newAiReplies: AIReply[] = [];
        
        try {
          const parsed = JSON.parse(replyContent);
          
          if (parsed.replies && Array.isArray(parsed.replies)) {
            newAiReplies = parsed.replies.map((r: any) => {
              const personaName = r.personaName || '';
              const personaInfo = personaName ? getPersonaByName(personaName, locale) : getRandomPersona(locale);
              if (personaName) savePersonaMemory(personaName, newPost.content, r.content);
              return { id: generateId(), content: r.content, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: personaInfo, isUser: false };
            });
          } else if (parsed.content) {
            const personaName = parsed.personaName || '';
            const personaInfo = personaName ? getPersonaByName(personaName, locale) : getRandomPersona(locale);
            if (personaName) savePersonaMemory(personaName, newPost.content, parsed.content);
            newAiReplies = [{ id: generateId(), content: parsed.content, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: personaInfo, isUser: false }];
          }
        } catch {
          // JSON解析失敗時は元のテキストを使用
        }
        
        if (newAiReplies.length === 0) {
          const personaInfo = getRandomPersona(locale);
          newAiReplies = [{ id: generateId(), content: replyContent, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: personaInfo, isUser: false }];
        }
        
        updateAndSavePosts(prev => {
          const basePosts = prev.some((p) => p.id === newPost.id) ? prev : [newPost, ...prev];
          return basePosts.map((p) => (p.id === newPost.id ? { ...p, aiReplies: newAiReplies } : p));
        });
        console.log('Post updated with replies:', newAiReplies);
      } else if (result.error) {
        console.error('API Error:', result.error);
        checkApiKeyError(result.error);
      }
    } catch (error) {
      console.error('Failed to generate reply:', error);
    } finally {
      removeAiTask(newPost.id, 'replying');
    }
  };

  const findAndUpdateReply = (replies: AIReply[], replyId: string, newReply: AIReply): AIReply[] => {
    return replies.map(reply => {
      if (reply.id === replyId) {
        return { ...reply, replies: [...(reply.replies ?? []), newReply] };
      }
      if (reply.replies) {
        return { ...reply, replies: findAndUpdateReply(reply.replies, replyId, newReply) };
      }
      return reply;
    });
  };

  const handleReply = async (replyId: string, replyText: string) => {
    let respondingPersona: any = null;
    let targetPostId: string | null = null;
    
    const findPersonaAndPost = (replies: AIReply[], postId: string): any => {
      for (const reply of replies) {
        if (reply.id === replyId) {
          targetPostId = postId;
          return reply.persona;
        }
        if (reply.replies) {
          const found = findPersonaAndPost(reply.replies, postId);
          if (found) return found;
        }
      }
      return null;
    };
    
    for (const post of posts) {
      respondingPersona = findPersonaAndPost(post.aiReplies, post.id);
      if (respondingPersona) break;
    }

    if (respondingPersona) {
      try {
        const stored = localStorage.getItem('aiPersonas');
        if (stored) {
          const activePersonas = JSON.parse(stored);
          const personaExists = activePersonas.some((p: any) => p.name === respondingPersona.name);
          if (!personaExists) {
            respondingPersona = getRandomPersona(locale);
          }
        }
      } catch (e) {
        console.error('Failed to check persona existence:', e);
      }
    }

    const userReply: AIReply = { id: generateId(), content: replyText, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), isUser: true };
    
    updateAndSavePosts(prev => prev.map(post => {
      if (post.id === targetPostId) {
        return {
          ...post,
          aiReplies: findAndUpdateReply(post.aiReplies, replyId, userReply),
        };
      }
      return post;
    }));

    addAiTask(replyId, 'replying');
    
    // AI抽出タスクを非同期で開始（返信文も対象）
    analyzeDiaryTermsAction(replyText, locale).then(analysis => {
      if (analysis?.error) checkApiKeyError(analysis.error);
      if (analysis && !analysis.error) {
        updateAndSavePosts(prev => prev.map(p => {
          if (p.id === targetPostId) {
            const newMentions = p.mentions || [];
            const newHashtags = p.hashtags || [];
            const mergedSuggestedMentions = mergeUnique(p.suggestedMentions, analysis.mentions).filter((m: string) => !newMentions.includes(m));
            const mergedSuggestedHashtags = mergeUnique(p.suggestedHashtags, analysis.hashtags).filter((h: string) => !newHashtags.includes(h));
            return {
              ...p,
              mentions: newMentions,
              hashtags: newHashtags,
              suggestedMentions: mergedSuggestedMentions,
              suggestedHashtags: mergedSuggestedHashtags
            };
          }
          return p;
        }));

        if (analysis.mentions && analysis.mentions.length > 0) {
          setPendingMentions(prev => {
            const mentionsInText = extractPersonMentions(replyText);
            const added = analysis.mentions.filter((m: string) => !prev.includes(m) && !mentionsInText.includes(m));
            return added.length > 0 ? [...prev, ...added] : prev;
          });
          if (!pendingPostId) {
             setPendingPostId(targetPostId);
          }
        }
      }
    }).catch(err => {
      console.error('Failed to analyze reply tags with AI:', err);
    });

    const mentions = extractPersonMentions(replyText);
    console.log('Extracted mentions from reply:', mentions);
    if (mentions.length > 0) {
      console.log('Setting pending mentions:', mentions);
      setPendingMentions(mentions);
      setCurrentMentionIndex(0);
      setPendingPostId(targetPostId);
    }
    
    try {
      const stored = localStorage.getItem('aiPersonas');
      const customPersonas = stored ? JSON.parse(stored) : null;
      const result = await generateDiaryReplyAction(replyText, locale, {
        originalPost: posts.find(p => p.id === targetPostId)?.content || '',
        previousReplies: [],
      }, respondingPersona?.name, customPersonas);
      console.log('Reply result:', result);
      
      if (result.reply && result.reply.trim()) {
        let replyContent = result.reply.trim();
        let personaName = '';
        try {
          const parsed = JSON.parse(replyContent);
          if (parsed.replies && Array.isArray(parsed.replies)) {
            // 複数の返信が返ってきた場合
            const replies = parsed.replies;
            if (replies.length > 0) {
              setTimeout(() => {
                setAiPreReplyingId(replyId);
              }, 1000);

              const schedule = [
                { time: 3000, count: 3 },
                { time: 180000, count: 2 },
                { time: 10800000, count: 1 },
              ];

              let replyIndex = 0;
              for (const { time, count } of schedule) {
                setTimeout(() => {
                  for (let i = 0; i < count && replyIndex < replies.length; i++) {
                    const reply = replies[replyIndex];
                    const replyPersonaName = reply.personaName || respondingPersona?.name;
                    const personaInfo = replyPersonaName ? getPersonaByName(replyPersonaName, locale) : respondingPersona;
                    const aiReply: AIReply = { id: generateId(), content: reply.content || reply, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: personaInfo };
                    if (replyPersonaName) {
                      savePersonaMemory(replyPersonaName, replyText, reply.content || reply);
                    }
                    updateAndSavePosts(prev => prev.map(post =>
                      post.id === targetPostId
                        ? {
                            ...post,
                            aiReplies: findAndUpdateReply(post.aiReplies, replyId, aiReply),
                          }
                        : post
                    ));
                    replyIndex++;
                  }
                  setAiPreReplyingId(null);
                  if (replyIndex >= replies.length) {
                    removeAiTask(replyId, 'replying');
                  }
                }, time);
              }
            } else {
              removeAiTask(replyId, 'replying');
            }
          } else if (parsed.content) {
            // 単一の返信が返ってきた場合
            replyContent = parsed.content;
            personaName = parsed.personaName || respondingPersona?.name || '';
            const personaInfo = personaName ? getPersonaByName(personaName, locale) : respondingPersona;
            const aiReply: AIReply = { id: generateId(), content: replyContent, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: personaInfo };
            if (personaName) {
              savePersonaMemory(personaName, replyText, replyContent);
            }
            updateAndSavePosts(prev => prev.map(post =>
              post.id === targetPostId
                ? {
                    ...post,
                    aiReplies: findAndUpdateReply(post.aiReplies, replyId, aiReply),
                  }
                : post
            ));
            removeAiTask(replyId, 'replying');
          } else {
            // JSON形式だが想定外の形式
            const aiReply: AIReply = { id: generateId(), content: replyContent, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: respondingPersona };
            updateAndSavePosts(prev => prev.map(post =>
              post.id === targetPostId
                ? {
                    ...post,
                    aiReplies: findAndUpdateReply(post.aiReplies, replyId, aiReply),
                  }
                : post
            ));
            removeAiTask(replyId, 'replying');
          }
        } catch {
          // JSON解析失敗時は元のテキストを使用
          const aiReply: AIReply = { id: generateId(), content: replyContent, createdAt: new Date().toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }), persona: respondingPersona };
          updateAndSavePosts(prev => prev.map(post =>
            post.id === targetPostId
              ? {
                  ...post,
                  aiReplies: findAndUpdateReply(post.aiReplies, replyId, aiReply),
                }
              : post
          ));
          removeAiTask(replyId, 'replying');
        }
      } else if (result.error) {
        console.error('API Error:', result.error);
        checkApiKeyError(result.error);
        removeAiTask(replyId, 'replying');
      }
    } catch (error) {
      console.error('Failed to generate reply:', error);
      removeAiTask(replyId, 'replying');
      setAiPreReplyingId(null);
    }
  };

  const handleRejectTag = (postId: string, type: 'mention' | 'hashtag', value: string) => {
    updateAndSavePosts(prev => prev.map(p => {
      if (p.id === postId) {
        if (type === 'mention') {
          return {
            ...p,
            mentions: (p.mentions || []).filter(m => m !== value),
            suggestedMentions: [...(p.suggestedMentions || []), value]
          };
        } else {
          return {
            ...p,
            hashtags: (p.hashtags || []).filter(h => h !== value),
            suggestedHashtags: [...(p.suggestedHashtags || []), value]
          };
        }
      }
      return p;
    }));
  };

  const handleApproveTag = (postId: string, type: 'mention' | 'hashtag', value: string) => {
    updateAndSavePosts(prev => prev.map(p => {
      if (p.id === postId) {
        if (type === 'mention') {
          return {
            ...p,
            mentions: [...(p.mentions || []), value],
            suggestedMentions: (p.suggestedMentions || []).filter(m => m !== value)
          };
        } else {
          return {
            ...p,
            hashtags: [...(p.hashtags || []), value],
            suggestedHashtags: (p.suggestedHashtags || []).filter(h => h !== value)
          };
        }
      }
      return p;
    }));
  };

  return (
    <div className="space-y-4">
      {!hasApiKey && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          <div className="flex items-center justify-between gap-3">
            <p>お知らせ: 設定 → AI設定 から API を登録してください。</p>
            <Button size="sm" variant="outline" onClick={() => router.push('/settings/ai')}>
              AI設定へ
            </Button>
          </div>
        </div>
      )}

      {/* 投稿フォーム */}
      <div className="flex gap-4 w-full">
        <div className="h-12 w-12 shrink-0 mt-2 rounded-full bg-primary flex items-center justify-center text-primary-foreground">
          {getIconComponent(userIcon)}
        </div>
        <div className="flex-1 w-full rounded-xl border bg-card p-6 space-y-4">
          <RichTextarea
            value={text}
            onChange={setText}
            placeholder={t('placeholder')}
            rows={4}
            className="w-full min-h-[96px] md:min-h-[192px]"
            submitOnEnter
            onSubmit={handlePost}
          />
          <div className="flex justify-end">
            <Button onClick={handlePost} disabled={isPosting || !text.trim()} className="gap-2">
              {isPosting
                ? <><Loader2 className="h-4 w-4 animate-spin" />{t('posting')}</>
                : <><Send className="h-4 w-4" />{t('post')}</>
              }
            </Button>
          </div>
        </div>
      </div>

      {/* フィード */}
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          onReply={handleReply}
          onDelete={(postId) => updateAndSavePosts(prev => prev.filter(p => p.id !== postId))}
          onEdit={(postId, content, tags) => updateAndSavePosts(prev => prev.map(p => {
            if (p.id === postId) {
              return tags ? { ...p, content, ...tags } : { ...p, content };
            }
            return p;
          }))}
          aiReplying={hasTask(post.id, 'replying')}
          aiPreReplying={aiPreReplyingId === post.id}
          userName={userName}
          userIcon={userIcon}
          onApproveTag={handleApproveTag}
          onRejectTag={handleRejectTag}
        />
      ))}

      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新しい人物を登録</DialogTitle>
            <DialogDescription>
              「@{pendingMentions[currentMentionIndex]}」を新しい人物として登録しますか？
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <p className="text-sm font-semibold mb-2">既存の人物と統合する場合は選択してください</p>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {existingPeople.map((person) => (
                  <button
                    key={person.id}
                    onClick={() => setSelectedPersonId(person.id)}
                    className={`w-full text-left p-2 rounded border ${
                      selectedPersonId === person.id
                        ? 'border-primary bg-primary/10'
                        : 'border-muted hover:border-primary/50'
                    }`}
                  >
                    <p className="font-medium">{person.name}</p>
                    {person.aliases.length > 0 && (
                      <p className="text-xs text-muted-foreground">
                        別名: {person.aliases.join(', ')}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => handleMentionConfirm(null)}>
                新規作成
              </Button>
              <Button onClick={() => handleMentionConfirm(selectedPersonId)} disabled={!selectedPersonId}>
                統合する
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
