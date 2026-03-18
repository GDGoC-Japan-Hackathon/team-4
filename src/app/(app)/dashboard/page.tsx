'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Flower, MapPin, ChefHat, Heart, Film, Smile, Leaf, Activity, Star, Coffee } from 'lucide-react';
import DiaryFeed from '@/components/diary-feed';

const ICON_MAP: Record<string, React.ReactNode> = {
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

export default function DashboardPage() {
  const t = useTranslations();
  const [userName, setUserName] = useState('');
  const [userIcon, setUserIcon] = useState('smile');

  useEffect(() => {
    const savedName = localStorage.getItem('userName');
    const savedIcon = localStorage.getItem('userIcon');
    if (savedName) {
      setUserName(savedName);
    }
    if (savedIcon) {
      setUserIcon(savedIcon);
    }
  }, []);

  useEffect(() => {
    const handleProfileChange = () => {
      const savedName = localStorage.getItem('userName');
      const savedIcon = localStorage.getItem('userIcon');
      if (savedName) {
        setUserName(savedName);
      }
      if (savedIcon) {
        setUserIcon(savedIcon);
      }
    };

    window.addEventListener('userNameChanged', handleProfileChange);
    window.addEventListener('userIconChanged', handleProfileChange);
    return () => {
      window.removeEventListener('userNameChanged', handleProfileChange);
      window.removeEventListener('userIconChanged', handleProfileChange);
    };
  }, []);

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mb-5 space-y-1">
        <div className="flex items-center gap-3">
          {userName && (
            <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center text-accent-foreground">
              {ICON_MAP[userIcon] || ICON_MAP['smile']}
            </div>
          )}
          <h1 className="font-headline text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            {userName ? `${t('dashboard.title')}、${userName}さん` : t('dashboard.title')}
          </h1>
        </div>
        <p className="text-sm text-muted-foreground">{t('dashboard.subtitle')}</p>
      </div>

      <DiaryFeed />
    </div>
  );
}
