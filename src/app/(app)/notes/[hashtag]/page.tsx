'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { use } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { generateHashtagSummaryAction } from '@/app/actions-hashtag';
import type { DiaryPost, AIReply } from '@/lib/types';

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

export default function NoteDetailPage({ params }: { params: Promise<{ hashtag: string }> }) {
  const { hashtag } = use(params);
  const t = useTranslations('notes');
  const locale = useLocale();
  const router = useRouter();
  const [items, setItems] = useState<PostWithReply[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);

  const loadSummary = async (posts: DiaryPost[]) => {
    setIsLoadingSummary(true);
    try {
      const result = await generateHashtagSummaryAction(decodeURIComponent(hashtag), posts, locale);
      setSummary(result);
    } catch (error) {
      console.error('Failed to generate summary:', error);
      setSummary({ error: true });
    } finally {
      setIsLoadingSummary(false);
    }
  };

  useEffect(() => {
    try {
      const stored = localStorage.getItem('diaryPosts');
      if (stored) {
        const posts = JSON.parse(stored) as DiaryPost[];
        const decodedHashtag = decodeURIComponent(hashtag);
        
        const matchingItems: PostWithReply[] = [];
        const matchingPosts: DiaryPost[] = [];
        
        posts.forEach(post => {
          if (post.hashtags.includes(decodedHashtag)) {
            matchingItems.push({ post });
            matchingPosts.push(post);
            
            // Add replies that contain the hashtag
            const collectReplies = (replies: AIReply[]) => {
              replies.forEach(reply => {
                if (reply.content.includes(`#${decodedHashtag}`)) {
                  matchingItems.push({ post, reply });
                }
                if (reply.replies) {
                  collectReplies(reply.replies);
                }
              });
            };
            
            if (post.aiReplies) {
              collectReplies(post.aiReplies);
            }
          }
        });
        
        // Sort by timestamp descending
        matchingItems.sort((a, b) => {
          const timeA = a.reply?.timestamp || a.post.timestamp || 0;
          const timeB = b.reply?.timestamp || b.post.timestamp || 0;
          return timeB - timeA;
        });
        
        setItems(matchingItems);
        
        // Load summary if there are matching posts
        if (matchingPosts.length > 0) {
          loadSummary(matchingPosts);
        }
      }
    } catch (error) {
      console.error('Failed to load note details:', error);
    }
  }, [hashtag, locale]);

  const handleItemClick = (postId: string) => {
    router.push(`/post/${postId}`);
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">#{decodeURIComponent(hashtag)}</h1>
          <p className="text-sm text-muted-foreground">{items.length}件の投稿・返信</p>
        </div>
      </div>

      {isLoadingSummary ? (
        <div className="rounded-xl border bg-card p-6 flex items-center justify-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>内容を分析中...</span>
        </div>
      ) : summary && !summary.error ? (
        <div className="rounded-xl border bg-card p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold mb-2">テーマの概要</h2>
            <p className="text-sm text-foreground">{summary.summary}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-2">主な洞察</h3>
            <p className="text-sm text-muted-foreground">{summary.insights}</p>
          </div>
          <div>
            <h3 className="text-sm font-semibold mb-2">関連トピック</h3>
            <ul className="space-y-2">
              {summary.relatedTopics && summary.relatedTopics.map((topic: string, i: number) => (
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
    </div>
  );
}
