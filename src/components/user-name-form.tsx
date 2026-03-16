'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { saveUserNameAction, saveUserIconAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Flower, MapPin, ChefHat, Heart, Film, Smile, Leaf, Activity, Star, Coffee } from 'lucide-react';

const ICON_OPTIONS = [
  { name: 'flower', icon: Flower, label: 'Flower' },
  { name: 'map', icon: MapPin, label: 'Map' },
  { name: 'chef', icon: ChefHat, label: 'Chef' },
  { name: 'heart', icon: Heart, label: 'Heart' },
  { name: 'film', icon: Film, label: 'Film' },
  { name: 'smile', icon: Smile, label: 'Smile' },
  { name: 'leaf', icon: Leaf, label: 'Leaf' },
  { name: 'activity', icon: Activity, label: 'Activity' },
  { name: 'star', icon: Star, label: 'Star' },
  { name: 'coffee', icon: Coffee, label: 'Coffee' },
];

export default function UserNameForm() {
  const [userName, setUserName] = useState('');
  const [userIcon, setUserIcon] = useState('smile');
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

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

  const handleSave = async () => {
    if (!userName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a name',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      await saveUserNameAction(userName.trim());
      await saveUserIconAction(userIcon);
      localStorage.setItem('userName', userName.trim());
      localStorage.setItem('userIcon', userIcon);
      window.dispatchEvent(new Event('userNameChanged'));
      window.dispatchEvent(new Event('userIconChanged'));
      toast({
        title: 'Success',
        description: 'Your profile has been saved',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save your profile',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="userName">Your Name</Label>
        <Input
          id="userName"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          placeholder="Enter your name"
          className="mt-2"
        />
        <p className="text-sm text-muted-foreground mt-2">
          This name will be used by AI to recognize you in conversations
        </p>
      </div>

      <div>
        <Label>Your Icon</Label>
        <p className="text-sm text-muted-foreground mb-3">
          Choose an icon to represent yourself
        </p>
        <div className="grid grid-cols-5 gap-2">
          {ICON_OPTIONS.map((option) => (
            <Button
              key={option.name}
              variant={userIcon === option.name ? 'default' : 'outline'}
              size="sm"
              onClick={() => setUserIcon(option.name)}
              className="h-12 w-12 p-0 flex flex-col items-center justify-center"
              title={option.label}
            >
              <option.icon className="h-6 w-6" />
            </Button>
          ))}
        </div>
      </div>

      <Button onClick={handleSave} disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save Profile'}
      </Button>
    </div>
  );
}
