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
      stroke="#fff0cc"
      strokeWidth="1.4"
      strokeLinecap="round"
      style={{ filter: 'drop-shadow(0 0 10px rgba(216, 174, 99, 0.7))' }}
    >
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="6" y1="8.5" x2="18" y2="8.5" />
    </svg>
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
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        size: 2 + Math.random() * 3.8,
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
      const dist = 45 + Math.random() * 105;
      return {
        id: `${batch}-${i}`,
        x,
        y,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist + 78,
        rot: Math.random() * 360,
        scale: 0.7 + Math.random() * 0.65,
        bg: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
        dur: 1.4 + Math.random() * 0.75,
      };
    });
    setPetals((prev) => [...prev.slice(-45), ...list]);
    setTimeout(() => {
      setPetals((prev) => prev.filter((p) => !p.id.startsWith(`${batch}-`)));
    }, 2250);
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
    spawnPetals(window.innerWidth / 2, window.innerHeight / 2, 18);

    // Direct user gesture lo background music auto-play & loop start
    const audio = audioRef.current;
    if (audio) {
      audio.loop = true;
      audio.volume = 0.65;
      audio.currentTime = 0;
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsMuted(false);
          })
          .catch(() => {
            setIsMuted(true);
          });
      }
    }

    setOpened(true);
  };

  const toggleMusic = (e) => {
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (isMuted || audio.paused) {
      audio.play().catch(() => {});
      setIsMuted(false);
    } else {
      audio.pause();
      setIsMuted(true);
    }
  };

  const cathedralMapsUrl =
    'https://www.google.com/maps/search/?api=1&query=C.S.I+Epiphany+Cathedral+Dornakal';
  const receptionMapsUrl =
    'https://www.google.com/maps/search/?api=1&query=Raghupathi+Reddy+Gardens+Navipet+Nizamabad';
  const calendarUrl =
    'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Samuel+Deniro+%26+Elena+Gladys+Wedding+Reception&dates=20270113T060000Z/20270113T090000Z&location=Raghupathi+Reddy+Gardens,+Navipet,+Nizamabad&details=By+His+Grace,+For+His+Glory.+Wedding+Reception+at+11:30+AM.';

  return (
    <div
      className="luxury-canvas"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
    >
      {/* Looping Background Music (Save MP3 as public/music.mp3) */}
      <audio ref={audioRef} src="/music.mp3" loop preload="auto" playsInline />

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
            border: '1px solid rgba(255, 240, 204, 0.5)',
            background: 'rgba(11, 17, 32, 0.72)',
            backdropFilter: 'blur(8px)',
            color: '#fff0cc',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      )}

      {/* Ambient Light Rays & Gold Sparks */}
      <div className="celestial-rays" />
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

      {/* Rose Pink & Crimson Red Petals */}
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
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.9 }}
          >
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1 }}
              style={{ marginBottom: 20 }}
            >
              <CrossSymbol size={32} />
            </motion.div>

            <p
              className="font-editorial"
              style={{
                fontSize: '0.95rem',
                letterSpacing: '5px',
                textTransform: 'uppercase',
                color: 'var(--gold-main)',
                marginBottom: 28,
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
              <span
                style={{
                  fontFamily: "'Cinzel Decorative', serif",
                  fontSize: '1.65rem',
                  fontWeight: 700,
                  letterSpacing: '1px',
                  lineHeight: 1.1,
                }}
              >
                S &amp; E
              </span>
              <span
                style={{
                  fontSize: '0.58rem',
                  letterSpacing: '2.2px',
                  fontWeight: 600,
                  marginTop: 6,
                }}
              >
                TAP TO OPEN
              </span>
            </motion.button>

            {/* <p
              className="font-editorial"
              style={{
                marginTop: 28,
                fontSize: '1.15rem',
                fontStyle: 'italic',
                color: 'var(--muted)',
              }}
            >
              Samuel Deniro &amp; Elena Gladys
            </p> */}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= CINEMATIC LUXURY HERO ================= */}
      <section className="hero-section">
        <motion.div
          className="halo-ring"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
          style={{
            width: 'min(90vw, 460px)',
            height: 'min(90vw, 460px)',
            border: '1px dashed rgba(216, 174, 99, 0.28)',
          }}
        />
        <motion.div
          className="halo-ring"
          animate={{ rotate: -360, scale: [1, 1.04, 1] }}
          transition={{ duration: 48, repeat: Infinity, ease: 'linear' }}
          style={{
            width: 'min(74vw, 375px)',
            height: 'min(74vw, 375px)',
            border: '1px solid rgba(255, 240, 204, 0.14)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={opened ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ marginBottom: 18 }}
        >
          <CrossSymbol size={30} />
        </motion.div>

        {/* Groom Name — Luxury Cursive */}
        <motion.h1
          initial={{ opacity: 0, y: 26, letterSpacing: '3px' }}
          animate={opened ? { opacity: 1, y: 0, letterSpacing: '0px' } : {}}
          transition={{ delay: 0.35, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="font-royal-cursive gold-foil"
          style={{
            fontSize: 'clamp(3.3rem, 12.5vw, 5.6rem)',
            lineHeight: 1.05,
            padding: '0 10px',
          }}
        >
          Samuel Deniro
        </motion.h1>

        {/* Divider with Ampersand */}
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={opened ? { opacity: 1, scaleX: 1 } : {}}
          transition={{ delay: 0.85, duration: 1 }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            margin: '4px 0',
          }}
        >
          <span style={{ height: 1, width: 48, background: 'rgba(216,174,99,0.55)' }} />
          <span className="font-royal-cursive" style={{ fontSize: '2.3rem', color: 'var(--gold-bright)' }}>
            &amp;
          </span>
          <span style={{ height: 1, width: 48, background: 'rgba(216,174,99,0.55)' }} />
        </motion.div>

        {/* Bride Name — Luxury Cursive */}
        <motion.h1
          initial={{ opacity: 0, y: 26, letterSpacing: '3px' }}
          animate={opened ? { opacity: 1, y: 0, letterSpacing: '0px' } : {}}
          transition={{ delay: 1.05, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          className="font-royal-cursive gold-foil"
          style={{
            fontSize: 'clamp(3.3rem, 12.5vw, 5.6rem)',
            lineHeight: 1.05,
            padding: '0 10px',
          }}
        >
          Elena Gladys
        </motion.h1>

        {/* <motion.p
          initial={{ opacity: 0 }}
          animate={opened ? { opacity: 1 } : {}}
          transition={{ delay: 1.6, duration: 1 }}
          style={{
            marginTop: 14,
            fontSize: '0.88rem',
            letterSpacing: '1.2px',
            color: 'var(--muted)',
          }}
        >
          Touch or tap anywhere for rose petals
        </motion.p> */}

        {/* Slowly Forming Animated Button */}
        <motion.button
          initial={{ opacity: 0, y: 28, scale: 0.92 }}
          animate={opened ? { opacity: 1, y: [0, 6, 0], scale: 1 } : {}}
          transition={{
            opacity: { delay: 1.9, duration: 1.4 },
            scale: { delay: 1.9, duration: 1.2 },
            y: { delay: 3.1, duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="btn-scroll-slow"
          style={{ marginTop: 28 }}
          onClick={(e) => {
            e.stopPropagation();
            document.getElementById('invitation-message')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          Read Our Invitation <ChevronDown size={16} />
        </motion.button>
      </section>

      {/* ================= PSALM 127:1 & INVITATION MESSAGE ================= */}
      <section id="invitation-message" className="content-section">
        <motion.div
          className="blessing-card"
          initial={{ opacity: 0, y: 42, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="corner-mark tl" />
          <span className="corner-mark tr" />
          <span className="corner-mark bl" />
          <span className="corner-mark br" />

          <p
            className="font-editorial"
            style={{
              fontSize: '1.3rem',
              fontStyle: 'italic',
              lineHeight: 1.6,
              color: 'var(--gold-bright)',
            }}
          >
            “Unless the Lord builds the house, they labour in vain who build it.”
          </p>
          <p
            style={{
              marginTop: 6,
              fontSize: '0.72rem',
              letterSpacing: '2.5px',
              textTransform: 'uppercase',
              color: 'var(--gold-main)',
            }}
          >
            – Psalm 127:1
          </p>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 14,
              margin: '24px 0',
            }}
          >
            <span style={{ height: 1, width: 48, background: 'rgba(216,174,99,0.45)' }} />
            <Heart size={14} fill="#d8ae63" color="#d8ae63" />
            <span style={{ height: 1, width: 48, background: 'rgba(216,174,99,0.45)' }} />
          </div>

          <p
            style={{
              fontSize: '0.93rem',
              lineHeight: 1.85,
              color: 'var(--ivory)',
              opacity: 0.92,
            }}
          >
            With hearts filled with gratitude and humble thanksgiving to our God, who makes all
            things beautiful in His perfect time, we joyfully invite our beloved family and
            cherished friends to grace the sacred occasion of the Holy Matrimony of
          </p>

          <div style={{ margin: '26px 0' }}>
            <h2
              className="font-royal-cursive gold-foil"
              style={{
                fontSize: 'clamp(2.8rem, 10vw, 4.2rem)',
                lineHeight: 1.15,
              }}
            >
              Samuel Deniro
            </h2>
            <div
              className="font-royal-cursive"
              style={{ fontSize: '2.2rem', color: 'var(--gold-main)', lineHeight: 1.1 }}
            >
              &amp;
            </div>
            <h2
              className="font-royal-cursive gold-foil"
              style={{
                fontSize: 'clamp(2.8rem, 10vw, 4.2rem)',
                lineHeight: 1.15,
              }}
            >
              Elena Gladys
            </h2>
          </div>

          <p
            style={{
              fontSize: '0.92rem',
              lineHeight: 1.85,
              color: 'var(--ivory)',
              opacity: 0.9,
            }}
          >
            By His abundant grace and unfailing faithfulness, our lives are brought together to
            begin a beautiful journey in the covenant of marriage, with Jesus Christ as the
            foundation and centre of our lives.
          </p>

          <p
            style={{
              marginTop: 14,
              fontSize: '0.92rem',
              lineHeight: 1.85,
              color: 'var(--muted)',
            }}
          >
            Your gracious presence, heartfelt blessings and prayers will make this occasion even
            more meaningful.
          </p>

          <p
            className="font-editorial gold-foil"
            style={{
              marginTop: 22,
              fontSize: '1.35rem',
              fontStyle: 'italic',
              letterSpacing: '0.8px',
            }}
          >
            By His Grace, For His Glory.
          </p>
        </motion.div>
      </section>

      {/* ================= HOLY MATRIMONY BOX ================= */}
      <section className="content-section">
        <motion.div
          className="event-panel"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1 }}
        >
          <div className="event-header">
            <CrossSymbol size={22} />
            <h3
              className="font-editorial gold-foil"
              style={{
                fontSize: 'clamp(1.75rem, 6vw, 2.3rem)',
                letterSpacing: '3px',
                marginTop: 8,
                fontWeight: 600,
              }}
            >
              HOLY MATRIMONY
            </h3>
          </div>

          <div className="event-body">
            <div className="info-strip">
              <div className="info-pill">
                <Calendar size={18} color="#d8ae63" />
                <span style={{ fontSize: '0.66rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Date
                </span>
                <span className="font-editorial" style={{ fontSize: '1.12rem', fontWeight: 600 }}>
                  MONDAY 11 JANUARY 2027
                </span>
              </div>
              <div className="info-pill">
                <Clock size={18} color="#d8ae63" />
                <span style={{ fontSize: '0.66rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Time
                </span>
                <span className="font-editorial" style={{ fontSize: '1.12rem', fontWeight: 600 }}>
                  AT 10:00 AM
                </span>
              </div>
            </div>

            <a
              href={cathedralMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="venue-link-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <MapPin size={18} color="#d8ae63" />
                <span style={{ fontSize: '0.68rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Cathedral
                </span>
              </div>
              <h4 className="font-editorial" style={{ fontSize: '1.42rem', fontWeight: 600, color: 'var(--ivory)' }}>
                C.S.I EPIPHANY CATHEDRAL, DORNKAL
              </h4>
              <span
                style={{
                  marginTop: 10,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.73rem',
                  color: 'var(--gold-bright)',
                  letterSpacing: '1px',
                }}
              >
                Tap to open in Google Maps <ExternalLink size={13} />
              </span>
            </a>
          </div>
        </motion.div>
      </section>

      {/* ================= SEPARATE "TO BE SOLEMNIZED BY" BOX ================= */}
      <section className="content-section">
        <motion.div
          className="blessing-card"
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="corner-mark tl" />
          <span className="corner-mark tr" />
          <span className="corner-mark bl" />
          <span className="corner-mark br" />

          <CrossSymbol size={22} />

          <h3
            className="font-editorial gold-foil"
            style={{
              fontSize: 'clamp(1.3rem, 5vw, 1.7rem)',
              letterSpacing: '3px',
              textTransform: 'uppercase',
              marginTop: 10,
              marginBottom: 24,
              fontWeight: 600,
            }}
          >
            To be solemnized by
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
            <div>
              <h4 className="font-editorial" style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--gold-bright)' }}>
                The Rt Rev Dr K Senam Raj B.A DA DD
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 3 }}>
                Bishop in Dornakal
              </p>
            </div>

            <span
              style={{
                width: 60,
                height: 1,
                margin: '0 auto',
                background: 'rgba(216, 174, 99, 0.35)',
              }}
            />

            <div>
              <h4 className="font-editorial" style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--gold-bright)' }}>
                Rev. Silas Reginold
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 3 }}>
                Pastor, Destination Church
              </p>
            </div>

            <span
              style={{
                width: 60,
                height: 1,
                margin: '0 auto',
                background: 'rgba(216, 174, 99, 0.35)',
              }}
            />

            <div>
              <h4 className="font-editorial" style={{ fontSize: '1.3rem', fontWeight: 600, color: 'var(--gold-bright)' }}>
                Rev. E. Samson
              </h4>
              <p style={{ fontSize: '0.88rem', color: 'var(--muted)', marginTop: 3 }}>
                Presibuter Incharge, Nagepur
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* ================= WEDDING RECEPTION PANEL ================= */}
      <section className="content-section" style={{ paddingBottom: 92 }}>
        <motion.div
          className="event-panel"
          initial={{ opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1 }}
        >
          <div className="event-header">
            <p
              style={{
                fontSize: '0.72rem',
                letterSpacing: '3.5px',
                textTransform: 'uppercase',
                color: 'var(--gold-main)',
              }}
            >
              Celebration Details
            </p>
            <h3 className="font-editorial gold-foil" style={{ fontSize: '2.1rem', marginTop: 6, fontWeight: 600 }}>
              Wedding Reception
            </h3>
          </div>

          <div className="event-body">
            <div className="info-strip">
              <div className="info-pill">
                <Calendar size={18} color="#d8ae63" />
                <span style={{ fontSize: '0.66rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Date
                </span>
                <span className="font-editorial" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                  Wed, 13 Jan 2027
                </span>
              </div>
              <div className="info-pill">
                <Clock size={18} color="#d8ae63" />
                <span style={{ fontSize: '0.66rem', letterSpacing: '2px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Time
                </span>
                <span className="font-editorial" style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                  11:30 AM Onwards
                </span>
              </div>
            </div>

            <a
              href={receptionMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="venue-link-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <MapPin size={18} color="#d8ae63" />
                <span style={{ fontSize: '0.68rem', letterSpacing: '2.5px', textTransform: 'uppercase', color: 'var(--gold-main)' }}>
                  Venue Address
                </span>
              </div>
              <h4 className="font-editorial" style={{ fontSize: '1.48rem', fontWeight: 600, color: 'var(--ivory)' }}>
                Raghupathi Reddy Gardens
              </h4>
              <p style={{ marginTop: 4, fontSize: '0.94rem', color: 'var(--muted)' }}>
                Navipet, Nizamabad, Telangana
              </p>
              <span
                style={{
                  marginTop: 12,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.73rem',
                  color: 'var(--gold-bright)',
                  letterSpacing: '1px',
                }}
              >
                Tap to open in Google Maps <ExternalLink size={13} />
              </span>
            </a>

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