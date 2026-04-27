import { cn } from "@/lib/utils/cn";

interface SectionTitleProps {
  label: string;
  icon?: string;
  className?: string;
}

export function SectionTitle({ label, icon, className }: SectionTitleProps) {
  return (
    <h2
      className={cn(
        "flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-500",
        className
      )}
    >
      {icon && <span>{icon}</span>}
      {label}
    </h2>
  );
}
