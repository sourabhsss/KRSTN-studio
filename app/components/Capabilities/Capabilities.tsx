'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { services } from '@/app/data/mockData';
import styles from './Capabilities.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Capabilities() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Fade in header block
    gsap.fromTo(
      section.querySelectorAll('[data-fade]'),
      { opacity: 0, y: 36 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.13,
        ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 70%' },
      }
    );

    // Stagger service rows from left
    rowRefs.current.forEach((el, i) => {
      if (!el) return;
      gsap.fromTo(
        el,
        { opacity: 0, x: -48 },
        {
          opacity: 1,
          x: 0,
          duration: 0.85,
          delay: i * 0.07,
          ease: 'expo.out',
          scrollTrigger: { trigger: section, start: 'top 58%' },
        }
      );
    });

    // Headline word reveal
    const headline = headlineRef.current;
    if (headline) {
      const words = headline.querySelectorAll(`.${styles.revealWord}`);
      gsap.fromTo(
        words,
        { y: '110%', opacity: 0 },
        {
          y: '0%',
          opacity: 1,
          duration: 1.1,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: headline, start: 'top 78%' },
        }
      );
    }
  }, []);

  return (
    <section ref={sectionRef} id="capabilities" className={styles.section}>
      <div className={styles.inner}>

        {/* ── Left: Sticky header ── */}
        <div className={styles.header}>
          <p className={styles.label} data-fade>What We Do</p>
          <h2 ref={headlineRef} className={styles.headline}>
            {['Craft', 'without', 'compromise'].map((word, i) => (
              <span key={i} className={styles.revealLine}>
                <span className={styles.revealWord}>{word}</span>
              </span>
            ))}
          </h2>
          <p className={styles.subtext} data-fade>
            Five disciplines. One studio.
            <br />Zero compromise on quality.
          </p>
        </div>

        {/* ── Right: Service list ── */}
        <div className={styles.serviceList}>
          {/* Ghost number shown on hover */}
          <div
            className={`${styles.ghostNumber} ${hoveredIndex !== null ? styles.ghostVisible : ''}`}
            aria-hidden="true"
          >
            {hoveredIndex !== null ? services[hoveredIndex].number : services[0].number}
          </div>

          {services.map((service, i) => (
            <div
              key={service.number}
              className={`${styles.serviceRow} ${hoveredIndex === i ? styles.active : ''}`}
              ref={(el) => { rowRefs.current[i] = el; }}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Animated top-border sweep */}
              <div className={styles.rowGlow} aria-hidden="true" />

              <div className={styles.serviceLeft}>
                <span className={styles.serviceNum}>{service.number}</span>
                <div className={styles.serviceTitleWrap}>
                  <h3 className={styles.serviceTitle}>{service.title}</h3>
                  <p className={styles.serviceDesc}>{service.description}</p>
                </div>
              </div>

              <div className={styles.serviceRight}>
                <div className={styles.serviceTags}>
                  {service.tags.map((tag) => (
                    <span key={tag} className={styles.serviceTag}>{tag}</span>
                  ))}
                </div>
                <span className={styles.serviceArrow}>↗</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
