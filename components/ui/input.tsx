import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-md border-2 border-ink bg-white px-3 py-2 text-base text-pine-soft shadow-[3px_3px_0px_0px_var(--ink)] transition-[box-shadow,transform,background-color] duration-150 outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-pine-soft/35 focus-visible:-translate-x-[1px] focus-visible:-translate-y-[1px] focus-visible:shadow-[4px_4px_0px_0px_var(--ink)] focus-visible:ring-2 focus-visible:ring-gold/60 motion-reduce:transition-none motion-reduce:focus-visible:translate-x-0 motion-reduce:focus-visible:translate-y-0 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-muted disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm",
        className
      )}
      {...props}
    />
  )
}

export { Input }
