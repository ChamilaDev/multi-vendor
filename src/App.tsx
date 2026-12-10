import { LucideProvider } from 'lucide-react'
import { MotionConfig } from 'motion/react'
import { RouterProvider } from 'react-router-dom'

import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { router } from '@/routes'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LucideProvider strokeWidth={1.7}>
        <TooltipProvider delayDuration={300}>
          <RouterProvider router={router} />
          <Toaster position="bottom-center" />
        </TooltipProvider>
      </LucideProvider>
    </MotionConfig>
  )
}
