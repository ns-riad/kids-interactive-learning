import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { TopBar } from './TopBar'

/** Standard page frame: top bar + animated content area. */
export function Page({
  title,
  backTo,
  children,
  className = 'pb-10',
}: {
  title?: string
  backTo?: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={`min-h-dvh ${className}`}>
      <TopBar title={title} backTo={backTo} />
      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto w-full max-w-5xl px-3 sm:px-6"
      >
        {children}
      </motion.main>
    </div>
  )
}
