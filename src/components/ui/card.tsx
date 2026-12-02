import * as React from "react"
import { cn } from "@/lib/utils"

// `level` (DESIGN.md depth): the app's padded card — e0 a sand fill, e1 a hairline white card, e2 e1 with a shadow.
// Without it, the shadcn card that CardHeader / CardContent / CardFooter pad.
function Card({ className, level, as: Tag = "div", ...props }: React.ComponentProps<"div"> & {
  level?: "e0" | "e1" | "e2"
  as?: "div" | "section" | "article"
}) {
  return (
    <Tag
      data-slot="card"
      className={cn(
        level
          ? cn(
              "flex flex-col gap-space-sm rounded-card p-space-md text-body-md text-on-surface sm:p-space-lg",
              level === "e0" ? "bg-surface-container" : "border border-outline-variant bg-surface-container-lowest",
              level === "e2" && "shadow-card"
            )
          : "flex flex-col gap-space-md rounded-card border border-outline-variant bg-card py-space-lg text-card-foreground",
        className
      )}
      {...props}
    />
  )
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-space-sm px-space-lg has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-space-lg",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("text-headline-md", className)}
      {...props}
    />
  )
}

function CardDescription({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-description"
      className={cn("text-body-md text-muted-foreground", className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-space-lg", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-space-lg [.border-t]:pt-space-lg", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
