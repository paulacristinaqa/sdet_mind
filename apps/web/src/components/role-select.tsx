import { useId } from "react";
import { ROLES, type Role } from "@/lib/demo-store";

export function RoleSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Role;
  onChange: (role: Role) => void;
}) {
  const id = useId();
  return (
    <div className="max-w-xs space-y-2">
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      <select
        id={id}
        className="h-11 w-full rounded-lg border border-input bg-background px-3"
        value={value}
        onChange={(event) => onChange(event.target.value as Role)}
      >
        {Object.entries(ROLES).map(([role, name]) => (
          <option key={role} value={role}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}
