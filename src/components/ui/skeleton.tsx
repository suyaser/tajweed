import { cn } from "@/lib/utils"
import { t } from "@/i18n"

/** One placeholder block, or with `lines` a status block of text lines (verse-shaped with `verse`: right-aligned, tall),
 *  so a screen never flashes blank. */
function Skeleton({ className, lines, label = t("Loading…"), verse = false, ...props }: React.ComponentProps<"div"> & {
  lines?: number
  label?: string
  verse?: boolean
}) {
  if (lines != null)
    return (
      <div className={cn("flex flex-col gap-space-sm", verse && "items-end", className)} role="status" aria-busy="true" {...props}>
        <span className="sr-only">{label}</span>
        {Array.from({ length: lines }, (_, i) => (
          <i key={i} aria-hidden="true" className={cn("block animate-pulse rounded-control bg-surface-container", verse ? "h-10" : "h-4", i === lines - 1 ? "w-3/5" : "w-full")} />
        ))}
      </div>
    )
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-control bg-surface-container", className)}
      {...props}
    />
  )
}

export { Skeleton }
