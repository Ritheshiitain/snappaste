import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import PasteEditor from '@/components/PasteEditor';
import PageTransition from '@/components/PageTransition';
import { createPaste } from '@/lib/api';
import { useMyPastes } from '@/hooks/useMyPastes';
import { LANGUAGE_MAP, copyToClipboard } from '@/lib/utils';

import GlassSurface from '@/components/GlassSurface';

const EXPIRY_OPTIONS = [
  { value: 'never', label: 'Never expires' },
  { value: '1h',    label: 'Expires in 1 hour' },
  { value: '1d',    label: 'Expires in 1 day' },
  { value: '7d',    label: 'Expires in 7 days' },
] as const;

type ExpiryOption = typeof EXPIRY_OPTIONS[number]['value'];

const Home: React.FC = () => {
  const navigate = useNavigate();
  const { addPaste } = useMyPastes();

  const [themeColor, setThemeColor] = useState<'red' | 'yellow' | 'green'>('green');
  const [content, setContent]   = useState('');
  const [title, setTitle]       = useState('');
  const [language, setLanguage] = useState('plaintext');
  const [expiresIn, setExpiresIn] = useState<ExpiryOption>('never');
  const [loading, setLoading]   = useState(false);

  const handleContentChange = (val: string) => {
    setContent(val);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
  };

  const handleCreate = async () => {
    if (!content.trim()) {
      toast.error('Content cannot be empty');
      return;
    }
    setLoading(true);
    try {
      const paste = await createPaste({
        title: title.trim() || undefined,
        content,
        language,
        expiresIn,
      });
      addPaste({ id: paste.id, ownerToken: paste.ownerToken });
      const url = `${window.location.origin}/paste/${paste.id}`;
      await copyToClipboard(url);
      toast.success('Link copied to clipboard!', { description: url });
      navigate(`/paste/${paste.id}`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: { message?: string } } } })
          ?.response?.data?.error?.message ?? 'Failed to create paste';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Card focus border class based on theme color
  const getCardFocusClass = () => {
    switch (themeColor) {
      case 'red':
        return 'focus-within:border-red-500/80 focus-within:shadow-[0_0_35px_rgba(239,68,68,0.22)]';
      case 'yellow':
        return 'focus-within:border-amber-400/80 focus-within:shadow-[0_0_35px_rgba(251,191,36,0.22)]';
      case 'green':
      default:
        return 'focus-within:border-emerald-500/80 focus-within:shadow-[0_0_35px_rgba(34,197,94,0.18)]';
    }
  };

  // Create Paste Button active class based on theme color
  const getButtonActiveClass = () => {
    switch (themeColor) {
      case 'red':
        return 'min-w-[160px] h-11 bg-gradient-to-r from-red-500 via-rose-500 to-red-600 hover:from-red-400 hover:to-rose-500 text-white font-bold shadow-[0_0_25px_rgba(239,68,68,0.4)] animate-pulse hover:animate-none transition-all duration-300 rounded-xl border-none cursor-pointer';
      case 'yellow':
        return 'min-w-[160px] h-11 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-bold shadow-[0_0_25px_rgba(251,191,36,0.4)] animate-pulse hover:animate-none transition-all duration-300 rounded-xl border-none cursor-pointer';
      case 'green':
      default:
        return 'min-w-[160px] h-11 bg-gradient-to-r from-emerald-500 via-green-500 to-emerald-600 hover:from-emerald-400 hover:to-green-500 text-slate-950 font-bold shadow-[0_0_25px_rgba(34,197,94,0.4)] animate-pulse hover:animate-none transition-all duration-300 rounded-xl border-none cursor-pointer';
    }
  };

  return (
    <PageTransition pageKey="home">
      {/* ── Background Image Layer ───────────────────────────── */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <img
          src="/home-bg.jpg"
          alt="Home Mountain Background"
          className="w-full h-full object-cover object-center filter brightness-[0.95] contrast-[1.05] scale-105"
        />
        {/* Ambient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/40 via-transparent to-slate-950/50" />
      </div>

      {/* ── Editor Section ───────────────────────────────────── */}
      <section className="relative z-10 max-w-5xl mx-auto px-4 pt-32 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <GlassSurface
            width="100%"
            height="auto"
            borderRadius={24}
            borderWidth={0.08}
            brightness={75}
            opacity={0.9}
            blur={14}
            displace={0.5}
            backgroundOpacity={0.2}
            saturation={1.3}
            distortionScale={-180}
            redOffset={0}
            greenOffset={10}
            blueOffset={20}
            mixBlendMode="screen"
            className={`p-6 shadow-[0_20px_60px_rgba(0,0,0,0.3)] relative border border-white/30 transition-all duration-300 ease-out ${getCardFocusClass()}`}
          >
            {/* Unified Top Control Row (Title input + Language dropdown + Expiry dropdown) */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4 relative z-40">
              <input
                id="paste-title"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Title (optional)"
                className="flex-1 h-11 bg-white/15 dark:bg-white/10 border border-white/25 backdrop-blur-md rounded-xl px-3.5 text-sm text-slate-950 font-semibold placeholder:text-slate-700/80 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-200"
                maxLength={200}
                aria-label="Paste title"
              />

              {/* Language selector */}
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-full sm:w-44 h-11 rounded-xl bg-white/15 dark:bg-white/10 border-white/25 backdrop-blur-md text-slate-950 font-semibold px-3.5" id="language-select">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(LANGUAGE_MAP).map(([val, label]) => (
                    <SelectItem key={val} value={val}>{label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Expiry selector */}
              <Select value={expiresIn} onValueChange={(v) => setExpiresIn(v as ExpiryOption)}>
                <SelectTrigger className="w-full sm:w-48 h-11 rounded-xl bg-white/15 dark:bg-white/10 border-white/25 backdrop-blur-md text-slate-950 font-semibold px-3.5" id="expiry-select">
                  <SelectValue placeholder="Expiry" />
                </SelectTrigger>
                <SelectContent>
                  {EXPIRY_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Code editor */}
            <PasteEditor
              value={content}
              onChange={handleContentChange}
              minHeight={420}
              themeColor={themeColor}
              onThemeColorChange={setThemeColor}
            />

            {/* Submit */}
            <div className="flex items-center justify-between mt-4 gap-4">
              <p className="text-xs text-slate-900 font-mono font-semibold">
                {content.length > 0
                  ? `${content.length.toLocaleString()} chars · ${content.split('\n').length} lines`
                  : 'Start typing your snippet…'}
              </p>
              <div className="flex items-center gap-3">
                <Button
                  id="send-strangers-btn"
                  onClick={() => navigate('/strangers', { state: { initialText: content } })}
                  disabled={loading || !content.trim()}
                  size="lg"
                  className={
                    content.trim()
                      ? 'min-w-[160px] h-11 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 hover:from-blue-400 hover:to-indigo-500 text-white font-bold shadow-[0_0_25px_rgba(99,102,241,0.4)] transition-all duration-300 rounded-xl border-none cursor-pointer'
                      : 'min-w-[160px] h-11 bg-slate-900/30 border border-white/20 text-slate-600 rounded-xl cursor-not-allowed opacity-60'
                  }
                >
                  <Globe className="w-4 h-4 mr-2" />
                  Send to Strangers
                </Button>

                <Button
                  id="create-paste-btn"
                  onClick={handleCreate}
                  disabled={loading || !content.trim()}
                  size="lg"
                  className={
                    content.trim()
                      ? getButtonActiveClass()
                      : 'min-w-[160px] h-11 bg-slate-900/30 border border-white/20 text-slate-600 rounded-xl cursor-not-allowed opacity-60'
                  }
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                      Creating…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Create Paste
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </GlassSurface>
        </motion.div>
      </section>
    </PageTransition>
  );
};

export default Home;
