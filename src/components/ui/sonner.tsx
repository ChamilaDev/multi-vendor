import type * as React from "react"
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { Toaster as Sonner, type ToasterProps } from "sonner"

// Light only. Ink toast on paper, matching the design.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-[18px] text-green-soft" />,
        info: <InfoIcon className="size-[18px]" />,
        warning: <TriangleAlertIcon className="size-[18px] text-amber-soft" />,
        error: <OctagonXIcon className="size-[18px] text-red-soft" />,
        loading: <Loader2Icon className="size-[18px] animate-spin" />,
      }}
      toastOptions={{
        classNames: {
          toast: "!font-sans !text-[14px] !font-medium !gap-2.5 !px-4 !py-3",
          description: "!text-white/70",
          actionButton: "!bg-surface !text-ink !font-semibold !rounded-md",
        },
      }}
      style={
        {
          "--normal-bg": "var(--ink)",
          "--normal-text": "#fff",
          "--normal-border": "var(--ink)",
          "--border-radius": "12px",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
