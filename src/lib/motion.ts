// Shared motion presets for motion/react. Copy to src/lib/motion.ts.
// Wrap the app in <MotionConfig reducedMotion="user">. Animate transform and opacity only.
export const ease = [0.2, 0.8, 0.2, 1] as const;

/** Sections and headings: fade up 16px */
export const rise = {
  hidden: { opacity: 0, y: 16 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, ease, delay } }),
};

/** Below-the-fold reveal: use with whileInView="show" viewport={inView} */
export const reveal = { hidden: { opacity: 0, y: 28 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease } } };
export const inView = { once: true, margin: "0px 0px -12% 0px" } as const;

/** Product grids: children stagger 50 ms */
export const stagger = (step = 0.05) => ({ hidden: {}, show: { transition: { staggerChildren: step } } });

/** Add-to-cart button ⇄ stepper, toasts, "Added" state */
export const pop = {
  hidden: { opacity: 0, scale: 0.94 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.3, ease } },
  exit: { opacity: 0, scale: 0.94, transition: { duration: 0.15 } },
};

/** Header cart badge: animate={{ scale: [1, 1.35, 1] }} keyed on the bump counter */
export const bump = { scale: [1, 1.35, 1], transition: { duration: 0.45, ease } };

/** Mega menu */
export const drop = { hidden: { opacity: 0, y: -8 }, show: { opacity: 1, y: 0, transition: { duration: 0.3, ease } }, exit: { opacity: 0, y: -6, transition: { duration: 0.15 } } };

/** Hero floating photos (pass the card's resting rotation) */
export const float = (rotate: number, duration = 7, delay = 0) => ({
  animate: { y: [0, -10, 0], rotate: [rotate, rotate + 0.6, rotate] },
  transition: { duration, delay, repeat: Infinity, ease: "easeInOut" as const },
});

/** Card hover */
export const lift = { whileHover: { y: -3 }, transition: { duration: 0.3, ease } };

/** Countdown digit: key the span on the value */
export const tick = { initial: { y: "-60%", opacity: 0 }, animate: { y: 0, opacity: 1 }, transition: { duration: 0.35, ease } };

/** SVG line draw (hero underline, success check): pathLength 0 → 1 */
export const draw = (delay = 0.6) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 1.1, ease, delay } });
