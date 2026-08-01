import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Layers, ChevronLeft, ChevronRight, RefreshCw, LayoutGrid, Eye, Clock, Code2, Sparkles, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import PasteCard from '@/components/PasteCard';
import PageTransition from '@/components/PageTransition';
import { usePastes } from '@/hooks/usePastes';
import CardSwap, { Card } from '@/components/CardSwap';
import ImageTrail from '@/components/ImageTrail';
import CursorRevealBackground from '@/components/CursorRevealBackground';
import LanguageBadge from '@/components/LanguageBadge';
import { timeAgo, formatViews } from '@/lib/utils';

const LIMIT = 12;

/* ── Grid skeleton ────────────────────────────────────────── */
const BrowseSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
    {Array.from({ length: 6 }).map((_, i) => (
      <div key={i} className="skeleton h-52 rounded-xl" />
    ))}
  </div>
);

const Browse: React.FC = () => {
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<'stack' | 'trail' | 'grid'>('stack');
  const { pastes, meta, loading, error } = usePastes(page, LIMIT);

  return (
    <PageTransition pageKey="browse">
      {/* ── Dynamic Cursor Reveal Background Layer ───────────────────────────── */}
      <CursorRevealBackground
        baseImage="/browse-bg.jpg"
        revealImage="/browse-reveal.png"
      />

      <div className="relative z-10 max-w-6xl mx-auto px-4 pt-28 pb-20">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-9 h-9 rounded-xl bg-brand-accent/10 border border-brand-accent/20 flex items-center justify-center">
                <Layers className="w-4 h-4 text-brand-accent" />
              </div>
              <h1 className="font-heading text-3xl font-bold text-brand-text">Browse Pastes</h1>
            </div>
            <p className="text-brand-muted ml-12 text-sm">
              {meta ? (
                <>
                  {meta.total.toLocaleString()} public pastes · page {page} of {meta.totalPages}
                </>
              ) : (
                'Recent public snippets'
              )}
            </p>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900/80 border border-slate-800 self-start sm:self-auto">
            <button
              onClick={() => setViewMode('stack')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                viewMode === 'stack'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              3D Card Swap
            </button>
            <button
              onClick={() => setViewMode('trail')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                viewMode === 'trail'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              Image Trail
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Grid View
            </button>
          </div>
        </motion.div>

        {/* Error state */}
        {error && (
          <div className="glass-card p-8 text-center mb-8">
            <p className="text-brand-muted mb-4">{error}</p>
            <Button variant="outline" onClick={() => setPage(1)} id="retry-browse-btn">
              <RefreshCw className="w-4 h-4 mr-2" />
              Retry
            </Button>
          </div>
        )}

        {/* Main Content */}
        {loading ? (
          <BrowseSkeleton />
        ) : pastes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-16 text-center"
          >
            <Layers className="w-10 h-10 text-brand-muted mx-auto mb-4 opacity-50" />
            <p className="text-brand-muted text-lg font-medium">No pastes yet</p>
            <p className="text-brand-muted/60 text-sm mt-1">Be the first to create one!</p>
          </motion.div>
        ) : viewMode === 'stack' ? (
          /* 3D CardSwap View */
          <div className="flex flex-col items-center justify-center py-8 min-h-[480px]">
            <CardSwap
              width={480}
              height={260}
              cardDistance={45}
              verticalDistance={40}
              delay={4000}
              pauseOnHover={true}
              skewAmount={4}
              easing="elastic"
            >
              {pastes.map((paste) => (
                <Card
                  key={paste.id}
                  className="border border-white/30 bg-white/20 dark:bg-white/15 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] overflow-hidden hover:border-emerald-500/80 transition-all rounded-2xl"
                >
                  <Link to={`/paste/${paste.id}`} className="block p-5 h-full flex flex-col justify-between group">
                    <div>
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <Code2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          <h3 className="font-heading font-bold text-slate-950 truncate group-hover:text-emerald-600 transition-colors">
                            {paste.title || 'Untitled Paste'}
                          </h3>
                        </div>
                        <LanguageBadge language={paste.language} />
                      </div>

                      {/* Code snippet */}
                      <div className="bg-white/30 dark:bg-white/20 border border-white/30 rounded-lg p-3 overflow-hidden backdrop-blur-md">
                        <pre className="font-mono text-xs text-slate-950 font-medium leading-5 line-clamp-3 whitespace-pre-wrap break-all">
                          {paste.snippet || <span className="italic text-slate-500">(empty)</span>}
                        </pre>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between text-xs text-slate-800 font-semibold pt-3 border-t border-white/20">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-700" />
                        {timeAgo(paste.createdAt)}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-emerald-700 dark:text-emerald-400 font-bold">
                        <Eye className="w-3.5 h-3.5" />
                        {formatViews(paste.views)} views
                      </span>
                    </div>
                  </Link>
                </Card>
              ))}
            </CardSwap>
            <p className="text-xs text-slate-700 dark:text-slate-300 font-mono mt-6 font-semibold bg-white/10 px-4 py-2 rounded-full border border-white/20 backdrop-blur-md shadow-sm">
              ✨ Scroll mouse wheel / swipe touchpad to cycle cards · Click card to view code
            </p>
          </div>
        ) : viewMode === 'trail' ? (
          /* Interactive ImageTrail View */
          <div className="relative w-full h-[540px] rounded-2xl border border-white/20 bg-slate-950/60 backdrop-blur-xl overflow-hidden shadow-2xl flex flex-col justify-between p-6">
            <div className="absolute inset-0 z-10">
              <ImageTrail
                items={pastes.map((p) => ({
                  id: p.id,
                  title: p.title || 'Untitled Paste',
                  language: p.language,
                  snippet: p.snippet,
                  views: p.views,
                }))}
                variant={1}
                duration={2.5}
                threshold={65}
                showConnectingLines={true}
              />
            </div>
            <div className="relative z-20 pointer-events-none flex justify-between items-start">
              <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/80 px-3 py-1.5 rounded-lg border border-emerald-500/30 shadow-md">
                Interactive Cursor Trail Stage
              </span>
              <span className="text-xs font-mono text-slate-300 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 shadow-md">
                Connected by distance lines
              </span>
            </div>
            <div className="relative z-20 pointer-events-none flex justify-center">
              <p className="text-xs text-slate-200 font-mono font-semibold bg-slate-900/90 px-4 py-2 rounded-full border border-white/20 backdrop-blur-md shadow-lg text-center">
                ✨ Move mouse cursor across this stage to spawn trail cards connected by laser distance lines!
              </p>
            </div>
          </div>
        ) : (
          /* Grid View */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {pastes.map((paste, i) => (
              <PasteCard key={paste.id} paste={paste} index={i} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta && meta.totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-center gap-3 mt-10"
          >
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1 || loading}
              id="prev-page-btn"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </Button>

            <div className="flex items-center gap-2">
              {Array.from({ length: Math.min(meta.totalPages, 7) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`w-8 h-8 rounded-lg text-sm font-mono transition-all duration-200 cursor-pointer ${
                      pageNum === page
                        ? 'bg-brand-accent text-brand-bg font-bold'
                        : 'text-brand-muted hover:text-brand-text hover:bg-brand-card'
                    }`}
                    id={`page-btn-${pageNum}`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {meta.totalPages > 7 && <span className="text-brand-muted">…</span>}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
              disabled={page === meta.totalPages || loading}
              id="next-page-btn"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          </motion.div>
        )}
      </div>
    </PageTransition>
  );
};

export default Browse;
