import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { cn } from '../utils/cn';

interface MirrorWidgetCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

/**
 * Spatial glass container for peripheral smart mirror widgets.
 * Uses optical blur-in/blur-out transitions so information feels projected behind glass.
 */
export function MirrorWidgetCard({ children, className, delay = 0 }: MirrorWidgetCardProps) {
  return (
    <motion.section
      layout
      initial={{ opacity: 0, y: 12, filter: 'blur(10px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -8, filter: 'blur(10px)' }}
      transition={{
        duration: 0.45,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={cn('mirror-glass pointer-events-auto rounded-3xl p-4 sm:p-5', className)}
    >
      {children}
    </motion.section>
  );
}