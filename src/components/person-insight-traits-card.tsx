type PersonInsightTraitsCardProps = {
  characteristics: string;
};

function splitTraits(value: string): string[] {
  return value
    .split(/\n|、|。|,/) 
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 4);
}

export function PersonInsightTraitsCard({ characteristics }: PersonInsightTraitsCardProps) {
  const traits = splitTraits(characteristics);

  return (
    <section className="rounded-xl border bg-card p-6">
      <h3 className="mb-3 text-sm font-semibold">この人の特徴</h3>
      {traits.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {traits.map((trait, index) => (
            <li key={`${trait}-${index}`} className="rounded-full bg-muted px-3 py-1 text-sm text-muted-foreground">
              {trait}
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">分析データがありません</p>
      )}
    </section>
  );
}
