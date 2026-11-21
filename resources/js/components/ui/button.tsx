import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/30 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default:
          "bg-[#1E3A5F] text-white shadow-sm hover:bg-[#294D78] hover:shadow-md",

        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700 hover:shadow-md focus-visible:ring-red-500/30",

        outline:
          "border border-[#CBD5E1] bg-white text-[#1E3A5F] shadow-sm hover:border-[#1E3A5F] hover:bg-[#E8EEF5] hover:text-[#1E3A5F]",

        secondary:
          "border border-[#E2E8F0] bg-[#E2E8F0] text-[#1E3A5F] shadow-sm hover:border-[#CBD5E1] hover:bg-[#CBD5E1]",

        ghost:
          "text-[#1E3A5F] hover:bg-[#E8EEF5] hover:text-[#1E3A5F]",

        link:
          "text-[#1E3A5F] underline-offset-4 hover:text-[#294D78] hover:underline",
      },

      size: {
        default: "h-10 px-5 py-2 has-[>svg]:px-4",
        sm: "h-9 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-11 rounded-lg px-7 has-[>svg]:px-5",
        icon: "size-10",
      },
    },

    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
