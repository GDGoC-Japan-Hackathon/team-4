import Link from 'next/link';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import ResetDataForm from '@/components/reset-data-form';

export default function ResetSettingsPage() {
  return (
    <div className="mx-auto w-full max-w-3xl space-y-4">
      <Button asChild variant="ghost" className="px-0">
        <Link href="/settings">
          <ArrowLeft className="mr-2 h-4 w-4" />
          設定に戻る
        </Link>
      </Button>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset Data
          </CardTitle>
          <CardDescription>すべてのデータを削除して初期状態に戻します</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="mb-4 text-sm text-muted-foreground">
            エラーが続く場合や最初から使い直したい場合に利用してください。投稿、ノート、設定が削除されます。
          </p>
          <ResetDataForm />
        </CardContent>
      </Card>
    </div>
  );
}
