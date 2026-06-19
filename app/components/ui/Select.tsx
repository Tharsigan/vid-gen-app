import { ChevronDown } from "lucide-react";
import type { SelectHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> & {
  label?: string;
  options: SelectOption[];
  helperText?: string;
  id: string;
};

export function Select({
  label,
  options,
  helperText,
  id,
  className,
  ...props
}: SelectProps) {
  return (
    <div className="space-y-2">
      {label && (
        <label htmlFor={id} className="text-xs font-medium text-text-secondary">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={id}
          className={cn(
            "w-full appearance-none rounded-xl border border-border bg-input-bg px-3 py-2.5 pr-10 text-sm text-text",
            "outline-none focus:border-[color:var(--accent)] focus:ring-2 focus:ring-[color:var(--focus-ring)]",
            "transition-[border-color,box-shadow] duration-300",
            className,
          )}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-text-muted"
          aria-hidden
        />
      </div>
      {helperText && (
        <p className="text-xs leading-relaxed text-text-secondary">{helperText}</p>
      )}
    </div>
  );
}
