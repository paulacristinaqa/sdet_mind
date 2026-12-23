import { LINK_LABEL, LINK_STATES, type LinkState } from "@/lib/domain";

export function LinkStateBadge({ state }: { state: LinkState }) {
  return (
    <span data-link-state={state} className="inline-flex items-center gap-2 text-sm whitespace-nowrap text-(--link-color)">
      <span
        aria-hidden
        className="w-6"
        style={{ borderTop: "var(--link-width) var(--link-style) var(--link-color)" }}
      />
      {LINK_LABEL[state]}
    </span>
  );
}

export function LinkLegend() {
  return (
    <ul aria-label="Legenda dos vínculos" className="my-4 flex flex-wrap gap-x-6 gap-y-2">
      {LINK_STATES.map((state) => (
        <li key={state}>
          <LinkStateBadge state={state} />
        </li>
      ))}
    </ul>
  );
}
