type PersonNextTopicsCardProps = {
  topics: string[];
};

function openingLine(topic: string): string {
  return `${topic}について、最近どう？`;
}

export function PersonNextTopicsCard({ topics }: PersonNextTopicsCardProps) {
  return (
    <section className="rounded-xl border bg-card p-6">
      <h3 className="mb-3 text-sm font-semibold">次に話すべきトピック</h3>
      {topics.length > 0 ? (
        <ul className="space-y-2">
          {topics.slice(0, 3).map((topic, index) => (
            <li key={`${topic}-${index}`} className="rounded-lg bg-muted/50 px-3 py-3">
              <p className="text-sm font-medium text-foreground">{topic}</p>
              <p className="mt-1 text-xs text-muted-foreground">会話開始例（友人向け）: {openingLine(topic)}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">トピック候補はまだありません</p>
      )}
    </section>
  );
}
