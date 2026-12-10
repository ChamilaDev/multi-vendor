import { motion, type HTMLMotionProps } from "motion/react"

import { inView, reveal } from "@/lib/motion"

/** Below-the-fold section: fades up 28px once when it scrolls into view. */
function Reveal({ ...props }: HTMLMotionProps<"section">) {
  return <motion.section variants={reveal} initial="hidden" whileInView="show" viewport={inView} {...props} />
}

export { Reveal }
