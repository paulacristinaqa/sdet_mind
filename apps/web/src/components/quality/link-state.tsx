import { LINK_LABEL, type LinkState } from "@/lib/domain";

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
