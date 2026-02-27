'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { processSteps } from '@/app/data/mockData';
import styles from './Process.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Process() {
  const sectionRef = useRef<HTMLElement>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pathRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Animate each step in
    stepRefs.current.forEach((el, i) => {
      if (!el) return;
      gsap.fromTo(
        el,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay: i * 0.12,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 65%',
            onEnter: () => el.classList.add(styles.visible),
          },
        }
      );
    });

    // Animate connector line
    const path = pathRef.current;
    if (path) {
      const len = path.getTotalLength?.() ?? 1000;
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
      gsap.to(path, {
        strokeDashoffset: 0,
        duration: 1.8,
        ease: 'power2.inOut',
        scrollTrigger: {
          trigger: section,
          start: 'top 65%',
        },
      });
    }
  }, []);

  return (
    <section ref={sectionRef} id="process" className={styles.section}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <p className={styles.label}>How We Work</p>
        </div>

        <div className={styles.steps} style={{ position: 'relative' }}>
          {/* SVG Connector line (desktop only) */}
          <div className={styles.connectorLine} aria-hidden="true">
            <svg
              width="100%"
              height="2"
              viewBox="0 0 800 2"
              preserveAspectRatio="none"
              style={{ position: 'absolute', top: 0, left: 0, right: 0, width: '100%', overflow: 'visible' }}
            >
              <path
                ref={pathRef}
                d="M0 1 L800 1"
                stroke="rgba(240,240,238,0.1)"
                strokeWidth="1"
                fill="none"
                className={styles.connectorPath}
              />
            </svg>
          </div>

          {processSteps.map((step, i) => (
            <div
              key={step.number}
              className={styles.step}
              ref={(el) => { stepRefs.current[i] = el; }}
              style={{ transitionDelay: `${i * 0.12}s` }}
            >
              <div className={styles.stepDot} />
              <div className={styles.stepNum}>{step.number}</div>
              <h3 className={styles.stepTitle}>{step.title}</h3>
              <p className={styles.stepDesc}>{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
