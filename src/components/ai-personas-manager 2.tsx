'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Flower,
  Compass,
  ChefHat,
  Cat,
  Film,
  Smile,
  Leaf,
  Activity,
  Star,
  Coffee,
  Edit2,
  Save,
  X,
  Plus,
  Trash2,
  MoreVertical,
  Copy,
  Check,
} from 'lucide-react';
import type { Persona } from '@/lib/types';

const ICON_OPTIONS = [
  { name: 'flower', icon: Flower },
  { name: 'compass', icon: Compass },
  { name: 'chef', icon: ChefHat },
  { name: 'cat', icon: Cat },
  { name: 'film', icon: Film },
  { name: 'smile', icon: Smile },
  { name: 'leaf', icon: Leaf },
  { name: 'activity', icon: Activity },
  { name: 'star', icon: Star },
  { name: 'coffee', icon: Coffee },
];

const DEFAULT_PERSONAS_JA: Persona[] = [
  { name: 'さくら', icon: 'flower', attribute: '花好きOL', instruction: '返信は花や自然に関する視点から返信してください。' },
  { name: 'たびこ', icon: 'compass', attribute: '旅人', instruction: '返信は旅や冒険に関する視点から返信してください。' },
  { name: 'ゴローちゃん', icon: 'chef', attribute: '美食家', instruction: '返信は食べ物や料理に関する視点から返信してください。' },
  { name: 'ﾈｺと和解せよ', icon: 'cat', attribute: '猫好き', instruction: '返信は猫や動物に関する視点から返信してください。' },
  { name: '金ロー少年', icon: 'film', attribute: '映画垢', instruction: '返信は映画や作品に関する視点から返信してください。' },
  { name: '早く言いたい', icon: 'smile', attribute: '1日1あるある', instruction: '返信は日常のあるあるネタとして返信してください。' },
  { name: 'りきゅー', icon: 'leaf', attribute: '短歌', instruction: '返信は必ず短歌形式（5-7-5-7-7）で詠んでください。' },
  { name: 'マッスル森本', icon: 'activity', attribute: '筋トレ', instruction: '返信は筋トレやフィットネスに関する視点から返信してください。' },
  { name: '推しは酸素', icon: 'star', attribute: '推し活', instruction: '返信は推し活や推しに関する視点から返信してください。' },
  { name: 'しおり', icon: 'coffee', attribute: '癒やし', instruction: '返信は優しく癒やしの視点から返信してください。' },
];

const DEFAULT_PERSONAS_EN: Persona[] = [
  { name: 'Sakura', icon: 'flower', attribute: 'Flower lover', instruction: 'Reply from a perspective of flowers and nature.' },
  { name: 'Tabi', icon: 'compass', attribute: 'Traveler', instruction: 'Reply from a perspective of travel and adventure.' },
  { name: 'Goro', icon: 'chef', attribute: 'Foodie', instruction: 'Reply from a perspective of food and cooking.' },
  { name: 'Neko', icon: 'cat', attribute: 'Cat lover', instruction: 'Reply from a perspective of cats and animals.' },
  { name: 'Kinro', icon: 'film', attribute: 'Movie buff', instruction: 'Reply from a perspective of movies and films.' },
  { name: 'Aruaru', icon: 'smile', attribute: 'Daily humor', instruction: 'Reply with daily life humor and relatable moments.' },
  { name: 'Rikyu', icon: 'leaf', attribute: 'Poet', instruction: 'Reply in tanka format (5-7-5-7-7).' },
  { name: 'Muscle', icon: 'activity', attribute: 'Fitness', instruction: 'Reply from a perspective of fitness and training.' },
  { name: 'Oshi', icon: 'star', attribute: 'Fan', instruction: 'Reply from a perspective of fan culture and idols.' },
  { name: 'Shiori', icon: 'coffee', attribute: 'Healing', instruction: 'Reply with a gentle and healing perspective.' },
];

function getIconComponent(iconName?: string) {
  const iconMap: Record<string, React.ReactNode> = {
    flower: <Flower className="h-5 w-5" />,
    compass: <Compass className="h-5 w-5" />,
    chef: <ChefHat className="h-5 w-5" />,
    cat: <Cat className="h-5 w-5" />,
    film: <Film className="h-5 w-5" />,
    smile: <Smile className="h-5 w-5" />,
    leaf: <Leaf className="h-5 w-5" />,
    activity: <Activity className="h-5 w-5" />,
    star: <Star className="h-5 w-5" />,
    coffee: <Coffee className="h-5 w-5" />,
  };
  return iconMap[iconName || 'smile'] || <Smile className="h-5 w-5" />;
}

interface EditingPersona extends Persona {
  index: number;
}

const EMPTY_PERSONA: Persona = {
  name: '',
  icon: 'smile',
  attribute: '',
  instruction: '',
};

const AI_SETTING_GUIDE = `基本情報

名前：

ふりがな：

性別：男・女・指定しない

年齢：

口調・文体ルール

一人称：「俺・私・僕」

二人称：「お前・あなた・君」

語尾：「〜だな・〜よね・〜だね」「〜なのか？・〜かしら？・〜かな？」

応答：「ああ・はい・うん」

特徴的な言い回し：

「」

「」

「」

「」

容姿の特徴

髪の色：

瞳の色：`;

type AIPersonasManagerProps = {
  showHeader?: boolean;
};

export default function AIPersonasManager({ showHeader = true }: AIPersonasManagerProps) {
  const locale = useLocale();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [editingPersona, setEditingPersona] = useState<EditingPersona | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAddingPersona, setIsAddingPersona] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const initializePersonas = () => {
      try {
        const stored = localStorage.getItem('aiPersonas');
        let personasToUse: Persona[];

        if (stored) {
          try {
            personasToUse = JSON.parse(stored);
          } catch (e) {
            console.error('Failed to parse stored personas:', e);
            personasToUse = locale === 'en' ? DEFAULT_PERSONAS_EN : DEFAULT_PERSONAS_JA;
          }
        } else {
          personasToUse = locale === 'en' ? DEFAULT_PERSONAS_EN : DEFAULT_PERSONAS_JA;
        }

        setPersonas(personasToUse);
        localStorage.setItem('aiPersonas', JSON.stringify(personasToUse));
        setIsLoaded(true);
      } catch (error) {
        console.error('Failed to initialize personas:', error);
        const defaultPersonas = locale === 'en' ? DEFAULT_PERSONAS_EN : DEFAULT_PERSONAS_JA;
        setPersonas(defaultPersonas);
        localStorage.setItem('aiPersonas', JSON.stringify(defaultPersonas));
        setIsLoaded(true);
      }
    };

    initializePersonas();
  }, [locale]);

  const handleEdit = (index: number) => {
    const persona = personas[index];
    setEditingPersona({
      ...persona,
      index,
      instruction: persona.instruction || '',
    });
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!editingPersona) return;
    const updated = [...personas];
    updated[editingPersona.index] = {
      name: editingPersona.name,
      icon: editingPersona.icon,
      attribute: editingPersona.attribute,
      instruction: editingPersona.instruction || '',
    };
    setPersonas(updated);
    localStorage.setItem('aiPersonas', JSON.stringify(updated));
    setEditingPersona(null);
    setIsDialogOpen(false);
    window.dispatchEvent(new Event('personasUpdated'));
  };

  const handleReset = () => {
    const defaultPersonas = locale === 'en' ? DEFAULT_PERSONAS_EN : DEFAULT_PERSONAS_JA;
    setPersonas(defaultPersonas);
    localStorage.setItem('aiPersonas', JSON.stringify(defaultPersonas));
    setEditingPersona(null);
    setIsDialogOpen(false);
    window.dispatchEvent(new Event('personasUpdated'));
  };

  const handleDelete = (index: number) => {
    const updated = personas.filter((_, i) => i !== index);
    setPersonas(updated);
    localStorage.setItem('aiPersonas', JSON.stringify(updated));
    window.dispatchEvent(new Event('personasUpdated'));
  };

  const handleAddPersona = () => {
    setEditingPersona({
      ...EMPTY_PERSONA,
      index: personas.length,
    });
    setIsAddingPersona(true);
    setIsDialogOpen(true);
  };

  const handleSaveNewPersona = () => {
    if (!editingPersona || !editingPersona.name.trim()) return;
    const updated = [
      ...personas,
      {
        name: editingPersona.name,
        icon: editingPersona.icon,
        attribute: editingPersona.attribute,
        instruction: editingPersona.instruction || '',
      },
    ];
    setPersonas(updated);
    localStorage.setItem('aiPersonas', JSON.stringify(updated));
    setEditingPersona(null);
    setIsAddingPersona(false);
    setIsDialogOpen(false);
    window.dispatchEvent(new Event('personasUpdated'));
  };

  const handleCopyGuide = async () => {
    try {
      await navigator.clipboard.writeText(AI_SETTING_GUIDE);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (!isLoaded) {
    return <div className="px-1 py-2">Loading...</div>;
  }

  return (
    <div className="w-full space-y-5">
      {showHeader && (
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">AI Personas</h1>
          <p className="text-sm text-muted-foreground">Customize the AI personas that reply to your posts</p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {personas.map((persona, index) => (
          <Card key={index} className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    {getIconComponent(persona.icon)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <CardTitle className="truncate text-lg">{persona.name}</CardTitle>
                    <CardDescription className="truncate">{persona.attribute}</CardDescription>
                  </div>
                </div>
                <div className="shrink-0">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(index)}>
                        <Edit2 className="mr-2 h-4 w-4" />
                        編集
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleDelete(index)} className="text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" />
                        削除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <p className="line-clamp-2 text-sm text-muted-foreground">{persona.instruction}</p>
            </CardContent>
          </Card>
        ))}
        {personas.length < 10 && (
          <Card className="flex h-full min-h-[180px] flex-col items-center justify-center border-dashed">
            <Dialog open={isDialogOpen && isAddingPersona} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="lg"
                  onClick={handleAddPersona}
                  className="flex h-full w-full flex-col gap-2"
                >
                  <Plus className="h-8 w-8" />
                  <span>Add Persona</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Add New Persona</DialogTitle>
                  <DialogDescription>Create a new AI persona</DialogDescription>
                </DialogHeader>
                {editingPersona && isAddingPersona && (
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="new-name">Name</Label>
                      <Input
                        id="new-name"
                        value={editingPersona.name || ''}
                        onChange={(e) =>
                          setEditingPersona({ ...editingPersona, name: e.target.value })
                        }
                        placeholder="Enter persona name"
                      />
                    </div>
                    <div>
                      <Label>Icon</Label>
                      <div className="grid grid-cols-5 gap-2">
                        {ICON_OPTIONS.map((option) => (
                          <Button
                            key={option.name}
                            variant={editingPersona.icon === option.name ? 'default' : 'outline'}
                            size="sm"
                            onClick={() =>
                              setEditingPersona({ ...editingPersona, icon: option.name })
                            }
                            className="h-10 w-10 p-0"
                          >
                            <option.icon className="h-5 w-5" />
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="new-attribute">Attribute</Label>
                      <Input
                        id="new-attribute"
                        value={editingPersona.attribute || ''}
                        onChange={(e) =>
                          setEditingPersona({ ...editingPersona, attribute: e.target.value })
                        }
                        placeholder="Enter attribute"
                      />
                    </div>
                    <div>
                      <Label htmlFor="new-instruction">Instruction (How this persona should respond)</Label>
                      <Textarea
                        id="new-instruction"
                        value={editingPersona.instruction || ''}
                        onChange={(e) =>
                          setEditingPersona({ ...editingPersona, instruction: e.target.value })
                        }
                        placeholder="e.g., Reply from a perspective of food and cooking."
                        rows={4}
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setEditingPersona(null);
                          setIsAddingPersona(false);
                          setIsDialogOpen(false);
                        }}
                      >
                        <X className="mr-2 h-4 w-4" />
                        Cancel
                      </Button>
                      <Button onClick={handleSaveNewPersona} disabled={!editingPersona.name.trim()}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </Card>
        )}
      </div>

      <Dialog open={Boolean(isDialogOpen && editingPersona && !isAddingPersona)} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <div className="flex items-start justify-between gap-4">
            <DialogHeader className="flex-1">
              <DialogTitle>Edit Persona</DialogTitle>
              <DialogDescription>
                Customize this AI persona's name, icon, attribute, and instruction
              </DialogDescription>
            </DialogHeader>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyGuide}
              className="shrink-0 gap-2"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  Copy Guide
                </>
              )}
            </Button>
          </div>
          {editingPersona && !isAddingPersona && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={editingPersona.name || ''}
                  onChange={(e) =>
                    setEditingPersona({ ...editingPersona, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Icon</Label>
                <div className="grid grid-cols-5 gap-2">
                  {ICON_OPTIONS.map((option) => (
                    <Button
                      key={option.name}
                      variant={editingPersona.icon === option.name ? 'default' : 'outline'}
                      size="sm"
                      onClick={() =>
                        setEditingPersona({ ...editingPersona, icon: option.name })
                      }
                      className="h-10 w-10 p-0"
                    >
                      <option.icon className="h-5 w-5" />
                    </Button>
                  ))}
                </div>
              </div>
              <div>
                <Label htmlFor="attribute">Attribute</Label>
                <Input
                  id="attribute"
                  value={editingPersona.attribute || ''}
                  onChange={(e) =>
                    setEditingPersona({ ...editingPersona, attribute: e.target.value })
                  }
                />
              </div>
              <div>
                <Label htmlFor="instruction">Instruction (How this persona should respond)</Label>
                <Textarea
                  id="instruction"
                  value={editingPersona.instruction || ''}
                  onChange={(e) =>
                    setEditingPersona({ ...editingPersona, instruction: e.target.value })
                  }
                  placeholder="e.g., Reply from a perspective of food and cooking."
                  rows={4}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEditingPersona(null);
                    setIsDialogOpen(false);
                  }}
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button variant="outline" onClick={handleReset}>
                  Reset All
                </Button>
                <Button onClick={handleSave}>
                  <Save className="mr-2 h-4 w-4" />
                  Save
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
