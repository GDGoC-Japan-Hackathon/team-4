type PersonReflectionLinkCardProps = {
  toneLabel: string;
  insight: string;
};

export function PersonReflectionLinkCard({ toneLabel, insight }: PersonReflectionLinkCardProps) {
  return (
    <section className="rounded-xl border bg-card p-6">
      <h3 className="mb-3 text-sm font-semibold">最近のあなたの変化</h3>
      <div className="rounded-lg bg-muted/50 px-3 py-3">
        <p className="text-xs font-medium text-muted-foreground">感情トーン: {toneLabel}</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground">{insight}</p>
      </div>
    </section>
  );
}
