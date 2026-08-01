import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Clipboard, ChevronDown, Hash, ExternalLink, Code2, Layers, Compass, Home as HomeIcon } from 'lucide-react';
import { useMyPastes } from '@/hooks/useMyPastes';
import { motion } from 'framer-motion';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { GlassIcon } from '@/components/GlassIcons';

const Navbar: React.FC = () => {
  const { myPastes } = useMyPastes();
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  const isVintage = currentPath === '/strangers';
  
  // Determine active tab
  let activeTab = 'home';
  if (currentPath === '/browse') {
    activeTab = 'browse';
  } else if (currentPath === '/strangers') {
    activeTab = 'strangers';
  } else if (currentPath !== '/') {
    activeTab = 'mypastes';
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-40">
      <div className="mx-4 mt-3">
        <div className={`rounded-full px-6 py-2.5 flex items-center justify-between max-w-6xl mx-auto transition-all relative backdrop-blur-2xl border ${
          isVintage ? 'bg-[#FCF9F2]/90 border-[#EBE3D3] shadow-md text-[#8C6D3D]' : 'bg-white/10 dark:bg-white/5 border-white/20 shadow-[0_8px_32px_rgba(0,0,0,0.1)]'
        }`}>
          {/* Logo (Left corner) */}
          <div className="flex-grow flex-1 flex justify-start z-10">
            <Link
              to="/"
              className="flex items-center gap-2.5 group"
              aria-label="SnapPaste Home"
            >
              <div className="group-hover:scale-105 transition-transform duration-200">
                <GlassIcon icon={<Code2 className="w-3.5 h-3.5 text-white" />} color="blue" size="sm" />
              </div>
              <span className={`font-heading font-bold text-lg tracking-tight drop-shadow-md ${
                isVintage ? 'text-[#8C6D3D]' : 'text-white'
              }`}>
                Snap<span className={isVintage ? 'text-[#A38550]' : 'text-emerald-400'}>Paste</span>
              </span>
            </Link>
          </div>

          {/* Centered Nav links (iOS Segmented Control Layout) */}
          <div className="absolute left-1/2 -translate-x-1/2 flex items-center z-20">
            <div className={`flex items-center gap-1.5 p-1 rounded-xl border transition-all backdrop-blur-xl ${
              isVintage
                ? 'bg-[#EADBBF]/20 border-[#C4B18C]/30'
                : 'bg-white/10 dark:bg-white/5 border-white/20 dark:border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.12)]'
            }`}>
              {/* Home Link */}
              <Link
                to="/"
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm transition-all duration-300 cursor-pointer relative ${
                  activeTab === 'home'
                    ? isVintage ? 'text-[#8C6D3D] font-semibold' : 'text-slate-950 font-bold drop-shadow-sm'
                    : isVintage ? 'text-[#8C6D3D]/60 hover:text-[#8C6D3D]' : 'text-slate-800 font-semibold hover:text-slate-950 drop-shadow-sm'
                }`}
              >
                {activeTab === 'home' && (
                  <motion.div
                    layoutId="header-active-pill"
                    className={`absolute inset-0 rounded-lg shadow-sm -z-0 ${
                      isVintage
                        ? 'bg-[#FCF9F2] border border-[#C4B18C]/40 shadow-sm'
                        : 'bg-white/20 border border-white/30 dark:border-white/20 shadow-lg backdrop-blur-md'
                    }`}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <GlassIcon icon={<HomeIcon className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />} color="blue" isActive={activeTab === 'home'} size="sm" className="relative z-10" />
                <span className="relative z-10">Home</span>
              </Link>

              {/* Browse Link */}
              <Link
                to="/browse"
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm transition-all duration-300 cursor-pointer relative ${
                  activeTab === 'browse'
                    ? isVintage ? 'text-[#8C6D3D] font-semibold' : 'text-slate-950 font-bold drop-shadow-sm'
                    : isVintage ? 'text-[#8C6D3D]/60 hover:text-[#8C6D3D]' : 'text-slate-800 font-semibold hover:text-slate-950 drop-shadow-sm'
                }`}
              >
                {activeTab === 'browse' && (
                  <motion.div
                    layoutId="header-active-pill"
                    className={`absolute inset-0 rounded-lg shadow-sm -z-0 ${
                      isVintage
                        ? 'bg-[#FCF9F2] border border-[#C4B18C]/40 shadow-sm'
                        : 'bg-white/20 border border-white/30 dark:border-white/20 shadow-lg backdrop-blur-md'
                    }`}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <GlassIcon icon={<Layers className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />} color="purple" isActive={activeTab === 'browse'} size="sm" className="relative z-10" />
                <span className="relative z-10">Browse</span>
              </Link>

              {/* Strangers Link */}
              <Link
                to="/strangers"
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm transition-all duration-300 cursor-pointer relative ${
                  activeTab === 'strangers'
                    ? isVintage ? 'text-[#A38550] font-bold' : 'text-slate-950 font-bold drop-shadow-sm'
                    : isVintage ? 'text-[#8C6D3D]/60 hover:text-[#8C6D3D]' : 'text-slate-800 font-semibold hover:text-slate-950 drop-shadow-sm'
                }`}
              >
                {activeTab === 'strangers' && (
                  <motion.div
                    layoutId="header-active-pill"
                    className={`absolute inset-0 rounded-lg shadow-sm -z-0 ${
                      isVintage
                        ? 'bg-[#FCF9F2] border border-[#C4B18C]/40 shadow-sm'
                        : 'bg-white/20 border border-white/30 dark:border-white/20 shadow-lg backdrop-blur-md'
                    }`}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <GlassIcon icon={<Compass className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />} color="emerald" isActive={activeTab === 'strangers'} size="sm" className="relative z-10" />
                <span className="relative z-10">Strangers Map</span>
              </Link>

              {/* My Pastes dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm transition-all duration-300 cursor-pointer outline-none relative ${
                      activeTab === 'mypastes'
                        ? isVintage ? 'text-[#8C6D3D] font-semibold' : 'text-slate-950 font-bold drop-shadow-sm'
                        : isVintage ? 'text-[#8C6D3D]/60 hover:text-[#8C6D3D]' : 'text-slate-800 font-semibold hover:text-slate-950 drop-shadow-sm'
                    }`}
                    id="my-pastes-menu-button"
                  >
                    {activeTab === 'mypastes' && (
                      <motion.div
                        layoutId="header-active-pill"
                        className={`absolute inset-0 rounded-lg shadow-sm -z-0 ${
                          isVintage
                            ? 'bg-[#FCF9F2] border border-[#C4B18C]/40 shadow-sm'
                            : 'bg-white/20 border border-white/30 dark:border-white/20 shadow-lg backdrop-blur-md'
                        }`}
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <GlassIcon icon={<Clipboard className="w-3.5 h-3.5 text-white" strokeWidth={2.2} />} color="orange" isActive={activeTab === 'mypastes'} size="sm" className="relative z-10" />
                    <span className="relative z-10">My Pastes</span>
                    {myPastes.length > 0 && (
                      <span className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold relative z-10 ${
                        isVintage ? 'bg-[#A38550]/20 text-[#A38550]' : 'bg-emerald-500/20 text-emerald-400'
                      }`}>
                        {myPastes.length > 9 ? '9+' : myPastes.length}
                      </span>
                    )}
                    <ChevronDown className="w-3.5 h-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180 relative z-10" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent className="w-72 mt-2 z-50" align="end">
                  {myPastes.length === 0 ? (
                    <div className="px-4 py-6 text-center">
                      <Hash className="w-6 h-6 text-brand-muted mx-auto mb-2" />
                      <p className="text-sm text-brand-muted">No pastes yet.</p>
                      <p className="text-xs text-brand-muted/60 mt-1">Create one to see it here.</p>
                    </div>
                  ) : (
                    <>
                      <DropdownMenuLabel>Recent Pastes</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {myPastes.slice(0, 8).map((p) => (
                        <DropdownMenuItem
                          key={p.id}
                          onClick={() => navigate(`/paste/${p.id}`)}
                        >
                          <span className="font-mono text-xs truncate flex-1">{p.id}</span>
                          <ExternalLink className="w-3 h-3 ml-2 shrink-0 text-brand-muted/50" />
                        </DropdownMenuItem>
                      ))}
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Right Placeholder to balance flex (Right corner) */}
          <div className="flex-grow flex-1 flex justify-end opacity-0 pointer-events-none z-10 select-none">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8"></div>
              <span className="font-heading font-bold text-lg">SnapPaste</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
