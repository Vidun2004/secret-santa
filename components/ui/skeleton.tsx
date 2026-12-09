import { cn } from "cn"

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("rounded-md border-2 border-ink/10 bg-pine-soft/10 shimmer motion-reduce:animate-pulse motion-reduce:[background-image:none]", className)}
      {...props}
    />
  )
}

export { Skeleton }
