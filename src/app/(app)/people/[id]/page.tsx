'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { generatePersonSummaryAction } from '@/app/actions';
import type { PersonMention, DiaryPost, AIReply } from '@/lib/types';
import { PersonHeaderCard } from '@/components/person-header-card';
import { PersonInsightSummaryCard } from '@/components/person-insight-summary-card';
import { PersonInsightTraitsCard } from '@/components/person-insight-traits-card';
import { PersonNextTopicsCard } from '@/components/person-next-topics-card';
import { PersonReflectionLinkCard } from '@/components/person-reflection-link-card';
import { PersonPostTimeline } from '@/components/person-post-timeline';

function formatTime(timestamp?: number): string {
  if (!timestamp) return 'たった今';
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(days / 30);
  const years = Math.floor(days / 365);

  if (seconds < 60) return 'たった今';
  if (minutes < 60) return `${minutes}分前`;
  if (hours < 24) return `${hours}時間前`;
  if (days < 7) return `${days}日前`;
  if (months < 1) return `${weeks}週間前`;
  if (years < 1) return `${months}ヶ月前`;
  return `${years}年前`;
}

function formatDateTime(iso?: string): string {
  if (!iso) return '未分析';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '未分析';
  return new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

interface PostWithReply {
  post: DiaryPost;
  reply?: AIReply;
}

interface ReflectionData {
  toneLabel: string;
  insight: string;
}

const CURRENT_ANALYSIS_VERSION = 6;

function deriveReflectionData(posts: DiaryPost[]): ReflectionData | null {
  if (posts.length === 0) return null;

  const recentPosts = [...posts]
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .slice(0, 5)
    .map((post) => post.content)
    .join('\n');

  const positiveWords = ['楽しい', '嬉しい', '安心', 'ありがとう', '笑', '最高', '助かった'];
  const negativeWords = ['疲れ', '不安', 'しんど', 'つらい', '落ち込', '悩み', '心配'];

  let score = 0;
  for (const word of positiveWords) {
    if (recentPosts.includes(word)) score += 1;
  }
  for (const word of negativeWords) {
    if (recentPosts.includes(word)) score -= 1;
  }

  if (score >= 2) {
    return {
      toneLabel: '前向き',
      insight: 'この友人に関する最近の記録は、前向きな感情表現が多めです。次回は近況を聞きつつ、最近うまくいったことを深掘りすると会話が広がります。',
    };
  }

  if (score <= -2) {
    return {
      toneLabel: '慎重',
      insight: 'この友人に関する最近の記録には、負荷や気がかりがにじむ表現が見られます。次回は相手の様子を確認する一言から入ると自然です。',
    };
  }

  return {
    toneLabel: 'フラット',
    insight: 'この友人に関する最近の記録は、感情の波が比較的安定しています。次の会話では最近の出来事を1つ具体的に聞くと、関係を深めやすくなります。',
  };
}

export default function PersonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [person, setPerson] = useState<PersonMention | null>(null);
  const [items, setItems] = useState<PostWithReply[]>([]);
  const [editingPerson, setEditingPerson] = useState<PersonMention | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [summaryError, setSummaryError] = useState(false);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  const getPostTimestamp = (post: DiaryPost): number => {
    if (post.timestamp) return post.timestamp;
    const parsed = new Date(post.createdAt).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const loadSummary = async () => {
    setIsLoadingSummary(true);
    setSummaryError(false);
    try {
      const result = await generatePersonSummaryAction(person!, items.map(i => i.post));
      if (result?.error) {
        setSummaryError(true);
      } else {
        setSummary(result);
      }

      if (result && !result.error && typeof result.summary === 'string' && result.summary.trim()) {
        const latestPostAt = items.length > 0 ? Math.max(...items.map((i) => getPostTimestamp(i.post))) : 0;
        const stored = localStorage.getItem('personMentions');
        if (stored) {
          const people = JSON.parse(stored) as PersonMention[];
          const aiQuestionTopics = Array.isArray(result.aiQuestionTopics) ? result.aiQuestionTopics : [];
          const conversationTopics = Array.isArray(result.conversationTopics) ? result.conversationTopics : [];
          const updated = people.map((p) =>
            p.id === person!.id
              ? {
                  ...p,
                  analysisSummary: result.summary,
                  analysisCharacteristics: result.characteristics,
                  analysisNextTopics: aiQuestionTopics,
                  analysisConversationTopics: conversationTopics,
                  analysisUpdatedAt: new Date().toISOString(),
                  analysisPostCount: items.length,
                  analysisLatestPostAt: latestPostAt,
                  analysisVersion: CURRENT_ANALYSIS_VERSION,
                }
              : p
          );
          localStorage.setItem('personMentions', JSON.stringify(updated));

          const current = updated.find((p) => p.id === person!.id);
          if (current) {
            setPerson(current);
          }
          window.dispatchEvent(new Event('personMentionsUpdated'));
        }
      }
    } catch (error) {
      console.error('Failed to generate summary:', error);
      setSummaryError(true);
    } finally {
      setIsLoadingSummary(false);
    }
  };

  useEffect(() => {
    if (!person) return;

    if (person.analysisSummary) {
      setSummary({
        summary: person.analysisSummary,
        characteristics: person.analysisCharacteristics || '',
        conversationTopics: person.analysisConversationTopics || [],
      });
    }

    if (items.length === 0) return;

    const latestPostAt = Math.max(...items.map((i) => getPostTimestamp(i.post)));
    const analyzedLatestPostAt = person.analysisLatestPostAt || 0;
    const analyzedPostCount = person.analysisPostCount || 0;
    const analyzedVersion = person.analysisVersion || 1;
    const hasCachedAnalysis = !!person.analysisSummary;
    const hasNewPosts = items.length > analyzedPostCount || latestPostAt > analyzedLatestPostAt;
    const shouldRefreshByVersion = analyzedVersion < CURRENT_ANALYSIS_VERSION;

    if (!hasCachedAnalysis || hasNewPosts || shouldRefreshByVersion) {
      loadSummary();
    }
  }, [person, items]);

  useEffect(() => {
    try {
      const postsStored = localStorage.getItem('diaryPosts');
      const allPosts: DiaryPost[] = postsStored ? JSON.parse(postsStored) : [];

      const stored = localStorage.getItem('personMentions');
      if (stored) {
        const people = JSON.parse(stored) as PersonMention[];
        const found = people.find(p => p.id === id);
        if (found) {
          const validPosts = allPosts.filter(post => 
             post.mentions && post.mentions.some(m => m === found.name || (found.aliases && found.aliases.includes(m)))
          );
          setPerson({ ...found, posts: validPosts });
          setItems(validPosts.map(post => ({ post })));
        }
      }
    } catch (error) {
      console.error('Failed to load person details:', error);
    }
  }, [id]);

  const handleEdit = () => {
    if (person) {
      setEditingPerson({ ...person });
      setPhotoPreview(person.photo || null);
      setIsDialogOpen(true);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setPhotoPreview(base64);
        if (editingPerson) {
          setEditingPerson({ ...editingPerson, photo: base64 });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (!editingPerson) return;
    try {
      const stored = localStorage.getItem('personMentions');
      if (stored) {
        const people = JSON.parse(stored) as PersonMention[];
        const updated = people.map(p => p.id === editingPerson.id ? editingPerson : p);
        localStorage.setItem('personMentions', JSON.stringify(updated));
        setPerson(editingPerson);
      }
    } catch (error) {
      console.error('Failed to save person:', error);
    }
    setEditingPerson(null);
    setIsDialogOpen(false);
  };

  const handleItemClick = (postId: string) => {
    router.push(`/post/${postId}`);
  };

  if (!person) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">人物が見つかりません</p>
      </div>
    );
  }

  const latestPostAt = items.length > 0 ? Math.max(...items.map((i) => getPostTimestamp(i.post))) : 0;
  const analyzedLatestPostAt = person.analysisLatestPostAt || 0;
  const analyzedPostCount = person.analysisPostCount || 0;
  const hasNewPosts = items.length > analyzedPostCount || latestPostAt > analyzedLatestPostAt;
  const analysisStatusLabel = isLoadingSummary ? '分析中' : hasNewPosts ? '更新あり' : '最新';
  const reflection = deriveReflectionData(items.map((item) => item.post));
  const timelineItems = [...items].sort((a, b) => getPostTimestamp(b.post) - getPostTimestamp(a.post));
  const hasSummary = summary && typeof summary.summary === 'string' && summary.summary.trim();

  return (
    <div>
      <div className="mx-auto max-w-6xl space-y-5">
        <PersonHeaderCard
          name={person.name}
          photo={person.photo}
          postCount={items.length}
          analysisStatusLabel={analysisStatusLabel}
          analysisUpdatedAtLabel={formatDateTime(person.analysisUpdatedAt)}
          onBack={() => router.back()}
          onEdit={handleEdit}
        />

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="space-y-4">
            {person.aliases.length > 0 && (
              <div className="rounded-xl border bg-card p-4">
                <p className="mb-2 text-sm font-semibold">別名</p>
                <div className="flex flex-wrap gap-2">
                  {person.aliases.map((alias, i) => (
                    <span key={i} className="rounded-full bg-muted px-3 py-1 text-sm">
                      {alias}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {hasSummary ? (
              <>
                <PersonInsightSummaryCard summary={summary.summary} isRefreshing={isLoadingSummary} />
                <PersonNextTopicsCard topics={Array.isArray(summary.conversationTopics) ? summary.conversationTopics : []} />
                <PersonInsightTraitsCard characteristics={summary.characteristics || ''} />
              </>
            ) : isLoadingSummary ? (
              <div className="rounded-xl border bg-card p-6 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>会話内容を分析中...</span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border bg-card p-6 text-sm text-muted-foreground">
                投稿を追加すると、この友人に関する分析が表示されます。
              </div>
            )}

            {summaryError && (
              <div className="rounded-xl border border-destructive/40 bg-card p-4 text-sm text-muted-foreground">
                分析の更新に失敗しました。過去の表示結果がある場合はそのまま利用できます。
              </div>
            )}

            {reflection && <PersonReflectionLinkCard toneLabel={reflection.toneLabel} insight={reflection.insight} />}
          </div>

          <PersonPostTimeline items={timelineItems} onItemClick={handleItemClick} formatTime={formatTime} />
        </div>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>人物情報を編集</DialogTitle>
            <DialogDescription>
              名前、別名、写真を編集できます
            </DialogDescription>
          </DialogHeader>
          {editingPerson && (
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-4">
                <Avatar className="h-24 w-24">
                  {photoPreview && <AvatarImage src={photoPreview} alt={editingPerson.name} />}
                  <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                    {editingPerson.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <Label htmlFor="photo" className="cursor-pointer">
                  <div className="flex items-center gap-2 px-4 py-2 border rounded-lg hover:bg-accent transition-colors">
                    <Upload className="h-4 w-4" />
                    <span>写真をアップロード</span>
                  </div>
                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </Label>
              </div>
              <div>
                <Label htmlFor="name">名前</Label>
                <Input
                  id="name"
                  value={editingPerson.name}
                  onChange={(e) =>
                    setEditingPerson({ ...editingPerson, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="aliases">別名（カンマ区切り）</Label>
                <Input
                  id="aliases"
                  value={editingPerson.aliases.join(', ')}
                  onChange={(e) =>
                    setEditingPerson({
                      ...editingPerson,
                      aliases: e.target.value.split(',').map(a => a.trim()).filter(a => a),
                    })
                  }
                  placeholder="@田中さん, @太郎さん"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingPerson(null);
                    setIsDialogOpen(false);
                  }}
                >
                  キャンセル
                </Button>
                <Button onClick={handleSave}>
                  保存
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
