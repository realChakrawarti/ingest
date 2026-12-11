import { Badge } from "~/shared/ui/badge";
import { cn } from "~/shared/utils/tailwind-merge";

type SelectedItemChipsProps<T> = {
  items: T[];
  getKey: (item: T) => string;
  getLabel: (item: T) => string;
  getAriaLabel: (item: T) => string;
  onRemove: (item: T) => void;
  maxVisible?: number;
  reverse?: boolean;
  tone?: "primary" | "secondary";
  className?: string;
};

export default function SelectedItemChips<T>({
  items,
  getKey,
  getLabel,
  getAriaLabel,
  onRemove,
  maxVisible,
  reverse = false,
  tone = "primary",
  className,
}: SelectedItemChipsProps<T>) {
  if (items.length === 0) {
    return null;
  }

  const ordered = reverse ? [...items].reverse() : items;
  const visible =
    maxVisible === undefined ? ordered : ordered.slice(0, maxVisible);
  const hiddenCount = ordered.length - visible.length;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {visible.map((item) => (
        <Badge
          key={getKey(item)}
          variant="secondary"
          className={cn(
            "gap-1 font-normal",
            tone === "primary"
              ? "bg-primary/60 hover:bg-primary/40"
              : "bg-secondary hover:bg-primary/40"
          )}
        >
          {getLabel(item)}
          <button
            type="button"
            onClick={() => onRemove(item)}
            className="hover:bg-muted-foreground/20 ml-1 rounded-full p-0.5"
            aria-label={getAriaLabel(item)}
          >
            ×
          </button>
        </Badge>
      ))}
      {hiddenCount > 0 && <p className="text-primary">+{hiddenCount} more</p>}
    </div>
  );
}
