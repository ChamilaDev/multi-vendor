import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

// DESIGN.md: 38×22, green when on. Radix renders role="switch".
function Switch({
  className,
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer items-center rounded-full bg-line-2 p-0 transition-colors duration-200 outline-none disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-green",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4 translate-x-[3px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.2)] transition-transform duration-250 ease-[cubic-bezier(.2,.8,.2,1)] data-[state=checked]:translate-x-[19px]"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
