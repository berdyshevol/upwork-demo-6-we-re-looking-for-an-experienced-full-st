import type { Category } from "@/lib/types";
import { categoryColor } from "@/lib/ui";

export function CategoryBadges({ categories }: { categories: Category[] }) {
  if (categories.length === 0) {
    return <span className="text-xs text-muted">—</span>;
  }
  return (
    <div className="flex flex-wrap gap-1">
      {categories.map((c) => (
        <span key={c} className={`badge ${categoryColor(c)}`}>
          {c.replace("_", " ")}
        </span>
      ))}
    </div>
  );
}
