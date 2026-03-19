'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AlertCircle, RotateCcw } from 'lucide-react';
import { clearNotifications } from '@/lib/notifications';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const DEFAULT_PERSONAS = [
  { name: 'さくら', icon: 'flower', attribute: '花好きOL', instruction: '' },
  { name: 'たびこ', icon: 'compass', attribute: '旅人', instruction: '' },
  { name: 'ゴローちゃん', icon: 'chef', attribute: '美食家', instruction: '' },
  { name: 'ﾈｺと和解せよ', icon: 'cat', attribute: '猫好き', instruction: '' },
  { name: '金ロー少年', icon: 'film', attribute: '映画垢', instruction: '' },
  { name: '早く言いたい', icon: 'smile', attribute: '1日1あるある', instruction: '' },
  { name: 'りきゅー', icon: 'leaf', attribute: '短歌', instruction: '' },
  { name: 'マッスル森本', icon: 'activity', attribute: '筋トレ', instruction: '' },
  { name: '推しは酸素', icon: 'star', attribute: '推し活', instruction: '' },
  { name: 'しおり', icon: 'coffee', attribute: '癒やし', instruction: '' },
];

export default function ResetDataForm() {
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = async () => {
    setIsResetting(true);
    try {
      // Clear all localStorage data
      localStorage.removeItem('diaryPosts');
      localStorage.removeItem('notes');
      localStorage.removeItem('userName');
      localStorage.removeItem('userIcon');
      localStorage.removeItem('persona_memories');
      localStorage.removeItem('personMentions');
      localStorage.removeItem('appNotifications');
      clearNotifications();
      
      // Reset AI personas to default
      localStorage.setItem('aiPersonas', JSON.stringify(DEFAULT_PERSONAS));

      // Reload the page to reset everything
      window.location.reload();
    } catch (error) {
      console.error('Failed to reset data:', error);
      setIsResetting(false);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" disabled={isResetting}>
          <RotateCcw className="mr-2 h-4 w-4" />
          Reset All Data
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            Reset All Data?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete all your diary posts, notes, user settings, and AI persona memories. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction onClick={handleReset} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
          Reset
        </AlertDialogAction>
      </AlertDialogContent>
    </AlertDialog>
  );
}
