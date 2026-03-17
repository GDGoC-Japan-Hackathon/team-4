'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowLeft, Edit2, Upload, Loader2 } from 'lucide-react';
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

interface PostWithReply {
  post: DiaryPost;
  reply?: AIReply;
}

export default function PersonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations('people');
  const locale = useLocale();
  const router = useRouter();
  const [person, setPerson] = useState<PersonMention | null>(null);
  const [items, setItems] = useState<PostWithReply[]>([]);
  const [editingPerson, setEditingPerson] = useState<PersonMention | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  const loadSummary = async () => {
    setIsLoadingSummary(true);
    try {
      const result = await generatePersonSummaryAction(person!, items.map(i => i.post));
      setSummary(result);
    } catch (error) {
      console.error('Failed to generate summary:', error);
      setSummary({ error: true });
    } finally {
      setIsLoadingSummary(false);
    }
  };

  useEffect(() => {
    if (person && items.length > 0) {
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

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              {person.photo && <AvatarImage src={person.photo} alt={person.name} />}
              <AvatarFallback className="bg-primary text-primary-foreground">
                {person.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-3xl font-bold">{person.name}</h1>
              <p className="text-muted-foreground">{items.length}件の投稿・返信</p>
            </div>
          </div>
        </div>
        <Button variant="outline" size="icon" onClick={handleEdit}>
          <Edit2 className="h-4 w-4" />
        </Button>
      </div>

      {person.aliases.length > 0 && (
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm font-semibold mb-2">別名</p>
          <div className="flex flex-wrap gap-2">
            {person.aliases.map((alias, i) => (
              <span key={i} className="bg-muted px-3 py-1 rounded-full text-sm">
                {alias}
              </span>
            ))}
          </div>
        </div>
      )}

      {isLoadingSummary ? (
        <div className="rounded-xl border bg-card p-6 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>会話内容を分析中...</span>
        </div>
      ) : summary && !summary.error ? (
        <div className="rounded-xl border bg-card p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-2">会話の概要</h2>
            <p className="text-sm text-foreground">{summary.summary}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-2">この人の特徴</h3>
            <p className="text-sm text-muted-foreground">{summary.characteristics}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-2">次に話すべきトピック</h3>
            <ul className="space-y-2">
              {summary.nextTopics && summary.nextTopics.map((topic: string, i: number) => (
                <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-primary font-semibold mt-0.5">•</span>
                  <span>{topic}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {items.length === 0 ? (
        <div className="rounded-xl border bg-card p-6 text-center text-muted-foreground">
          投稿がありません
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={`${item.post.id}-${item.reply?.id || 'post'}-${index}`}
              onClick={() => handleItemClick(item.post.id)}
              className="rounded-xl border bg-card p-4 cursor-pointer hover:bg-accent transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-semibold text-sm">
                      {item.reply ? item.reply.persona?.name || 'AI' : (item.post.isAiPost ? item.post.persona?.name : 'You')}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatTime(item.reply?.timestamp || item.post.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed break-words">
                    {item.reply ? item.reply.content : item.post.content}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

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
