import { ArrowLeft, Edit2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type PersonHeaderCardProps = {
  name: string;
  photo?: string;
  postCount: number;
  analysisStatusLabel: string;
  analysisUpdatedAtLabel: string;
  onBack: () => void;
  onEdit: () => void;
};

export function PersonHeaderCard({
  name,
  photo,
  postCount,
  analysisStatusLabel,
  analysisUpdatedAtLabel,
  onBack,
  onEdit,
}: PersonHeaderCardProps) {
  return (
    <div className="rounded-2xl border bg-card p-4 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="前の画面に戻る">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Button variant="outline" size="icon" onClick={onEdit} aria-label="人物情報を編集">
          <Edit2 className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-4 flex items-center gap-4">
        <Avatar className="h-16 w-16">
          {photo && <AvatarImage src={photo} alt={name} />}
          <AvatarFallback className="bg-primary text-xl text-primary-foreground">{name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold sm:text-3xl">{name}</h1>
          <p className="text-sm text-muted-foreground">{postCount}件の投稿</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="outline">分析状態: {analysisStatusLabel}</Badge>
            <span>最終分析: {analysisUpdatedAtLabel}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
