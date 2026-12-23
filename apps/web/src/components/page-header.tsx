export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-2">
        <h1>{title}</h1>
        {description && <p className="max-w-[68ch] text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
