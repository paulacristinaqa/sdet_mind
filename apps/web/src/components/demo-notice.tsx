export function DemoNotice({ children }: { children: React.ReactNode }) {
  return (
    <aside aria-label="Aviso de demonstração" className="bg-secondary px-5 py-1.5 text-sm">
      {children}
    </aside>
  );
}
