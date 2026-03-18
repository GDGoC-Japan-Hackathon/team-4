import { Badge } from '@/components/ui/badge';

type PersonInsightSummaryCardProps = {
  summary: string;
  isRefreshing: boolean;
};

export function PersonInsightSummaryCard({ summary, isRefreshing }: PersonInsightSummaryCardProps) {
  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">会話の概要</h2>
        <div className="flex items-center gap-2">
          <Badge variant="secondary">結論</Badge>
          {isRefreshing && <Badge variant="outline">更新中</Badge>}
        </div>
      </div>
      <p className="mb-2 text-sm leading-relaxed text-foreground">{summary}</p>
      <p className="text-xs text-muted-foreground">最近の投稿をもとに更新</p>
    </section>
  );
}
