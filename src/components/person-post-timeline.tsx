import type { AIReply, DiaryPost } from '@/lib/types';

type PostWithReply = {
  post: DiaryPost;
  reply?: AIReply;
};

type PersonPostTimelineProps = {
  items: PostWithReply[];
  onItemClick: (postId: string) => void;
  formatTime: (timestamp?: number) => string;
};

export function PersonPostTimeline({ items, onItemClick, formatTime }: PersonPostTimelineProps) {
  return (
    <aside className="rounded-xl border bg-card p-4 lg:sticky lg:top-6 lg:h-[calc(100vh-4rem)] lg:overflow-y-auto">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">投稿タイムライン</h2>
        <span className="text-xs text-muted-foreground">{items.length}件</span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed p-4 text-center text-sm text-muted-foreground">
          この友人に関する投稿はまだありません
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, index) => (
            <button
              key={`${item.post.id}-${item.reply?.id || 'post'}-${index}`}
              onClick={() => onItemClick(item.post.id)}
              className="w-full rounded-lg border p-3 text-left transition-colors hover:bg-accent"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold">
                  {item.reply ? item.reply.persona?.name || 'AI' : item.post.isAiPost ? item.post.persona?.name : 'You'}
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {formatTime(item.reply?.timestamp || item.post.timestamp)}
                </span>
              </div>
              <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                {item.reply ? item.reply.content : item.post.content}
              </p>
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}
