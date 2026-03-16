'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Eye, Trash2 } from 'lucide-react';
import type { PersonMention } from '@/lib/types';

export default function HiddenPeopleManager() {
  const [people, setPeople] = useState<PersonMention[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('personMentions');
      if (stored) {
        setPeople(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load people:', error);
    }
  }, []);

  const hiddenPeople = people.filter(p => p.isHidden);

  const handleUnhide = (id: string) => {
    const updated = people.map(p => p.id === id ? { ...p, isHidden: false } : p);
    setPeople(updated);
    localStorage.setItem('personMentions', JSON.stringify(updated));
  };

  const handleDelete = (id: string) => {
    const updated = people.filter(p => p.id !== id);
    setPeople(updated);
    localStorage.setItem('personMentions', JSON.stringify(updated));
  };

  if (hiddenPeople.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        非表示になっている人物はいません。
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {hiddenPeople.map(person => (
        <Card key={person.id} className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="bg-muted text-muted-foreground">
                  {person.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="text-left font-medium">
                {person.name}
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-1"
                onClick={() => handleUnhide(person.id)}
              >
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">再表示</span>
              </Button>
              <Button
                variant="destructive"
                size="sm"
                className="flex items-center gap-1"
                onClick={() => handleDelete(person.id)}
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">削除</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
