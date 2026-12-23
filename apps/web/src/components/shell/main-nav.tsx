"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, STATUS_TAG } from "@/lib/navigation";
import { cn } from "@/lib/utils";

export function MainNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="space-y-4">
      {NAV.map((group, index) => (
        <div key={group.label ?? index}>
          {group.label && (
            <p id={`nav-${index}`} className="px-2.5 pb-1 text-sm font-semibold text-muted-foreground">
              {group.label}
            </p>
          )}
          <ul aria-labelledby={group.label && `nav-${index}`}>
            {group.entries.map(({ slug, label, status }) => {
              const current = pathname === `/${slug}`;
              return (
                <li key={slug}>
                  <Link
                    href={`/${slug}`}
                    onClick={onNavigate}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-10 items-center justify-between gap-2 rounded-md px-2.5 py-1.5 leading-tight",
                      current ? "bg-primary font-semibold text-primary-foreground" : "hover:bg-accent",
                      !current && status !== "available" && "text-muted-foreground",
                    )}
                  >
                    {label}
                    {status !== "available" && (
                      <span className="shrink-0 text-[0.8125rem]">{STATUS_TAG[status]}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
