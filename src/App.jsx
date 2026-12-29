import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Calendar,
  Clock,
  Heart,
  ChevronDown,
  ExternalLink,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';

const EVENT_TIMESTAMP = new Date('2027-01-13T11:30:00+05:30').getTime();

// Rose pink & deep crimson red petals
const PETAL_COLORS = [
  'linear-gradient(135deg, #ff8fab, #e91e63)',
  'linear-gradient(135deg, #ff4d6d, #c9184a)',
  'linear-gradient(135deg, #ffb3c1, #ff758f)',
  'linear-gradient(135deg, #e53935, #8e0000)',
];

function CrossSymbol({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="#fae7c3"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="6" y1="8.5" x2="18" y2="8.5" />
    </svg>
  );
}

function CoupleLookingAnimation({ opened }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={opened ? { opacity: 1, scale: 1, y: 0 } : {}}
      transition={{ delay: 0.2, duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
      style={{
        position: 'relative',
        width: 260,
        height: 150,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        marginBottom: 8,
      }}
    >
      {/* Soft Golden Backlight Glow */}
      <motion.div
        animate={{ opacity: [0.35, 0.65, 0.35], scale: [0.94, 1.05, 0.94] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: 10,
          width: 170,
          height: 110,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(214, 168, 95, 0.35) 0%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />

      {/* Glowing Heart between them */}
      <motion.div
        animate={{ y: [0, -7, 0], opacity: [0.7, 1, 0.7], scale: [0.95, 1.15, 0.95] }}
        transition={{ delay: 2.2, duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        style={{ position: 'absolute', top: 32, zIndex: 3 }}
      >
        <Heart size={16} fill="#e5be78" color="#fae7c3" />
      </motion.div>

      {/* Groom (Left - slow graceful walk toward Bride) */}
      <motion.svg
        width="82"
        height="130"
        viewBox="0 0 90 145"
        initial={{ x: -55, opacity: 0 }}
        animate={opened ? { x: 8, opacity: 1 } : {}}
        transition={{ delay: 0.4, duration: 4.2, ease: [0.25, 0.85, 0.35, 1] }}
        style={{ overflow: 'visible', filter: 'drop-shadow(0 0 10px rgba(214,168,95,0.4))' }}
      >
        <circle cx="48" cy="24" r="13.5" fill="#131c31" stroke="#fae7c3" strokeWidth="1.5" />
        <path d="M34 22 C36 8, 60 7, 61 20 C54 15, 42 15, 34 22 Z" fill="#fae7c3" />
        <path
          d="M36 42 L58 42 L70 58 L64 138 L30 138 L24 58 Z"
          fill="#0c1220"
          stroke="#d6a85f"
          strokeWidth="1.5"
        />
        <path d="M43 42 L52 42 L48 64 Z" fill="#fae7c3" opacity="0.85" />
        <path
          d="M62 60 Q78 72 82 86"
          stroke="#d6a85f"
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>

      {/* Bride (Right - slow graceful walk toward Groom) */}
      <motion.svg
        width="88"
        height="130"
        viewBox="0 0 95 145"
        initial={{ x: 55, opacity: 0 }}
        animate={opened ? { x: -8, opacity: 1 } : {}}
        transition={{ delay: 0.4, duration: 4.2, ease: [0.25, 0.85, 0.35, 1] }}
        style={{ overflow: 'visible', filter: 'drop-shadow(0 0 10px rgba(250,231,195,0.4))' }}
      >
        <motion.path
          d="M46 14 Q76 22 86 78 Q68 58 54 44 Z"
          fill="rgba(250, 231, 195, 0.22)"
          stroke="#fae7c3"
          strokeWidth="1"
          animate={{
            d: [
              'M46 14 Q76 22 86 78 Q68 58 54 44 Z',
              'M46 14 Q82 25 90 74 Q70 56 54 44 Z',
              'M46 14 Q76 22 86 78 Q68 58 54 44 Z',
            ],
          }}
          transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle cx="44" cy="27" r="12.5" fill="#131c31" stroke="#fae7c3" strokeWidth="1.5" />
        <circle cx="56" cy="22" r="5" fill="#fae7c3" opacity="0.9" />
        <path
          d="M34 44 L54 44 L62 76 L80 138 L16 138 L32 76 Z"
          fill="rgba(250, 231, 195, 0.14)"
          stroke="#fae7c3"
          strokeWidth="1.5"
        />
        <path d="M33 74 Q46 79 60 74" stroke="#d6a85f" strokeWidth="2" fill="none" />
        <path
          d="M33 60 Q18 72 13 86"
          stroke="#fae7c3"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>
    </motion.div>
  );
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [petals, setPetals] = useState([]);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });
  const lastMoveRef = useRef(0);
  const audioRef = useRef(null);

  const sparks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        size: 2 + Math.random() * 3.5,
        dur: 9 + Math.random() * 9,
        delay: Math.random() * 7,
      })),
    []
  );

  useEffect(() => {
    const update = () => {
      const diff = Math.max(0, EVENT_TIMESTAMP - Date.now());
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  const spawnPetals = useCallback((x, y, count = 10) => {
    const batch = Date.now() + Math.random();
    const list = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.7;
      const dist = 45 + Math.random() * 95;
      return {
        id: `${batch}-${i}`,
        x,
        y,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist + 75,
        rot: Math.random() * 360,
        scale: 0.7 + Math.random() * 0.6,
        bg: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        dur: 1.4 + Math.random() * 0.7,
      };
    });
    setPetals((prev) => [...prev.slice(-45), ...list]);
    setTimeout(() => {
      setPetals((prev) => prev.filter((p) => !p.id.startsWith(`${batch}-`)));
    }, 2200);
  }, []);

  const handlePointerDown = (e) => {
    spawnPetals(e.clientX, e.clientY, 10);
  };

  const handlePointerMove = (e) => {
    const now = Date.now();
    if (e.buttons > 0 || e.pointerType === 'touch') {
      if (now - lastMoveRef.current > 80) {
        lastMoveRef.current = now;
        spawnPetals(e.clientX, e.clientY, 3);
      }
    }
  };

  const handleOpen = (e) => {
    e.stopPropagation();
    spawnPetals(window.innerWidth / 2, window.innerHeight / 2, 16);
    setOpened(true);

    // Auto-play looping background music on wax seal open
    if (audioRef.current) {
      audioRef.current.volume = 0.6;
      audioRef.current.play().catch(() => {});
    }
  };

  const toggleMusic = (e) => {
    e.stopPropagation();
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.play().catch(() => {});
      setIsMuted(false);
    } else {
      audioRef.current.pause();
      setIsMuted(true);
    }
  };

  const mapsUrl =
    'https://www.google.com/maps/search/?api=1&query=Raghupathi+Reddy+Gardens+Navipet+Nizamabad';
  const calendarUrl =
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Elena+Gladys+%26+Samuel+Deniro+Wedding+Reception&dates=20270113T060000Z/20270113T090000Z&location=Raghupathi+Reddy+Gardens,+Navipet,+Nizamabad&details=By+His+Grace,+For+His+Glory.+Wedding+Reception+at+11:30+AM.';

  return (
    <div
      className="royal-app"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {/* Looping Background Music (Save your MP3 as public/music.mp3) */}
      <audio ref={audioRef} src="/music.mp3" loop preload="auto" />

      {/* Top-Right Music Toggle Button */}
      {opened && (
        <button
          onClick={toggleMusic}
          aria-label="Toggle music"
          style={{
            position: 'fixed',
            top: 18,
            right: 18,
            zIndex: 150,
            width: 42,
            height: 42,
            borderRadius: '50%',
            border: '1px solid rgba(250, 231, 195, 0.5)',
            background: 'rgba(14, 21, 38, 0.72)',
            backdropFilter: 'blur(8px)',
            color: '#fae7c3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}

      {/* Ambient Gold Sparks */}
      <div className="sparks-layer">
        {sparks.map((s) => (
          <span
            key={s.id}
            className="spark"
            style={{
              left: s.left,
              width: s.size,
              height: s.size,
              animationDuration: `${s.dur}s`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Rose Pink & Red Petals */}
      <div className="petals-layer">
        <AnimatePresence>
          {petals.map((p) => (
            <motion.span
              key={p.id}
              className="petal-chip"
              initial={{ x: p.x, y: p.y, scale: 0.25, rotate: p.rot, opacity: 1 }}
              animate={{
                x: p.x + p.dx,
                y: p.y + p.dy,
                scale: p.scale,
                rotate: p.rot + 210,
                opacity: 0,
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: p.dur, ease: [0.22, 1, 0.36, 1] }}
              style={{ background: p.bg }}
            />
          ))}
        </AnimatePresence>
      </div>

      {/* ================= ROYAL WAX SEAL GATE ================= */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            className="gate-overlay"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.85 }}
          >
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              style={{ marginBottom: 18 }}
            >
              <CrossSymbol size={30} />
            </motion.div>

            <p
              className="editorial-font"
              style={{
                fontSize: '0.82rem',
                letterSpacing: '4px',
                textTransform: 'uppercase',
                color: 'var(--gold-main)',
                marginBottom: 26,
              }}
            >
              Wedding Invitation
            </p>

            <motion.button
              className="wax-seal-btn"
              onClick={handleOpen}
              animate={{ scale: [1, 1.07, 1] }}
              transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <span className="script-font" style={{ fontSize: '2.4rem', lineHeight: 1 }}>
                E &amp; S
              </span>
              <span style={{ fontSize: '0.58rem', letterSpacing: '2px', fontWeight: 600, marginTop: 4 }}>
                TAP TO OPEN
              </span>
            </motion.button>

            {/* <p style={{ marginTop: 26, fontSize: '0.96rem', color: 'var(--text-muted)' }}>
              Elena Gladys &amp; Samuel Deniro
            </p> */}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= HERO SCREEN ================= */}
      <section className="hero-section">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
          style={{
            position: 'absolute',
            width: 'min(88vw, 440px)',
            height: 'min(88vw, 440px)',
            borderRadius: '50%',
            border: '1px dashed rgba(214, 168, 95, 0.25)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={opened ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1.1 }}
          style={{ marginBottom: 6 }}
        >
          <CrossSymbol size={24} />
        </motion.div>

        {/* Slow Bridegroom & Bride Looking at Each Other Animation */}
        <CoupleLookingAnimation opened={opened} />

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={opened ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.25, duration: 0.9 }}
          style={{
            fontSize: '0.76rem',
            letterSpacing: '4px',
            textTransform: 'uppercase',
            color: 'var(--gold-main)',
            marginBottom: 12,
          }}
        >
          Wedding Reception
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={opened ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.5, duration: 1.1 }}
          className="script-font gold-shimmer"
          style={{ fontSize: 'clamp(3.6rem, 13.5vw, 6.2rem)', lineHeight: 1.08 }}
        >
          Elena &amp; Samuel
        </motion.h1>

        {/* <motion.p
          initial={{ opacity: 0 }}
          animate={opened ? { opacity: 1 } : {}}
          transition={{ delay: 0.9, duration: 1 }}
          style={{ marginTop: 12, fontSize: '0.92rem', color: 'var(--text-muted)' }}
        >
          Touch or tap screen for rose petals
        </motion.p> */}

        {/* Slowly Forming Animated Scroll Invitation Button */}
        <motion.button
          initial={{ opacity: 0, y: 26, scale: 0.9 }}
          animate={
            opened
              ? {
                  opacity: 1,
                  y: [0, 6, 0],
                  scale: 1,
                }
              : {}
          }
          transition={{
            opacity: { delay: 1.3, duration: 1.6 },
            scale: { delay: 1.3, duration: 1.4 },
            y: { delay: 2.6, duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="btn-scroll-slow"
          style={{ marginTop: 34 }}
          onClick={(e) => {
            e.stopPropagation();
            document.getElementById('grace-section')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Scroll Invitation <ChevronDown size={16} />
        </motion.button>
      </section>

      {/* ================= CLEAN ANIMATED BY HIS GRACE BOX ================= */}
      <section id="grace-section" className="content-section">
        <motion.div
          className="grace-card"
          initial={{ opacity: 0, y: 42, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="corner-mark tl" />
          <span className="corner-mark tr" />
          <span className="corner-mark bl" />
          <span className="corner-mark br" />

          <motion.h2
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.25, duration: 0.9 }}
            className="editorial-font gold-shimmer"
            style={{
              fontSize: 'clamp(2rem, 7vw, 2.9rem)',
              lineHeight: 1.25,
              fontWeight: 600,
            }}
          >
            By His Grace,
            <br />
            For His Glory
          </motion.h2>

          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.45, duration: 0.8 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              margin: '20px 0',
            }}
          >
            <span style={{ height: 1, width: 48, background: 'rgba(214,168,95,0.55)' }} />
            <Heart size={15} fill="#d6a85f" color="#d6a85f" />
            <span style={{ height: 1, width: 48, background: 'rgba(214,168,95,0.55)' }} />
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6, duration: 1 }}
            className="editorial-font"
            style={{ fontSize: '1.16rem', fontStyle: 'italic', lineHeight: 1.7, color: 'var(--text-light)' }}
          >
            United in God’s love and blessed by His everlasting grace, two lives begin a sacred
            journey together.
          </motion.p>
          <p
            style={{
              marginTop: 12,
              fontSize: '0.76rem',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              color: 'var(--gold-main)',
            }}
          >
            — Mark 10:9
          </p>
        </motion.div>
      </section>

      {/* ================= COUPLE NAMES ================= */}
      <section className="content-section">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1 }}
        >
          <p
            style={{
              fontSize: '0.74rem',
              letterSpacing: '3.5px',
              textTransform: 'uppercase',
              color: 'var(--gold-main)',
              marginBottom: 12,
            }}
          >
            Together With Their Families
          </p>

          <h3 className="script-font gold-shimmer" style={{ fontSize: 'clamp(3.3rem, 12vw, 5.4rem)', lineHeight: 1.1 }}>
            Elena Gladys
          </h3>
          <p className="editorial-font" style={{ fontSize: '1.1rem', fontStyle: 'italic', color: 'var(--text-muted)' }}>
            (Dayana)
          </p>

          <div className="script-font" style={{ fontSize: '2.8rem', color: 'var(--gold-main)', margin: '4px 0' }}>
            &amp;
          </div>

          <h3 className="script-font gold-shimmer" style={{ fontSize: 'clamp(3.3rem, 12vw, 5.4rem)', lineHeight: 1.1 }}>
            Samuel Deniro
          </h3>
        </motion.div>
      </section>

      {/* ================= REDESIGNED WEDDING RECEPTION PANEL ================= */}
      <section className="content-section" style={{ paddingBottom: 90 }}>
        <motion.div
          className="reception-panel"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1 }}
        >
          <div className="reception-header">
            <p
              style={{
                fontSize: '0.75rem',
                letterSpacing: '3.5px',
                textTransform: 'uppercase',
                color: 'var(--gold-main)',
              }}
            >
              Celebration Details
            </p>
            <h3 className="editorial-font gold-shimmer" style={{ fontSize: '1.9rem', marginTop: 6 }}>
              Wedding Reception
            </h3>
          </div>

          <div className="reception-body">
            {/* Date & Time Split Pills */}
            <div className="info-strip">
              <div className="info-pill">
                <Calendar size={18} color="#d6a85f" />
                <span style={{ fontSize: '0.68rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Date
                </span>
                <span className="editorial-font" style={{ fontSize: '1.05rem' }}>
                  Wednesday, 13 January 2027
                </span>
              </div>
              <div className="info-pill">
                <Clock size={18} color="#d6a85f" />
                <span style={{ fontSize: '0.68rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Time
                </span>
                <span className="editorial-font" style={{ fontSize: '1.05rem' }}>
                  11:30 AM Onwards
                </span>
              </div>
            </div>

            {/* Direct Clickable Venue Address Card -> Opens Google Maps */}
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="venue-link-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <MapPin size={18} color="#d6a85f" />
                <span style={{ fontSize: '0.7rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Venue Address
                </span>
              </div>
              <h4 className="editorial-font" style={{ fontSize: '1.35rem', color: 'var(--text-light)' }}>
                Raghupathi Reddy Gardens
              </h4>
              <p style={{ marginTop: 4, fontSize: '0.96rem', color: 'var(--text-muted)' }}>
                Navipet, Nizamabad, Telangana
              </p>
              <span
                style={{
                  marginTop: 12,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.75rem',
                  color: 'var(--gold-light)',
                  letterSpacing: '1px',
                }}
              >
                Tap to open in Google Maps <ExternalLink size={13} />
              </span>
            </a>

            {/* Live Countdown */}
            <div className="timer-grid">
              {[
                { label: 'Days', value: timeLeft.days },
                { label: 'Hours', value: timeLeft.hours },
                { label: 'Mins', value: timeLeft.mins },
                { label: 'Secs', value: timeLeft.secs },
              ].map((item) => (
                <div key={item.label} className="timer-cell">
                  <div className="timer-val">{String(item.value).padStart(2, '0')}</div>
                  <div className="timer-lbl">{item.label}</div>
                </div>
              ))}
            </div>

            {/* Animated Save Date Button */}
            <motion.a
              href={calendarUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-save-date"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
            >
              <Sparkles size={16} />
              Save the Date
              <Calendar size={16} />
            </motion.a>
          </div>
        </motion.div>
      </section>
    </div>
  );
}