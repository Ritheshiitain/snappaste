import React from 'react';
import { motion } from 'framer-motion';

interface PageTransitionProps {
  children: React.ReactNode;
  /** Unique key — changes trigger the transition */
  pageKey: string;
}

const variants = {
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

/** Wraps a page in a Framer Motion fade+slide transition */
const PageTransition: React.FC<PageTransitionProps> = ({ children, pageKey }) => (
  <motion.div
    key={pageKey}
    variants={variants}
    initial="initial"
    animate="animate"
    exit="exit"
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);

export default PageTransition;
