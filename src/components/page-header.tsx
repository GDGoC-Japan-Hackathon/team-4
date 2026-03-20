export default function PageHeader() {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur md:h-16 md:px-6">
      <div className="text-sm font-semibold text-muted-foreground md:hidden">Rallino</div>
    </header>
  );
}
