import Link from 'next/link';
import { ArrowLeft, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import HiddenPeopleManager from '@/components/hidden-people-manager';

export default function HiddenPeopleSettingsPage() {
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
            <Users className="h-4 w-4" />
            非表示にした人物
          </CardTitle>
          <CardDescription>間違えて追加した人物の再表示や削除を行います</CardDescription>
        </CardHeader>
        <CardContent>
          <HiddenPeopleManager />
        </CardContent>
      </Card>
    </div>
  );
}
