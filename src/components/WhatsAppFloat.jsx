import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { waLink, generalMessage } from '../lib/whatsapp';
import { WhatsAppIcon } from './ui';

export default function WhatsAppFloat() {
  const [show, setShow] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShow(true), 1200);
    const t2 = setTimeout(() => setHint(true), 4500);
    const t3 = setTimeout(() => setHint(false), 10500);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="wa-float"
          initial={{ opacity: 0, scale: 0.5, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
        >
          <AnimatePresence>
            {hint && (
              <motion.span
                className="wa-hint"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
              >
                Have an idea? Let’s chat ♡
              </motion.span>
            )}
          </AnimatePresence>
          <a
            className="wa-float-btn"
            href={waLink(generalMessage())}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            onMouseEnter={() => setHint(true)}
            onMouseLeave={() => setHint(false)}
          >
            <span className="wa-pulse" aria-hidden="true" />
            <WhatsAppIcon size={28} />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
