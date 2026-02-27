'use client';

import { useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import styles from './Hero.module.css';
import { ambientAudio } from '@/app/lib/AmbientAudio';

const GemCanvas = dynamic(() => import('./GemCanvas'), { ssr: false });
const ParticleField = dynamic(() => import('./ParticleField'), { ssr: false });

const HOLD_DURATION = 1800; // ms
const RING_R = 40;
const CIRCUMFERENCE = 2 * Math.PI * RING_R;

export default function Hero() {
  // DOM refs — direct manipulation skips React render cycle
  const sectionRef = useRef<HTMLElement>(null);
  const ringWrapperRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);
  const holdTextRef = useRef<HTMLSpanElement>(null);
  const holdDotRef = useRef<HTMLDivElement>(null);
  const studioNameRef = useRef<HTMLHeadingElement>(null);
  const scrollIndicatorRef = useRef<HTMLDivElement>(null);

  const holdingRef = useRef(false);
  const startTimeRef = useRef(0);
  const rafRef = useRef<number>(0);
  const progressRef = useRef(0);
  const revealedRef = useRef(false);
  const isExplodingRef = useRef(false);

  const showRing = (show: boolean) => {
    if (!ringWrapperRef.current) return;
    ringWrapperRef.current.style.opacity = show ? '1' : '0';
    ringWrapperRef.current.style.transform = show ? 'scale(1)' : 'scale(0.75)';
  };

  const setRingProgress = (p: number) => {
    if (!progressCircleRef.current) return;
    const offset = CIRCUMFERENCE * (1 - p / 100);
    progressCircleRef.current.style.strokeDashoffset = String(offset);
  };

  const setHoldText = (text: string, active: boolean) => {
    if (!holdTextRef.current) return;
    holdTextRef.current.textContent = text;
    holdTextRef.current.style.color = active
      ? 'rgba(68, 102, 255, 0.9)'
      : 'rgba(240, 240, 238, 0.25)';
    holdTextRef.current.style.letterSpacing = active ? '0.18em' : '0.25em';
  };

  const beginHold = () => {
    if (revealedRef.current) return;
    holdingRef.current = true;
    startTimeRef.current = performance.now();

    showRing(true);
    setHoldText('0%', true);
    if (holdDotRef.current) holdDotRef.current.style.display = 'none';
    window.dispatchEvent(new CustomEvent('cursor:holdstart'));

    const tick = () => {
      if (!holdingRef.current) return;
      const elapsed = performance.now() - startTimeRef.current;
      const p = Math.min((elapsed / HOLD_DURATION) * 100, 100);
      progressRef.current = p;

      setRingProgress(p);
      setHoldText(`${Math.round(p)}%`, true);
      window.dispatchEvent(new CustomEvent('cursor:holdprogress', { detail: p }));

      if (p >= 100) {
        // COMPLETE — stop music as gem explodes
        ambientAudio.fadeOut(0.6);
        setTimeout(() => ambientAudio.stop(), 700);

        holdingRef.current = false;
        revealedRef.current = true;
        isExplodingRef.current = true;
        window.dispatchEvent(new CustomEvent('cursor:holdend'));

        setHoldText('✦', false);
        if (studioNameRef.current) {
          studioNameRef.current.style.opacity = '0';
          studioNameRef.current.style.transform = 'translateY(-16px)';
        }

        setTimeout(() => {
          showRing(false);
          const el = document.getElementById('work');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 700);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    cancelAnimationFrame(rafRef.current);
    window.dispatchEvent(new CustomEvent('cursor:holdend'));

    if (holdDotRef.current) holdDotRef.current.style.display = '';
    setHoldText('click & hold', false);

    // Snap ring back to 0
    const snapBack = () => {
      progressRef.current = Math.max(0, progressRef.current - 3.5);
      setRingProgress(progressRef.current);
      window.dispatchEvent(
        new CustomEvent('cursor:holdprogress', { detail: progressRef.current })
      );
      if (progressRef.current > 0) {
        requestAnimationFrame(snapBack);
      } else {
        showRing(false);
      }
    };
    requestAnimationFrame(snapBack);
  };

  const resetHero = () => {
    revealedRef.current = false;
    isExplodingRef.current = false;
    holdingRef.current = false;
    progressRef.current = 0;
    cancelAnimationFrame(rafRef.current);

    // Restore gem
    window.dispatchEvent(new CustomEvent('gem:reset'));

    // Restore UI
    showRing(false);
    setRingProgress(0);
    setHoldText('click & hold', false);
    if (holdDotRef.current) holdDotRef.current.style.display = '';
    if (studioNameRef.current) {
      studioNameRef.current.style.opacity = '1';
      studioNameRef.current.style.transform = 'translateY(0)';
    }
  };

  useEffect(() => {
    // Initialise ring
    if (progressCircleRef.current) {
      progressCircleRef.current.style.strokeDasharray = String(CIRCUMFERENCE);
      progressCircleRef.current.style.strokeDashoffset = String(CIRCUMFERENCE);
    }

    // Start music on first pointerdown (trusted user activation — unlocks autoplay)
    const startOnGesture = () => { ambientAudio.play(); };
    document.addEventListener('pointerdown', startOnGesture, { once: true });

    // Reset when hero scrolls back into view
    const section = sectionRef.current;
    if (!section) return () => cancelAnimationFrame(rafRef.current);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            if (revealedRef.current) resetHero();
            if (!ambientAudio.isPlaying()) {
              ambientAudio.play();
            } else {
              ambientAudio.fadeIn();
            }
          } else {
            ambientAudio.fadeOut();
            setTimeout(() => ambientAudio.stop(), 1300);
          }
        });
      },
      { threshold: 0.3 }
    );
    observer.observe(section);

    return () => {
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
      document.removeEventListener('pointerdown', startOnGesture);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className={styles.hero}
      onMouseDown={beginHold}
      onMouseUp={cancelHold}
      onMouseLeave={cancelHold}
      onTouchStart={beginHold}
      onTouchEnd={cancelHold}
      onTouchCancel={cancelHold}
      data-cursor="hold"
    >
      <ParticleField />

      <div className={styles.canvasWrapper}>
        <GemCanvas isExploding={false} isExplodingRef={isExplodingRef} holdProgressRef={progressRef} />
      </div>

      <div className={styles.gradient} />
      <div className={styles.noise} />

      <div className={styles.content} style={{ pointerEvents: 'none' }}>
        <h1
          ref={studioNameRef}
          className={styles.studioName}
          style={{ transition: 'opacity 0.5s ease, transform 0.5s ease' }}
        >
          KRSTN
          <span className={styles.studioDot}>·</span>
          Creative Studio
          <span className={styles.studioYear}>Est. 2025</span>
        </h1>

        <div className={styles.holdHint}>
          {/* Progress ring — shown/hidden via direct DOM style */}
          <div
            ref={ringWrapperRef}
            className={styles.ringWrapper}
            style={{ opacity: 0, transform: 'scale(0.75)' }}
          >
            <svg
              width={RING_R * 2 + 20}
              height={RING_R * 2 + 20}
              viewBox={`0 0 ${RING_R * 2 + 20} ${RING_R * 2 + 20}`}
              className={styles.progressSvg}
            >
              {/* Track */}
              <circle
                cx={RING_R + 10}
                cy={RING_R + 10}
                r={RING_R}
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="1"
              />
              {/* Progress */}
              <circle
                ref={progressCircleRef}
                cx={RING_R + 10}
                cy={RING_R + 10}
                r={RING_R}
                fill="none"
                stroke="#4466ff"
                strokeWidth="2"
                strokeLinecap="round"
                transform={`rotate(-90 ${RING_R + 10} ${RING_R + 10})`}
              />
            </svg>
          </div>

          <span
            ref={holdTextRef}
            className={styles.holdText}
          >
            click &amp; hold
          </span>

          <div ref={holdDotRef} className={styles.holdDot} />
        </div>
      </div>

      <div ref={scrollIndicatorRef} className={styles.scrollIndicator}>
        <div className={styles.scrollLine} />
        <span className={styles.scrollLabel}>Scroll</span>
      </div>
    </section>
  );
}
