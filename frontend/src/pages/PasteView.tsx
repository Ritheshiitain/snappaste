import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Copy, FileText, Eye, Calendar, ArrowLeft, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import SyntaxView from '@/components/SyntaxView';
import LanguageBadge from '@/components/LanguageBadge';
import DeleteDialog from '@/components/DeleteDialog';
import PageTransition from '@/components/PageTransition';
import { usePaste } from '@/hooks/usePaste';
import { useMyPastes } from '@/hooks/useMyPastes';
import { formatDate, formatViews, copyToClipboard } from '@/lib/utils';
import Prism from '@/components/Prism';
import GlassSurface from '@/components/GlassSurface';

/* ── Skeleton ────────────────────────────────────────────── */
const PasteViewSkeleton: React.FC = () => (
  <div className="max-w-5xl mx-auto px-4 pt-28 pb-16 animate-pulse">
    <div className="skeleton h-8 w-64 mb-3 rounded-lg" />
    <div className="skeleton h-4 w-48 mb-8 rounded" />
    <div className="glass-card h-96 rounded-xl" />
  </div>
);

/* ── Not Found / Expired ─────────────────────────────────── */
const PasteNotFound: React.FC<{ error: string }> = ({ error }) => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-4">
      <div className="mb-6 w-20 h-20 rounded-2xl bg-brand-card border border-brand-border flex items-center justify-center">
        <AlertTriangle className="w-9 h-9 text-brand-muted" />
      </div>
      <h1 className="font-heading text-3xl font-bold text-brand-text mb-2">Paste Not Found</h1>
      <p className="text-brand-muted max-w-xs mb-8">{error}</p>
      <Button onClick={() => navigate('/')} variant="outline" id="go-home-btn">
        <ArrowLeft className="w-4 h-4 mr-1" />
        Back to Home
      </Button>
    </div>
  );
};

/* ── Main Component ──────────────────────────────────────── */
const PasteView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { paste, loading, error } = usePaste(id);
  const { getToken, removePaste } = useMyPastes();

  if (loading) return <PasteViewSkeleton />;
  if (error || !paste) return <PasteNotFound error={error ?? 'Paste does not exist or has expired.'} />;

  const ownerToken = getToken(paste.id);
  const pasteUrl = `${window.location.origin}/paste/${paste.id}`;

  const handleCopyLink = async () => {
    const ok = await copyToClipboard(pasteUrl);
    if (ok) toast.success('Link copied!');
    else toast.error('Failed to copy');
  };

  const handleCopyRaw = async () => {
    const ok = await copyToClipboard(paste.content);
    if (ok) toast.success('Content copied!');
    else toast.error('Failed to copy');
  };

  const handleDeleted = () => {
    removePaste(paste.id);
    navigate('/');
  };

  return (
    <PageTransition pageKey={`paste-${paste.id}`}>
      {/* ── Background Prism Layer ───────────────────────────── */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <Prism
          animationType="rotate"
          timeScale={0.5}
          height={3.5}
          baseWidth={5.5}
          scale={3.6}
          hueShift={0}
          colorFrequency={1}
          noise={0}
          glow={1}
        />
        {/* Ambient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/50" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-28 pb-20">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-1.5 text-sm text-brand-muted hover:text-brand-text mb-6 transition-colors duration-200 cursor-pointer"
          id="back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-heading text-2xl md:text-3xl font-bold text-brand-text mb-2">
                {paste.title ?? 'Untitled Paste'}
              </h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-brand-muted">
                <LanguageBadge language={paste.language} />
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(paste.createdAt)}
                </span>
                <span className="flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {formatViews(paste.views)} {paste.views === 1 ? 'view' : 'views'}
                </span>
                {paste.expiresAt && (
                  <span className="text-yellow-500/80 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    Expires {formatDate(paste.expiresAt)}
                  </span>
                )}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2 flex-wrap">
              <Button variant="outline" size="sm" onClick={handleCopyLink} id="copy-link-btn">
                <Copy className="w-3.5 h-3.5 mr-1" />
                Copy link
              </Button>
              <Button variant="outline" size="sm" onClick={handleCopyRaw} id="copy-raw-btn">
                <FileText className="w-3.5 h-3.5 mr-1" />
                Copy raw
              </Button>
              {ownerToken && (
                <DeleteDialog
                  pasteId={paste.id}
                  ownerToken={ownerToken}
                  onDeleted={handleDeleted}
                />
              )}
            </div>
          </div>
        </motion.div>

        {/* Code view */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <GlassSurface
            width="100%"
            height="auto"
            borderRadius={20}
            borderWidth={0.07}
            brightness={50}
            opacity={0.92}
            blur={10}
            displace={0.5}
            backgroundOpacity={0.15}
            saturation={1.2}
            distortionScale={-160}
            redOffset={0}
            greenOffset={10}
            blueOffset={20}
            mixBlendMode="screen"
            className="overflow-hidden border border-slate-700/60 shadow-[0_16px_40px_rgba(0,0,0,0.5)]"
          >
            {/* Top chrome bar */}
            <div className="flex items-center gap-2 px-4 py-2.5 border-b border-white/20 bg-white/10 backdrop-blur-sm w-full">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <div className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="text-xs text-slate-800 font-bold font-mono ml-2">
                {paste.content.split('\n').length} lines · {paste.content.length.toLocaleString()} chars
              </span>
            </div>

            <SyntaxView code={paste.content} language={paste.language} />
          </GlassSurface>
        </motion.div>
      </div>
    </PageTransition>
  );
};

export default PasteView;
