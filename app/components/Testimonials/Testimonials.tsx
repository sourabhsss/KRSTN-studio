'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { testimonials } from '@/app/data/mockData';
import styles from './Testimonials.module.css';

gsap.registerPlugin(ScrollTrigger);

const AWARDS = [
  'Awwwards SOTM',
  'FWA of the Day',
  'Webby Award',
  'CSS Design Awards',
  'Communication Arts',
  'D&AD Pencil',
  'One Show Gold',
  'Cannes Lions',
  'Lovie Award',
  'The Drum Award',
];

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const featuredRef = useRef<HTMLQuoteElement>(null);
  const cardRefs = useRef<(HTMLQuoteElement | null)[]>([]);
  const quoteMarkRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Label fade-in
    gsap.fromTo(
      section.querySelectorAll('[data-fade]'),
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: { trigger: section, start: 'top 72%' },
      }
    );

    // Quote mark grows in
    if (quoteMarkRef.current) {
      gsap.fromTo(
        quoteMarkRef.current,
        { opacity: 0, scale: 0.5, y: 20 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 1.2,
          ease: 'expo.out',
          scrollTrigger: { trigger: section, start: 'top 68%' },
        }
      );
    }

    // Featured quote: clip-path reveal from bottom
    if (featuredRef.current) {
      gsap.fromTo(
        featuredRef.current,
        { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          opacity: 1,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: section, start: 'top 60%' },
        }
      );
    }

    // Quote cards: staggered clip-path reveal
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      gsap.fromTo(
        el,
        { clipPath: 'inset(0 0 100% 0)', opacity: 0 },
        {
          clipPath: 'inset(0 0 0% 0)',
          opacity: 1,
          duration: 1,
          delay: i * 0.15,
          ease: 'expo.out',
          scrollTrigger: { trigger: section, start: 'top 55%' },
        }
      );
    });
  }, []);

  const [featured, ...rest] = testimonials;

  return (
    <section ref={sectionRef} id="recognition" className={styles.section}>

      {/* ── Marquee strip ── */}
      <div className={styles.marqueeStrip} aria-label="Awards and recognitions">
        <div className={styles.marqueeInner}>
          {[...AWARDS, ...AWARDS].map((award, i) => (
            <span key={i} className={styles.awardItem}>
              <span className={styles.awardDot}>✦</span>
              {award}
            </span>
          ))}
        </div>
      </div>

      <div className={styles.inner}>
        <p className={styles.label} data-fade>Recognition</p>

        {/* ── Featured quote ── */}
        <blockquote ref={featuredRef} className={styles.featuredQuote}>
          <span ref={quoteMarkRef} className={styles.quoteMark} aria-hidden="true">&ldquo;</span>
          <p className={styles.featuredText}>{featured.quote}</p>
          <footer className={styles.featuredAuthor}>
            <span className={styles.authorName}>{featured.author}</span>
            <span className={styles.authorMeta}>{featured.role} · {featured.company}</span>
          </footer>
        </blockquote>

        {/* ── Two cards ── */}
        <div className={styles.cardsGrid}>
          {rest.map((t, i) => (
            <blockquote
              key={t.author}
              className={styles.quoteCard}
              ref={(el) => { cardRefs.current[i] = el; }}
            >
              <p className={styles.cardText}>&ldquo;{t.quote}&rdquo;</p>
              <footer className={styles.cardAuthor}>
                <span className={styles.authorName}>{t.author}</span>
                <span className={styles.authorMeta}>{t.role} · {t.company}</span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>

    </section>
  );
}
