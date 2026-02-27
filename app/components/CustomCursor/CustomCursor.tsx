'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './CustomCursor.module.css';

export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const progressRingRef = useRef<HTMLDivElement>(null);
  const progressCircleRef = useRef<SVGCircleElement>(null);

  const mouse = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  const [isHovering, setIsHovering] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.left = `${e.clientX}px`;
        dotRef.current.style.top = `${e.clientY}px`;
      }
    };

    const lerp = (a: number, b: number, n: number) => a + (b - a) * n;

    const animate = () => {
      pos.current.x = lerp(pos.current.x, mouse.current.x, 0.1);
      pos.current.y = lerp(pos.current.y, mouse.current.y, 0.1);

      if (ringRef.current) {
        ringRef.current.style.left = `${pos.current.x}px`;
        ringRef.current.style.top = `${pos.current.y}px`;
      }
      if (progressRingRef.current) {
        progressRingRef.current.style.left = `${pos.current.x}px`;
        progressRingRef.current.style.top = `${pos.current.y}px`;
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    const onHoverIn = () => setIsHovering(true);
    const onHoverOut = () => setIsHovering(false);

    const interactables = document.querySelectorAll(
      'a, button, [data-cursor="hover"], [data-cursor="hold"]'
    );
    interactables.forEach((el) => {
      el.addEventListener('mouseenter', onHoverIn);
      el.addEventListener('mouseleave', onHoverOut);
    });

    window.addEventListener('mousemove', onMove);
    rafRef.current = requestAnimationFrame(animate);

    const observer = new MutationObserver(() => {
      const freshInteractables = document.querySelectorAll(
        'a, button, [data-cursor="hover"], [data-cursor="hold"]'
      );
      freshInteractables.forEach((el) => {
        el.addEventListener('mouseenter', onHoverIn);
        el.addEventListener('mouseleave', onHoverOut);
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
    };
  }, []);

  // Update progress circle
  useEffect(() => {
    if (progressCircleRef.current) {
      const circumference = 2 * Math.PI * 22;
      const offset = circumference * (1 - holdProgress / 100);
      progressCircleRef.current.style.strokeDasharray = `${circumference}`;
      progressCircleRef.current.style.strokeDashoffset = `${offset}`;
    }
  }, [holdProgress]);

  // Listen for hold events from hero
  useEffect(() => {
    const onHoldStart = () => {
      setIsHolding(true);
      setShowProgress(true);
    };
    const onHoldEnd = () => {
      setIsHolding(false);
      setShowProgress(false);
      setHoldProgress(0);
    };
    const onHoldProgress = (e: CustomEvent) => {
      setHoldProgress(e.detail as number);
    };

    window.addEventListener('cursor:holdstart', onHoldStart);
    window.addEventListener('cursor:holdend', onHoldEnd);
    window.addEventListener('cursor:holdprogress', onHoldProgress as EventListener);

    return () => {
      window.removeEventListener('cursor:holdstart', onHoldStart);
      window.removeEventListener('cursor:holdend', onHoldEnd);
      window.removeEventListener('cursor:holdprogress', onHoldProgress as EventListener);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className={`${styles.dot} ${isHovering ? styles.expanded : ''} ${isHolding ? styles.holding : ''}`}
      />
      <div
        ref={ringRef}
        className={`${styles.ring} ${isHovering ? styles.expanded : ''} ${isHolding ? styles.holding : ''}`}
      />
      <div
        ref={progressRingRef}
        className={`${styles.progressRing} ${showProgress ? styles.visible : ''}`}
      >
        <svg width="56" height="56" viewBox="0 0 56 56">
          <circle ref={progressCircleRef} cx="28" cy="28" r="22" />
        </svg>
      </div>
    </>
  );
}
