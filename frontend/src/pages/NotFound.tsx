import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home } from 'lucide-react';

const NotFound: React.FC = () => (
  <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
    <p className="font-mono text-brand-accent text-sm mb-4">404</p>
    <h1 className="font-heading text-4xl font-bold text-brand-text mb-3">Page Not Found</h1>
    <p className="text-brand-muted max-w-xs mb-8">
      The page you&apos;re looking for doesn&apos;t exist.
    </p>
    <Button asChild id="not-found-home-btn">
      <Link to="/">
        <Home className="w-4 h-4 mr-2" />
        Back to Home
      </Link>
    </Button>
  </div>
);

export default NotFound;
