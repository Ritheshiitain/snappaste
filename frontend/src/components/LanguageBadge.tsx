import React from 'react';
import { LANGUAGE_MAP } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface LanguageBadgeProps {
  language: string;
  className?: string;
}

/** Displays a styled language badge (e.g. "JavaScript", "Python") */
const LanguageBadge: React.FC<LanguageBadgeProps> = ({ language, className }) => {
  const label = LANGUAGE_MAP[language] ?? language;
  return (
    <Badge className={className}>
      {label}
    </Badge>
  );
};

export default LanguageBadge;
