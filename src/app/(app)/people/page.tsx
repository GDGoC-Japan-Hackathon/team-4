'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ArrowLeft, Edit2, EyeOff, MoreVertical } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { PersonMention, DiaryPost } from '@/lib/types';

export default function PeoplePage() {
  const t = useTranslations('people');
  const router = useRouter();
  const [people, setPeople] = useState<PersonMention[]>([]);
  const [editingPerson, setEditingPerson] = useState<PersonMention | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    try {
      const postsStored = localStorage.getItem('diaryPosts');
      const allPosts: DiaryPost[] = postsStored ? JSON.parse(postsStored) : [];

      const stored = localStorage.getItem('personMentions');
      if (stored) {
        const parsedPeople: PersonMention[] = JSON.parse(stored);
        const validPeople = parsedPeople.map(person => {
          const validPosts = allPosts.filter(post => 
             post.mentions && post.mentions.some(m => m === person.name || (person.aliases && person.aliases.includes(m)))
          );
          return { ...person, posts: validPosts };
        }).filter(person => person.posts.length > 0);
        setPeople(validPeople);
      }
    } catch (error) {
      console.error('Failed to load people:', error);
    }
  }, []);

  const handleEdit = (person: PersonMention) => {
    setEditingPerson({ ...person });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!editingPerson) return;
    const updated = people.map(p => p.id === editingPerson.id ? editingPerson : p);
    setPeople(updated);
    localStorage.setItem('personMentions', JSON.stringify(updated));
    setEditingPerson(null);
    setIsDialogOpen(false);
  };

  const handleHide = (id: string) => {
    const updated = people.map(p => p.id === id ? { ...p, isHidden: true } : p);
    setPeople(updated);
    localStorage.setItem('personMentions', JSON.stringify(updated));
  };

  const handlePersonClick = (personId: string) => {
    router.push(`/people/${personId}`);
  };

  const visiblePeople = people.filter(p => !p.isHidden);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">交流中の人物</h1>
          <p className="text-sm text-muted-foreground">{visiblePeople.length}人</p>
        </div>
      </div>

      {visiblePeople.length === 0 ? (
        <Card>
          <CardContent className="pt-6 text-center text-sm text-muted-foreground">
            まだ人物メンションがありません
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visiblePeople.map((person) => (
            <Card key={person.id} className="cursor-pointer hover:bg-accent transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <button
                    onClick={() => handlePersonClick(person.id)}
                    className="flex items-center gap-3 flex-1 min-w-0"
                  >
                    <Avatar className="h-12 w-12 shrink-0">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        {person.name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1 text-left">
                      <h3 className="font-semibold truncate">{person.name}</h3>
                      <p className="text-xs text-muted-foreground">{person.posts.length}件の投稿</p>
                    </div>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0"
                        aria-label="人物の操作メニュー"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(person)}>
                        <Edit2 className="mr-2 h-4 w-4" />
                        編集
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleHide(person.id)}>
                        <EyeOff className="mr-2 h-4 w-4" />
                        非表示
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                {person.aliases.length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    <p className="mb-1">別名:</p>
                    <div className="flex flex-wrap gap-1">
                      {person.aliases.map((alias, i) => (
                        <span key={i} className="bg-muted px-2 py-1 rounded">
                          {alias}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>人物情報を編集</DialogTitle>
            <DialogDescription>
              名前と別名を編集できます
            </DialogDescription>
          </DialogHeader>
          {editingPerson && (
            <div className="space-y-4">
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
