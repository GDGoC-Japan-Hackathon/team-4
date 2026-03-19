import Link from 'next/link';
import { ArrowLeft, FileDown, FileUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function DataSettingsPage() {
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
            <FileDown className="h-4 w-4" />
            データ管理
          </CardTitle>
          <CardDescription>データのエクスポート・インポートを管理します</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Button variant="outline" disabled>
            <FileDown className="mr-2 h-4 w-4" /> エクスポート（準備中）
          </Button>
          <Button variant="outline" disabled>
            <FileUp className="mr-2 h-4 w-4" /> インポート（準備中）
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
