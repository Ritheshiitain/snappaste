import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Heart,
  Bookmark,
  MessageSquare,
  RotateCw,
  PenTool,
  Send,
  Loader2,
  Check,
} from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

interface MapMessage {
  id: string;
  message: string;
  cardStyle: string;
  emoji: string;
  createdAt: string;
}

export default function StrangersSpace() {
  const location = useLocation();
  const [mode, setMode] = useState<'write' | 'read'>('write');
  const [messageText, setMessageText] = useState(location.state?.initialText || '');
  const [currentReceived, setCurrentReceived] = useState<MapMessage | null>(null);
  
  // States
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendingStatus, setSendingStatus] = useState<'idle' | 'animating' | 'done'>('idle');
  const [videoError, setVideoError] = useState(false);

  // Change page font and color palette upon mount
  useEffect(() => {
    // Inject font & change background color specifically for this page
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Crimson+Text:ital,wght@0,400;0,600;1,400&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);

    // Apply classes for cream/vintage theme
    document.body.style.backgroundColor = '#F9F5EA';
    document.body.style.backgroundImage = 'none';

    return () => {
      document.head.removeChild(link);
      document.body.style.backgroundColor = '';
      document.body.style.backgroundImage = '';
    };
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) {
      toast.error('Please write a message.');
      return;
    }

    setVideoError(false);
    setSubmitting(true);
    try {
      // Post to our map-messages API (latitude and longitude are optional/ignored now)
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      await axios.post(`${apiUrl}/map-messages`, {
        message: messageText,
        cardStyle: 'cream-gold',
        emoji: '✉️',
        lat: 0,
        lng: 0,
      });

      // Play mailbox/envelope folding animation
      setSendingStatus('animating');

      setTimeout(() => {
        setSendingStatus('done');
        setTimeout(() => {
          setSendingStatus('idle');
          setMessageText('');
          toast.success('Your message has been sent to random strangers!');
        }, 800);
      }, 3500);

    } catch (err) {
      console.error(err);
      toast.error('Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  const fetchRandomMessage = async () => {
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
      const res = await axios.get(`${apiUrl}/map-messages/random`);
      if (res.data) {
        setCurrentReceived(res.data);
      } else {
        // Fallback default message
        setCurrentReceived({
          id: 'default',
          message: 'May your day be filled with unexpected magic, warmth, and kindness. ✨ Keep shining!',
          cardStyle: 'cream-gold',
          emoji: '✉️',
          createdAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch a message from strangers.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch initial random message when switching to read mode
  useEffect(() => {
    if (mode === 'read') {
      fetchRandomMessage();
    }
  }, [mode]);

  return (
    <div className="pt-24 min-h-screen pb-16 px-4 flex flex-col items-center justify-center font-serif text-[#8C6D3D] relative overflow-hidden select-none">
      
      {/* Top Decoration flourish */}
      <div className="w-full flex justify-center mb-8">
        <div className="relative flex items-center justify-center text-[#A38550]">
          <svg fill="none" height="40" viewBox="0 0 220 40" width="220">
            <path d="M110 30 C100 30 90 10 70 10 C50 10 30 20 10 20" stroke="currentColor" strokeWidth="0.8"></path>
            <path d="M110 30 C120 30 130 10 150 10 C170 10 190 20 210 20" stroke="currentColor" strokeWidth="0.8"></path>
            <circle cx="10" cy="20" fill="currentColor" r="1.5"></circle>
            <circle cx="210" cy="20" fill="currentColor" r="1.5"></circle>
            <path d="M110 5 C115 15 125 25 110 35 C95 25 105 15 110 5" stroke="currentColor" strokeWidth="0.8"></path>
            <path d="M95 18 C100 22 105 25 110 25 C115 25 120 22 125 18" stroke="currentColor" strokeWidth="0.8"></path>
            <path d="M102 12 C105 15 108 17 110 17 C112 17 115 15 118 12" stroke="currentColor" strokeWidth="0.8"></path>
          </svg>
        </div>
      </div>

      {/* Main Central Card */}
      <div className="relative w-full max-w-[360px] aspect-[1/1.45] bg-[#FCF9F2] rounded-2xl shadow-[0_12px_36px_rgba(163,133,80,0.15)] border border-[#EBE3D3] p-8 flex flex-col justify-between mb-8 overflow-hidden">
        
        {/* Inner Border Frame */}
        <div className="absolute inset-3 border border-[#A38550]/20 rounded-lg pointer-events-none" />

        {/* Ornate Corner filigrees */}
        {/* Top Left */}
        <svg className="absolute w-[44px] h-[44px] stroke-[#A38550]/70 stroke-[0.8] fill-none top-[16px] left-[16px]" viewBox="0 0 50 50">
          <path d="M5,25 Q5,5 25,5 M5,15 Q15,15 15,5 M10,35 Q10,10 35,10 M2,2 Q2,20 15,20 Q20,10 35,5"></path>
          <circle cx="5" cy="5" fill="currentColor" r="1"></circle>
        </svg>
        {/* Top Right */}
        <svg className="absolute w-[44px] h-[44px] stroke-[#A38550]/70 stroke-[0.8] fill-none top-[16px] right-[16px] transform scale-x-[-1]" viewBox="0 0 50 50">
          <path d="M5,25 Q5,5 25,5 M5,15 Q15,15 15,5 M10,35 Q10,10 35,10 M2,2 Q2,20 15,20 Q20,10 35,5"></path>
          <circle cx="5" cy="5" fill="currentColor" r="1"></circle>
        </svg>
        {/* Bottom Left */}
        <svg className="absolute w-[44px] h-[44px] stroke-[#A38550]/70 stroke-[0.8] fill-none bottom-[16px] left-[16px] transform scale-y-[-1]" viewBox="0 0 50 50">
          <path d="M5,25 Q5,5 25,5 M5,15 Q15,15 15,5 M10,35 Q10,10 35,10 M2,2 Q2,20 15,20 Q20,10 35,5"></path>
          <circle cx="5" cy="5" fill="currentColor" r="1"></circle>
        </svg>
        {/* Bottom Right */}
        <svg className="absolute w-[44px] h-[44px] stroke-[#A38550]/70 stroke-[0.8] fill-none bottom-[16px] right-[16px] transform scale-[-1]" viewBox="0 0 50 50">
          <path d="M5,25 Q5,5 25,5 M5,15 Q15,15 15,5 M10,35 Q10,10 35,10 M2,2 Q2,20 15,20 Q20,10 35,5"></path>
          <circle cx="5" cy="5" fill="currentColor" r="1"></circle>
        </svg>

        {/* Card Header Icon */}
        <div className="flex justify-center mt-6 z-10 text-[#7D6336]">
          <svg fill="none" height="42" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.8" viewBox="0 0 24 24" width="42">
            <path d="M12 5.5 C12 5.5 11 3.5 9 3.5 C7 3.5 6 5 6 6.5 C6 9 9 11 12 13 C15 11 18 9 18 6.5 C18 5 17 3.5 15 3.5 C13 3.5 12 5.5 12 5.5Z"></path>
            <path d="M10 14 L8 16 L6 14"></path>
            <path d="M14 14 L16 16 L18 14"></path>
            <path d="M9 17 C9 17 10 18.5 12 18.5 C14 18.5 15 17 15 17"></path>
            <path d="M10.5 16 L13.5 16"></path>
            <path d="M11 17.5 L13 17.5"></path>
            <path d="M8.5 15.5 L10 17"></path>
            <path d="M15.5 15.5 L14 17"></path>
          </svg>
        </div>

        {/* Card Body - Content changes depending on mode */}
        <div className="flex-grow flex flex-col justify-center items-center px-2 z-10">
          <AnimatePresence mode="wait">
            {mode === 'write' ? (
              <motion.div
                key="write"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="w-full h-full flex flex-col"
              >
                <textarea
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  maxLength={280}
                  placeholder="Write your message of kindness here..."
                  className="w-full flex-grow bg-transparent border-none focus:ring-0 text-center text-lg italic leading-relaxed placeholder-[#A38550]/50 resize-none font-serif text-[#8C6D3D] outline-none mt-2"
                />
                <div className="text-center text-xs opacity-50 font-sans mt-2">
                  {messageText.length}/280 chars
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="read"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full flex flex-col items-center justify-center py-4"
              >
                {loading ? (
                  <Loader2 className="w-8 h-8 animate-spin text-[#A38550]/60" />
                ) : (
                  <>
                    <p className="text-center text-lg italic leading-relaxed text-[#8C6D3D] px-2 font-serif">
                      "{currentReceived?.message}"
                    </p>
                    <span className="text-[10px] opacity-40 uppercase tracking-widest font-sans mt-4">
                      — From a stranger
                    </span>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Card Footer Action Icons */}
        <div className="flex justify-around items-center pt-4 pb-2 z-10 border-t border-[#A38550]/10">
          <button
            onClick={() => {
              toast.success('Message bookmarked to your heart.');
            }}
            aria-label="Bookmark"
            className="p-2 opacity-70 hover:opacity-100 transition-opacity hover:scale-110"
          >
            <Bookmark className="w-5 h-5 stroke-[1.2]" />
          </button>
          <button
            onClick={() => {
              toast.info('Kindness message comments are disabled to keep it peaceful.');
            }}
            aria-label="Comment"
            className="p-2 opacity-70 hover:opacity-100 transition-opacity hover:scale-110"
          >
            <MessageSquare className="w-5 h-5 stroke-[1.2]" />
          </button>
          <button
            onClick={() => {
              if (mode === 'read') {
                fetchRandomMessage();
              } else {
                setMessageText('');
                toast.info('Cleared message.');
              }
            }}
            aria-label="Refresh / Reset"
            className="p-2 opacity-70 hover:opacity-100 transition-opacity hover:scale-110"
          >
            <RotateCw className="w-5 h-5 stroke-[1.2]" />
          </button>
        </div>
      </div>

      {/* Primary Action Buttons Below Card (iOS Segmented Control Style) */}
      <div className="w-full max-w-[360px] p-1 bg-[#EADBBF]/30 rounded-xl border border-[#C4B18C]/50 flex items-center relative z-10 select-none mb-4">
        <button
          onClick={() => setMode('write')}
          className={`flex-grow flex-1 py-2.5 flex items-center justify-center gap-2 rounded-lg text-sm font-sans tracking-wide transition-colors relative ${
            mode === 'write' ? 'text-[#FCF9F2] font-semibold' : 'text-[#8C6D3D]'
          }`}
        >
          {mode === 'write' && (
            <motion.div
              layoutId="ios-active-pill"
              className="absolute inset-0 bg-[#8C6D3D] rounded-lg shadow-sm z-0"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
          <PenTool className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Write Message</span>
        </button>

        <button
          onClick={() => setMode('read')}
          className={`flex-grow flex-1 py-2.5 flex items-center justify-center gap-2 rounded-lg text-sm font-sans tracking-wide transition-colors relative ${
            mode === 'read' ? 'text-[#FCF9F2] font-semibold' : 'text-[#8C6D3D]'
          }`}
        >
          {mode === 'read' && (
            <motion.div
              layoutId="ios-active-pill"
              className="absolute inset-0 bg-[#8C6D3D] rounded-lg shadow-sm z-0"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
          <Heart className="w-4 h-4 relative z-10" />
          <span className="relative z-10">Get Message</span>
        </button>
      </div>

      {/* Send Button (Only visible in Write Mode) */}
      {mode === 'write' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[360px] mt-4"
        >
          <button
            onClick={handleSend}
            disabled={submitting || !messageText.trim()}
            className="w-full py-3.5 flex items-center justify-center gap-2 bg-[#A38550] text-[#FCF9F2] rounded-xl font-sans text-sm font-semibold tracking-wide active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none hover:bg-[#8C6D3D] transition-colors shadow-lg shadow-[#A38550]/10"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            <span>Send to Random Strangers</span>
          </button>
        </motion.div>
      )}

      {/* Decorative Padlock with Ribbons Footer */}
      <footer className="w-full flex flex-col items-center mt-12 z-10 select-none">
        <div className="relative w-full max-w-[300px] flex justify-center items-center py-6">
          {/* Left Ribbon */}
          <div className="absolute left-0 bottom-4 w-28 h-12 text-[#A38550] opacity-60 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 100 40">
              <path d="M0 25 Q 20 10, 40 25 T 80 25" fill="none" stroke="currentColor" strokeWidth="0.8"></path>
              <path d="M5 28 Q 20 15, 40 28 T 75 28" fill="none" stroke="currentColor" strokeWidth="0.8"></path>
              <path d="M0 25 L 10 35 L 0 40 Z" fill="none" stroke="currentColor" strokeWidth="0.8"></path>
            </svg>
          </div>

          {/* Centered Lock Body */}
          <div className="border border-[#A38550]/60 rounded-2xl p-4 bg-[#F9F5EA] text-[#A38550]">
            <svg fill="none" height="42" stroke="currentColor" strokeWidth="0.8" viewBox="0 0 24 24" width="42">
              <rect height="11" rx="2" width="18" x="3" y="11"></rect>
              <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              <path d="M12 15 L12 18"></path>
              <circle cx="12" cy="15" r="1"></circle>
            </svg>
          </div>

          {/* Right Ribbon */}
          <div className="absolute right-0 bottom-4 w-28 h-12 text-[#A38550] opacity-60 pointer-events-none scale-x-[-1]">
            <svg className="w-full h-full" viewBox="0 0 100 40">
              <path d="M0 25 Q 20 10, 40 25 T 80 25" fill="none" stroke="currentColor" strokeWidth="0.8"></path>
              <path d="M5 28 Q 20 15, 40 28 T 75 28" fill="none" stroke="currentColor" strokeWidth="0.8"></path>
              <path d="M0 25 L 10 35 L 0 40 Z" fill="none" stroke="currentColor" strokeWidth="0.8"></path>
            </svg>
          </div>
        </div>

        {/* Bottom Flourish Dot and lines */}
        <div className="flex items-center gap-4 opacity-40 text-[#A38550] mb-4">
          <div className="w-1.5 h-1.5 rounded-full border border-current"></div>
          <div className="w-16 h-[1px] bg-current"></div>
          <svg fill="none" height="20" stroke="currentColor" strokeWidth="0.8" viewBox="0 0 24 24" width="20">
            <path d="M12 4 L14 12 L12 20 L10 12 Z"></path>
            <path d="M4 12 L12 14 L20 12 L12 10 Z"></path>
          </svg>
          <div className="w-16 h-[1px] bg-current"></div>
          <div className="w-1.5 h-1.5 rounded-full border border-current"></div>
        </div>
      </footer>

      {/* ── High-Fidelity Mailbox Sending Animation Overlay ── */}
      <AnimatePresence>
        {sendingStatus === 'animating' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#F9F5EA] z-50 flex flex-col items-center justify-center overflow-hidden"
          >
            {/* The Sending Video Animation with SVG Fallback */}
            {!videoError ? (
              <div className="relative w-full max-w-[360px] aspect-[1/1.45] rounded-2xl overflow-hidden shadow-2xl border border-[#EBE3D3] bg-[#FCF9F2] flex items-center justify-center">
                <video
                  src="/send-animation.mp4"
                  autoPlay
                  muted
                  playsInline
                  onError={() => setVideoError(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <>
                {/* Fallback to beautiful mailbox animation if video file is missing/failed */}
                <motion.div
                  initial={{ y: 220, scale: 1, rotate: -3, opacity: 0 }}
                  animate={{
                    y: [220, 40, -100],
                    opacity: [0, 1, 0],
                    scale: [1, 1, 0.22],
                    rotate: [-3, -3, 12]
                  }}
                  transition={{
                    times: [0, 0.4, 1],
                    duration: 2.5,
                    ease: "easeInOut"
                  }}
                  className="p-6 rounded-2xl bg-[#FCF9F2] border border-[#EBE3D3] w-72 shadow-2xl absolute font-serif text-[#8C6D3D] aspect-[1/1.3]"
                >
                  <div className="flex items-center justify-between border-b border-[#A38550]/20 pb-2 mb-3">
                    <span className="text-xl">✉️</span>
                    <span className="text-[10px] tracking-wider uppercase opacity-60">Sealing note...</span>
                  </div>
                  <p className="text-sm italic leading-relaxed">"{messageText}"</p>
                </motion.div>

                <div className="relative mt-24 w-80 h-80 flex items-center justify-center">
                  <svg width="240" height="240" viewBox="0 0 240 240" fill="none" className="relative z-10">
                    {/* Stand / Pole */}
                    <rect x="110" y="140" width="20" height="100" rx="4" fill="#C4B18C" />
                    {/* Base Plate */}
                    <rect x="50" y="130" width="140" height="15" rx="2" fill="#A38550" />
                    {/* Mailbox main body (Cream/Bronze) */}
                    <path d="M50 130V60C50 43.4315 81.3401 30 120 30C158.66 30 190 43.4315 190 60V130H50Z" fill="#FCF9F2" stroke="#A38550" strokeWidth="3" />
                    
                    {/* Mailbox Door Flap */}
                    <motion.path
                      d="M50 130V60C50 43.4315 81.3401 30 120 30C158.66 30 190 60V130H50Z"
                      fill="#EADBBF"
                      stroke="#A38550"
                      strokeWidth="3"
                      style={{ originX: 0.5, originY: 1 }}
                      initial={{ rotateX: 0 }}
                      animate={{
                        rotateX: [0, 110, 110, 0]
                      }}
                      transition={{
                        times: [0, 0.25, 0.7, 0.95],
                        duration: 2.8,
                        ease: "easeInOut"
                      }}
                    />

                    {/* Mailbox Red/Gold Flag */}
                    <motion.g
                      initial={{ rotate: 0 }}
                      animate={{
                        rotate: [0, 0, -90, -90]
                      }}
                      transition={{
                        times: [0, 0.75, 0.95, 1],
                        duration: 3,
                        ease: "backOut"
                      }}
                      style={{ originX: '175px', originY: '100px' }}
                    >
                      {/* Flag Pole */}
                      <rect x="172" y="50" width="6" height="50" fill="#EF4444" />
                      {/* Flag Box */}
                      <rect x="156" y="30" width="38" height="20" rx="2" fill="#EF4444" />
                    </motion.g>

                    {/* Inner shadow overlay for mailbox inside slot */}
                    <rect x="54" y="60" width="132" height="68" fill="rgba(163, 133, 80, 0.15)" />
                  </svg>
                </div>
              </>
            )}

            {/* Stage Indicator text */}
            <div className="h-8 mt-6 flex justify-center items-center">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{
                  opacity: [0, 1, 0, 1],
                }}
                transition={{
                  times: [0, 0.1, 0.7, 0.95],
                  duration: 3.5,
                }}
                className="text-lg font-heading text-[#8C6D3D] font-semibold tracking-wide flex items-center gap-2"
              >
                <Check className="w-5 h-5 text-green-600" />
                <span>Sent to random users!</span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
