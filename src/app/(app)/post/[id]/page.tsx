'use client';
import { useAiTasks } from '@/hooks/use-ai-tasks';
import { addAiTask, removeAiTask } from '@/lib/aiTasks';
import { saveStoredPosts, POSTS_UPDATED_EVENT } from '@/lib/postsStore';
import { addNotification } from '@/lib/notifications';


import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter, useSearchParams } from 'next/navigation';
import { use } from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ChevronDown, ChevronUp, Send, Loader2, Flower, MapPin, ChefHat, Heart, Film, Smile, Leaf, Activity, Star, Coffee, ArrowLeft, MoreVertical, Trash2, Edit2 } from 'lucide-react';
import { generateDiaryReplyAction } from '@/app/actions';
import RichTextarea from '@/components/rich-textarea';
import { AiReplyLoading } from '@/components/ai-reply-loading';
import { extractPersonMentions, getExistingPeople, findPersonByName, addPersonMention } from '@/lib/personMentions';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { DiaryPost, AIReply } from '@/lib/types';

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function getIconComponent(iconName?: string) {
  const iconMap: Record<string, React.ReactNode> = {
    flower: <Flower className="h-5 w-5" />,
    map: <MapPin className="h-5 w-5" />,
    chef: <ChefHat className="h-5 w-5" />,
    heart: <Heart className="h-5 w-5" />,
    film: <Film className="h-5 w-5" />,
    smile: <Smile className="h-5 w-5" />,
    leaf: <Leaf className="h-5 w-5" />,
    activity: <Activity className="h-5 w-5" />,
    star: <Star className="h-5 w-5" />,
    coffee: <Coffee className="h-5 w-5" />,
  };
  return iconMap[iconName || 'smile'] || <Smile className="h-5 w-5" />;
}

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

function renderHighlighted(text: string) {
  if (!text || typeof text !== 'string') return text;
  const parts = text.split(/([@#][\w\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7af]+)/g);
  return parts.map((part, i) => {
    if (part.startsWith('@')) return <span key={i} className="text-blue-500 font-medium">{part}</span>;
    if (part.startsWith('#')) return <span key={i} className="text-green-600 font-medium">{part}</span>;
    return <span key={i}>{part}</span>;
  });
}

function ReplyThread({ reply, onReply, aiReplying, aiPreReplying, t, highlightedReplyId }: any) {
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
    <div
      id={`reply-${reply.id}`}
      className={`space-y-3 rounded-md transition-colors ${highlightedReplyId === reply.id ? 'bg-amber-50' : ''}`}
    >
      <div className="flex gap-3">
        {reply.isUser ? (
          <Avatar className="h-8 w-8 shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">Me</AvatarFallback>
          </Avatar>
        ) : (
          <div className="h-8 w-8 shrink-0 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
            {getIconComponent(reply.persona?.icon)}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm">
              {reply.isUser ? 'You' : (reply.persona?.name || t('aiName'))}
            </span>
            <span className="text-xs text-muted-foreground">{formatTime(reply.timestamp)}</span>
          </div>
          <p className="mt-1 text-sm leading-relaxed">{renderHighlighted(reply.content)}</p>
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
      {hasReplies && (
        <>
          <button onClick={() => setShowReplies(v => !v)} className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
            {showReplies ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            {showReplies ? t('hideReplies') : t('showReplies')} ({reply.replies!.length})
          </button>
          {showReplies && (
            <div className="space-y-3">
              {reply.replies!.map((nestedReply: AIReply) => (
                <div key={nestedReply.id} className="animate-float-up">
                  <ReplyThread reply={nestedReply} onReply={onReply} aiReplying={aiReplying} aiPreReplying={aiPreReplying} t={t} highlightedReplyId={highlightedReplyId} />
                </div>
              ))}
            </div>
          )}
        </>
      )}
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

export default function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useTranslations('feed');
  const locale = useLocale();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [post, setPost] = useState<DiaryPost | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [highlightedReplyId, setHighlightedReplyId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [editMentions, setEditMentions] = useState<string[]>([]);
  const [editHashtags, setEditHashtags] = useState<string[]>([]);
  const [editSugMentions, setEditSugMentions] = useState<string[]>([]);
  const [editSugHashtags, setEditSugHashtags] = useState<string[]>([]);
  
  
  const [pendingMentions, setPendingMentions] = useState<string[]>([]);
  const [currentMentionIndex, setCurrentMentionIndex] = useState(0);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [existingPeople, setExistingPeople] = useState<any[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('diaryPosts');
    if (saved) {
      const posts = JSON.parse(saved);
      const found = posts.find((p: DiaryPost) => p.id === id);
      setPost(found || null);
    }
  }, [id]);

  useEffect(() => {
    if (!post) return;
    setEditText(post.content);
    setEditMentions(post.mentions || []);
    setEditHashtags(post.hashtags || []);
    setEditSugMentions((post.suggestedMentions || []).filter(m => !(post.mentions || []).includes(m)));
    setEditSugHashtags((post.suggestedHashtags || []).filter(h => !(post.hashtags || []).includes(h)));
  }, [post?.id]);

  useEffect(() => {
    const replyId = searchParams.get('replyId');
    if (!replyId || !post) return;

    setHighlightedReplyId(replyId);
    const raf = window.requestAnimationFrame(() => {
      const target = document.getElementById(`reply-${replyId}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
    const timer = window.setTimeout(() => {
      setHighlightedReplyId(null);
    }, 3500);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [searchParams, post]);

  useEffect(() => {
    console.log('Mention effect triggered:', { pendingMentions, currentMentionIndex });
    if (pendingMentions.length === 0) return;
    if (currentMentionIndex >= pendingMentions.length) {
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
      if (post) {
        addPersonMention(currentName, post.id, existing.id);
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

  const updatePostState = (updater: (prev: DiaryPost) => DiaryPost) => {
    setPost(prev => {
      if (!prev) return prev;
      const newPost = updater(prev);
      const saved = localStorage.getItem('diaryPosts');
      if (saved) {
        const posts: DiaryPost[] = JSON.parse(saved);
        const updatedPosts = posts.map((p: DiaryPost) => p.id === newPost.id ? newPost : p);
        localStorage.setItem('diaryPosts', JSON.stringify(updatedPosts));
      }
      return newPost;
    });
  };

  const handlePersonNav = (name: string) => {
    const stored = localStorage.getItem('personMentions');
    if (stored) {
      const people = JSON.parse(stored);
      const found = people.find((p: any) => p.name === name || (p.aliases && p.aliases.includes(name)));
      if (found) {
        router.push('/people/' + found.id);
      }
    }
  };

  const handleApproveTag = (type: 'mention' | 'hashtag', value: string) => {
    if (!post) return;
    updatePostState(prev => {
      if (type === 'mention') {
        return {
          ...prev,
          mentions: [...(prev.mentions || []), value],
          suggestedMentions: (prev.suggestedMentions || []).filter(m => m !== value)
        };
      } else {
        return {
          ...prev,
          hashtags: [...(prev.hashtags || []), value],
          suggestedHashtags: (prev.suggestedHashtags || []).filter(h => h !== value)
        };
      }
    });
    if (type === 'mention') {
      setPendingMentions([value]);
      setCurrentMentionIndex(0);
    }
  };

  const handleRejectTag = (type: 'mention' | 'hashtag', value: string) => {
    if (!post) return;
    updatePostState(prev => {
      if (type === 'mention') {
        return {
          ...prev,
          mentions: (prev.mentions || []).filter(m => m !== value),
          suggestedMentions: [...(prev.suggestedMentions || []), value]
        };
      } else {
        return {
          ...prev,
          hashtags: (prev.hashtags || []).filter(h => h !== value),
          suggestedHashtags: [...(prev.suggestedHashtags || []), value]
        };
      }
    });
  };

  const handleEditSave = () => {
    if (!post || !editText.trim()) return;
    updatePostState(prev => ({
      ...prev,
      content: editText.trim(),
      mentions: editMentions,
      hashtags: editHashtags,
      suggestedMentions: editSugMentions,
      suggestedHashtags: editSugHashtags,
    }));
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    if (!post) return;
    setEditText(post.content);
    setEditMentions(post.mentions || []);
    setEditHashtags(post.hashtags || []);
    setEditSugMentions((post.suggestedMentions || []).filter(m => !(post.mentions || []).includes(m)));
    setEditSugHashtags((post.suggestedHashtags || []).filter(h => !(post.hashtags || []).includes(h)));
    setIsEditing(false);
  };

  const handleDeletePost = () => {
    if (!post) return;
    const saved = localStorage.getItem('diaryPosts');
    if (saved) {
      const posts: DiaryPost[] = JSON.parse(saved);
      const next = posts.filter((p) => p.id !== post.id);
      saveStoredPosts(next);
    }
    window.dispatchEvent(new Event(POSTS_UPDATED_EVENT));
    router.push('/dashboard');
  };

  
  
  const handleMentionConfirm = (mergeWithId: string | null) => {
    if (post && pendingMentions.length > 0) {
      const currentName = pendingMentions[currentMentionIndex];
      addPersonMention(currentName, post.id, mergeWithId || undefined);
    }
    setIsConfirmDialogOpen(false);
    setCurrentMentionIndex(prev => prev + 1);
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

  const findPersonaByReplyId = (replies: AIReply[], replyId: string): any => {
    for (const reply of replies) {
      if (reply.id === replyId) return reply.persona;
      if (reply.replies) {
        const found = findPersonaByReplyId(reply.replies, replyId);
        if (found) return found;
      }
    }
    return null;
  };

  const handleReply = async (replyId: string, replyText: string) => {
    if (!replyText.trim() || !post) return;
    setIsReplying(true);
    const userReply: AIReply = { id: generateId(), content: replyText.trim(), createdAt: t('justNow'), timestamp: Date.now(), isUser: true };
    setPost(prev => prev ? { ...prev, aiReplies: findAndUpdateReply(prev.aiReplies, replyId, userReply) } : null);
    addAiTask(replyId, 'replying');

    const mentions = extractPersonMentions(replyText);
    if (mentions.length > 0) {
      setPendingMentions(mentions);
      setCurrentMentionIndex(0);
    }

    try {
      const respondingPersona = findPersonaByReplyId(post.aiReplies, replyId);
      const stored = localStorage.getItem('aiPersonas');
      const customPersonas = stored ? JSON.parse(stored) : null;
      const mentionRegex = /【([^】]+)】/g;
      const mentionedNames = new Set<string>();
      let match;
      while ((match = mentionRegex.exec(replyText)) !== null) {
        mentionedNames.add(match[1]);
      }
      const respondingPersonas: string[] = [];
      mentionedNames.forEach(name => {
        const personas = customPersonas || [];
        if (personas.some((p: any) => p.name === name)) {
          respondingPersonas.push(name);
        }
      });
      if (respondingPersona?.name && !respondingPersonas.includes(respondingPersona.name)) {
        respondingPersonas.push(respondingPersona.name);
      }
      if (customPersonas && customPersonas.length > 0) {
        customPersonas.forEach((persona: any) => {
          if (!respondingPersonas.includes(persona.name) && replyText.includes(persona.name) && Math.random() < 0.8) {
            respondingPersonas.push(persona.name);
          }
        });
      }
      if (respondingPersonas.length > 0 && Math.random() < 0.2 && customPersonas && customPersonas.length > 0) {
        const availablePersonas = customPersonas.filter((p: any) => !respondingPersonas.includes(p.name));
        if (availablePersonas.length > 0) {
          const randomPersona = availablePersonas[Math.floor(Math.random() * availablePersonas.length)];
          respondingPersonas.push(randomPersona.name);
        }
      }
      for (let i = 0; i < respondingPersonas.length; i++) {
        const personaName = respondingPersonas[i];
        const delay = i * 2000;
        setTimeout(async () => {
          const result = await generateDiaryReplyAction(replyText.trim(), locale, undefined, personaName, customPersonas);
          if (result.reply && result.reply.trim()) {
            let replyContent = result.reply.trim();
            let personaNameFromResponse = '';
            try {
              const parsed = JSON.parse(replyContent);
              if (parsed.content) {
                replyContent = parsed.content;
                personaNameFromResponse = parsed.personaName || personaName;
              }
            } catch {
              personaNameFromResponse = personaName;
            }
            const personaInfo = (() => {
              try {
                const personas = customPersonas || [];
                return personas.find((p: any) => p.name === personaNameFromResponse);
              } catch {
                return respondingPersona;
              }
            })();
            const aiReply: AIReply = { id: generateId(), content: replyContent, createdAt: t('justNow'), timestamp: Date.now(), persona: personaInfo };
            setPost(prev => prev ? { ...prev, aiReplies: findAndUpdateReply(prev.aiReplies, replyId, aiReply) } : null);
            addNotification({
              type: 'ai-reply',
              postId: post.id,
              replyId: aiReply.id,
              personaName: aiReply.persona?.name,
              message: aiReply.content,
            });
            if (i === respondingPersonas.length - 1) {
              removeAiTask(replyId, 'replying');
            }
          }
        }, delay);
      }
    } catch (error) {
      console.error('Failed to generate reply:', error);
      removeAiTask(replyId, 'replying');
    } finally {
      setIsReplying(false);
    }
  };

  const handleTopLevelReply = async () => {
    if (!replyText.trim() || !post) return;
    setIsReplying(true);
    const userReply: AIReply = { id: generateId(), content: replyText, createdAt: t('justNow'), timestamp: Date.now(), isUser: true };
    setPost(prev => prev ? { ...prev, aiReplies: [...prev.aiReplies, userReply] } : null);
    const replyTextCopy = replyText;
    setReplyText('');
    if(post) addAiTask(post.id, 'replying');

    const mentions = extractPersonMentions(replyTextCopy);
    console.log('Extracted mentions:', mentions);
    if (mentions.length > 0) {
      console.log('Setting pending mentions:', mentions);
      setPendingMentions(mentions);
      setCurrentMentionIndex(0);
    } else {
      console.log('No mentions found');
    }

    try {
      const stored = localStorage.getItem('aiPersonas');
      const customPersonas = stored ? JSON.parse(stored) : null;
      const mentionedByName: string[] = [];
      if (customPersonas && customPersonas.length > 0) {
        customPersonas.forEach((persona: any) => {
          if (replyTextCopy.includes(persona.name) && Math.random() < 0.8) {
            mentionedByName.push(persona.name);
          }
        });
      }
      const result = await generateDiaryReplyAction(replyTextCopy, locale, undefined, undefined, customPersonas);
      if (result.reply && result.reply.trim()) {
        let replyContent = result.reply.trim();
        let replies: any[] = [];
        try {
          const parsed = JSON.parse(replyContent);
          if (parsed.replies && Array.isArray(parsed.replies)) {
            replies = parsed.replies;
          } else if (parsed.content) {
            replies = [parsed];
          }
        } catch {
          replies = [{ content: replyContent, personaName: '', personaIcon: '' }];
        }
        if (mentionedByName && mentionedByName.length > 0) {
          mentionedByName.forEach(personaName => {
            if (!replies.some(r => r.personaName === personaName)) {
              const persona = customPersonas?.find((p: any) => p.name === personaName);
              if (persona) {
                replies.push({ content: '', personaName, personaIcon: persona.icon });
              }
            }
          });
        }
        if (replies.length === 0) {
          if (post) removeAiTask(post.id, 'replying');
          setIsReplying(false);
          return;
        }
        setTimeout(() => {
          if(post) addAiTask(post.id, 'preReplying');
        }, 1000);
        const schedule = [
          { time: 3000, count: Math.min(Math.max(3, mentionedByName?.length || 0), replies.length) },
          { time: 180000, count: Math.min(2, Math.max(0, replies.length - (mentionedByName?.length || 0) - 3)) },
          { time: 10800000, count: Math.max(0, replies.length - (mentionedByName?.length || 0) - 5) },
        ];
        let replyIndex = 0;
        for (const { time, count } of schedule) {
          if (replyIndex >= replies.length) break;
          setTimeout(() => {
            for (let i = 0; i < count && replyIndex < replies.length; i++) {
              const reply = replies[replyIndex];
              const personaInfo = reply.personaName ? (() => {
                try {
                  const personas = customPersonas || (locale === 'en' ? [] : []);
                  return personas.find((p: any) => p.name === reply.personaName);
                } catch {
                  return undefined;
                }
              })() : undefined;
              if (reply.content) {
                const aiReply: AIReply = { id: generateId(), content: reply.content, createdAt: t('justNow'), timestamp: Date.now(), persona: personaInfo };
                setPost(prev => prev ? { ...prev, aiReplies: [...prev.aiReplies, aiReply] } : null);
                addNotification({
                  type: 'ai-reply',
                  postId: post.id,
                  replyId: aiReply.id,
                  personaName: aiReply.persona?.name,
                  message: aiReply.content,
                });
              }
              replyIndex++;
            }
            if (post) removeAiTask(post.id, 'preReplying');
            if (replyIndex >= replies.length) {
              if (post) removeAiTask(post.id, 'replying');
            }
          }, time);
        }
      } else if (result.error) {
        console.error('API Error:', result.error);
        if (post) removeAiTask(post.id, 'replying');
      }
    } catch (error) {
      console.error('Failed to generate replies:', error);
      if (post) removeAiTask(post.id, 'replying');
      if (post) removeAiTask(post.id, 'preReplying');
    } finally {
      setIsReplying(false);
    }
  };

  if (!post) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">投稿が見つかりません</p>
      </div>
    );
  }

  const currentMention = pendingMentions[currentMentionIndex];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-bold sm:text-2xl">投稿</h1>
      </div>

      <div className="space-y-4 rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex gap-4">
          {post.isAiPost ? (
            <div className="h-12 w-12 shrink-0 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
              {getIconComponent(post.persona?.icon)}
            </div>
          ) : (
            <Avatar className="h-12 w-12 shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">Me</AvatarFallback>
            </Avatar>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-semibold">
                  {post.isAiPost ? (post.persona?.name || t('aiName')) : 'You'}
                </span>
                <span className="text-sm text-muted-foreground">{formatTime(post.timestamp)}</span>
              </div>
              {!post.isAiPost && !isEditing && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => setIsEditing(true)}>
                      <Edit2 className="mr-2 h-4 w-4" />
                      編集
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDeletePost} className="text-destructive">
                      <Trash2 className="mr-2 h-4 w-4" />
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
                      <button key={'em-' + m} onClick={() => { setEditMentions(p => p.filter(x => x !== m)); setEditSugMentions(p => [...p, m]); }} className="text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded px-2 py-1">
                        @{m} ×
                      </button>
                    ))}
                    {editHashtags.map(h => (
                      <button key={'eh-' + h} onClick={() => { setEditHashtags(p => p.filter(x => x !== h)); setEditSugHashtags(p => [...p, h]); }} className="text-sm bg-green-50 text-green-700 border border-green-200 rounded px-2 py-1">
                        #{h} ×
                      </button>
                    ))}
                    {editSugMentions.map(m => (
                      <button key={'esm-' + m} onClick={() => { setEditSugMentions(p => p.filter(x => x !== m)); setEditMentions(p => [...p, m]); }} className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 opacity-60 hover:opacity-100">
                        @{m} +
                      </button>
                    ))}
                    {editSugHashtags.map(h => (
                      <button key={'esh-' + h} onClick={() => { setEditSugHashtags(p => p.filter(x => x !== h)); setEditHashtags(p => [...p, h]); }} className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 opacity-60 hover:opacity-100">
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
                <p className="mt-2 text-base leading-relaxed whitespace-pre-wrap">{renderHighlighted(post.content)}</p>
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
                        onClick={(e) => { e.stopPropagation(); handleApproveTag('mention', mention); }}
                        className="text-sm bg-gray-100 text-gray-600 border border-gray-300 rounded px-2 py-1 cursor-pointer hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-colors"
                        title="クリックで採用"
                      >
                        @{mention}
                      </button>
                    ))}
                    {post.suggestedHashtags?.filter(h => !(post.hashtags || []).includes(h)).map(tag => (
                      <button 
                        key={`sug-h-${tag}`}
                        onClick={(e) => { e.stopPropagation(); handleApproveTag('hashtag', tag); }}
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
      </div>

      <div className="space-y-4 rounded-xl border bg-card p-4 sm:p-6">
        <div className="flex gap-4">
          <Avatar className="h-10 w-10 shrink-0">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs">Me</AvatarFallback>
          </Avatar>
          <div className="flex-1 w-full space-y-3">
            <RichTextarea
              value={replyText}
              onChange={setReplyText}
              placeholder={t('replyPlaceholder')}
              rows={4}
              className="w-full"
              submitOnEnter
              onSubmit={handleTopLevelReply}
            />
            <div className="flex justify-end">
              <Button onClick={handleTopLevelReply} disabled={isReplying || !replyText.trim()} className="gap-2">
                {isReplying ? (
                  <><Loader2 className="h-4 w-4 animate-spin" />{t('posting')}</>
                ) : (
                  <><Send className="h-4 w-4" />{t('reply')}</>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {post.aiReplies.length > 0 && (
        <div className="space-y-6 rounded-xl border bg-card p-4 sm:p-6">
          {post.aiReplies.map(reply => (
            <div key={reply.id} className="animate-float-up">
              <ReplyThread reply={reply} onReply={handleReply} aiReplying={false} aiPreReplying={false} t={t} highlightedReplyId={highlightedReplyId} />
            </div>
          ))}
        </div>
      )}

      <Dialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新しい人物を登録</DialogTitle>
            <DialogDescription>
              「@{currentMention}」を新しい人物として登録しますか？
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
