'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trash2, ChevronRight, ChevronLeft } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import type { Note, PersonMention, DiaryPost } from '@/lib/types';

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

export default function NotesPage() {
  const t = useTranslations('notes');
  const router = useRouter();
  const [notes, setNotes] = useState<Note[]>([]);
  const [personMentions, setPersonMentions] = useState<PersonMention[]>([]);
  const [carouselIndex, setCarouselIndex] = useState(0);

  useEffect(() => {
    const loadData = () => {
      try {
        const postsStored = localStorage.getItem('diaryPosts');
        const allPosts: DiaryPost[] = postsStored ? JSON.parse(postsStored) : [];

        const stored = localStorage.getItem('notes');
        if (stored) {
          const parsedNotes: Note[] = JSON.parse(stored);
          const validNotes = parsedNotes.map(note => {
            const validPosts = allPosts.filter(post => 
              post.hashtags && post.hashtags.includes(note.hashtag)
            );
            return { ...note, posts: validPosts };
          }).filter(note => note.posts.length > 0);
          setNotes(validNotes);
        }
        
        const personStored = localStorage.getItem('personMentions');
        if (personStored) {
          const people: PersonMention[] = JSON.parse(personStored);
          const validPeople = people.map(person => {
            const validPosts = allPosts.filter(post => 
               post.mentions && post.mentions.some(m => m === person.name || (person.aliases && person.aliases.includes(m)))
            );
            return { ...person, posts: validPosts };
          }).filter(person => person.posts.length > 0);
          console.log('Loaded people:', validPeople);
          setPersonMentions(validPeople);
        }
      } catch (error) {
        console.error('Failed to load notes:', error);
      }
    };
    
    loadData();
    
    // Listen for updates from other pages
    const handleUpdate = () => {
      console.log('personMentionsUpdated event received');
      loadData();
    };
    window.addEventListener('personMentionsUpdated', handleUpdate);
    
    // Also check periodically
    const interval = setInterval(loadData, 2000);
    
    return () => {
      window.removeEventListener('personMentionsUpdated', handleUpdate);
      clearInterval(interval);
    };
  }, []);

  const deleteNote = (id: string) => {
    const updated = notes.filter(note => note.id !== id);
    setNotes(updated);
    localStorage.setItem('notes', JSON.stringify(updated));
  };

  const handleNoteClick = (hashtag: string) => {
    router.push(`/notes/${encodeURIComponent(hashtag)}`);
  };

  const handlePersonClick = (personId: string) => {
    router.push(`/people/${personId}`);
  };

  const visiblePeople = personMentions.slice(carouselIndex, carouselIndex + 5);
  const hasMoreLeft = carouselIndex > 0;
  const hasMoreRight = carouselIndex + 5 < personMentions.length;

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-3xl font-bold">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>

      {/* 人物メンションカルーセル */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">友だち</h2>
          {personMentions.length > 5 && (
            <Button variant="ghost" size="sm" onClick={() => router.push('/people')}>
              全て見る
            </Button>
          )}
        </div>
        
        {personMentions.length === 0 ? (
          <div className="rounded-xl border bg-card p-8 text-center text-muted-foreground">
            投稿や返信で@メンションを使用すると、ここに表示されます
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {hasMoreLeft && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCarouselIndex(Math.max(0, carouselIndex - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}
            
            <div className="flex gap-3 flex-1 overflow-hidden">
              {visiblePeople.map((person) => (
                <button
                  key={person.id}
                  onClick={() => handlePersonClick(person.id)}
                  className="flex flex-col items-center gap-2 shrink-0 hover:opacity-80 transition-opacity"
                >
                  <Avatar className="h-12 w-12">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {person.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-center truncate max-w-[60px]">{person.name}</span>
                </button>
              ))}
            </div>
            
            {hasMoreRight && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCarouselIndex(Math.min(personMentions.length - 5, carouselIndex + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      {/* ハッシュタグノート */}
      {notes.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            {t('empty')}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {notes.map((note) => {
            const recentPosts = note.posts.slice(0, 3);
            const hasMore = note.posts.length > 3;
            
            return (
              <Card key={note.id} className="cursor-pointer hover:bg-accent transition-colors" onClick={() => handleNoteClick(note.hashtag)}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">#{note.hashtag}</Badge>
                      <CardDescription>{note.posts.length} {t('posts')}</CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNote(note.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentPosts.map((post) => (
                    <div key={post.id} className="border-l-2 border-muted pl-4 py-2">
                      <p className="text-xs text-muted-foreground">{formatTime(post.timestamp)}</p>
                      <p className="text-sm line-clamp-2">{post.content}</p>
                    </div>
                  ))}
                  {hasMore && (
                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-xs text-muted-foreground">他 {note.posts.length - 3} 件</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
