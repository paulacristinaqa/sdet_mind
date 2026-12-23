import { useId } from "react";
import type { Item } from "@/lib/domain";

export function ItemSelect({
  label,
  items,
  value,
  onChange,
}: {
  label: string;
  items: Item[];
  value: string;
  onChange: (id: string) => void;
}) {
  const id = useId();
  return (
    <div className="my-6 max-w-md space-y-2">
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <select
        id={id}
        className="h-11 w-full rounded-lg border border-input bg-background px-3"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.id} {item.name}
          </option>
        ))}
      </select>
    </div>
  );
}
