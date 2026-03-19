'use client';

import { useEffect, useState } from 'react';
import { AiReplyLoading } from '@/components/ai-reply-loading';
import { Button } from '@/components/ui/button';

export default function MotionTestPage() {
  const [isPreparing, setIsPreparing] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying) return;

    const timer = window.setInterval(() => {
      setIsPreparing((prev) => !prev);
    }, 1800);

    return () => window.clearInterval(timer);
  }, [isPlaying]);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">読み込みモーション テスト</h1>
        <p className="text-sm text-muted-foreground">
          AI返信の待機UIを確認するためのページです。状態切り替えと自動ループで見え方を検証できます。
        </p>
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-4">
        <p className="text-sm font-medium">現在の状態: {isPreparing ? '準備中' : '返信中'}</p>

        <AiReplyLoading
          isPreparing={isPreparing}
          preparingLabel="AI が下書きを作成中..."
          waitingLabel="AI が返信を生成中..."
          className="w-fit"
        />

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => setIsPreparing(true)}>
            準備中にする
          </Button>
          <Button size="sm" variant="outline" onClick={() => setIsPreparing(false)}>
            返信中にする
          </Button>
          <Button
            size="sm"
            onClick={() => setIsPlaying((prev) => !prev)}
            variant={isPlaying ? 'secondary' : 'default'}
          >
            {isPlaying ? '自動切替を停止' : '自動切替を開始'}
          </Button>
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 space-y-3">
        <h2 className="text-sm font-semibold">一覧表示サンプル</h2>
        <div className="space-y-3">
          <AiReplyLoading
            isPreparing={true}
            preparingLabel="AI が考え中..."
            waitingLabel="AI が返信中..."
          />
          <AiReplyLoading
            isPreparing={false}
            preparingLabel="AI が考え中..."
            waitingLabel="AI が返信中..."
          />
        </div>
      </div>
    </div>
  );
}
