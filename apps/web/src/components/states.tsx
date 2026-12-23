import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function LoadingState({ label = "Carregando dados" }: { label?: string }) {
  return (
    <div role="status" className="mt-6 space-y-4">
      <span className="sr-only">{label}</span>
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-5 w-4/5" />
      <Skeleton className="h-5 w-3/5" />
    </div>
  );
}

export function EmptyState({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mt-6 max-w-2xl space-y-2 rounded-lg border border-input bg-muted p-4">
      <h2 className="text-base">{title}</h2>
      {children}
    </div>
  );
}

export function ErrorState({
  title,
  error,
  onRetry,
}: {
  title: string;
  error: Error;
  onRetry?: () => void;
}) {
  return (
    <div role="alert" className="mt-6 max-w-2xl space-y-3 rounded-lg border border-destructive bg-destructive-soft p-4">
      <p className="font-bold">{title}</p>
      <p>{error.message}.</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Tentar de novo
        </Button>
      )}
    </div>
  );
}
