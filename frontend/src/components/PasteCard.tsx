import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Eye, Clock, Code2 } from 'lucide-react';
import { type PasteListItem } from '@/lib/api';
import { timeAgo, formatViews } from '@/lib/utils';
import LanguageBadge from '@/components/LanguageBadge';

interface PasteCardProps {
  paste: PasteListItem;
  index?: number;
}

const PasteCard: React.FC<PasteCardProps> = ({ paste, index = 0 }) => {
  const title = paste.title ?? 'Untitled Paste';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
    >
      <Link
        to={`/paste/${paste.id}`}
        className="block glass-card p-5 cursor-pointer group hover:border-brand-accent/40 transition-all duration-200"
        aria-label={`View paste: ${title}`}
      >
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Code2 className="w-4 h-4 text-brand-accent shrink-0" />
            <h3 className="font-heading font-semibold text-brand-text truncate group-hover:text-brand-accent transition-colors duration-200">
              {title}
            </h3>
          </div>
          <LanguageBadge language={paste.language} />
        </div>

        {/* Code snippet */}
        <div className="bg-black/20 rounded-lg p-3 mb-3 overflow-hidden">
          <pre className="font-mono text-xs text-brand-muted leading-5 line-clamp-4 whitespace-pre-wrap break-all">
            {paste.snippet || <span className="italic opacity-50">(empty)</span>}
          </pre>
        </div>

        {/* Footer meta */}
        <div className="flex items-center gap-4 text-xs text-brand-muted/60">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {timeAgo(paste.createdAt)}
          </span>
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" />
            {formatViews(paste.views)} {paste.views === 1 ? 'view' : 'views'}
          </span>
          {paste.expiresAt && (
            <span className="ml-auto text-yellow-500/70">
              expires {timeAgo(paste.expiresAt)}
            </span>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

export default PasteCard;
