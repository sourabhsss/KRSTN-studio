'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { stats } from '@/app/data/mockData';
import styles from './About.module.css';

gsap.registerPlugin(ScrollTrigger);

const HEADLINE = 'We craft digital experiences that move people';

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const statRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const section = sectionRef.current;
    const headline = headlineRef.current;
    if (!section || !headline) return;

    // Animate chars
    const chars = headline.querySelectorAll(`.${styles.char}`);
    gsap.to(chars, {
      y: 0,
      opacity: 1,
      duration: 1.1,
      stagger: 0.018,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: headline,
        start: 'top 80%',
      },
    });

    // Animate stats counters
    statRefs.current.forEach((el, i) => {
      if (!el) return;
      const valueEl = el.querySelector('[data-value]') as HTMLElement;
      if (!valueEl) return;
      const target = stats[i].value;
      let current = 0;

      gsap.to(
        { val: 0 },
        {
          val: target,
          duration: 1.8,
          ease: 'power3.out',
          delay: i * 0.1,
          onUpdate: function () {
            current = Math.round(this.targets()[0].val);
            valueEl.textContent = String(current);
          },
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
          },
        }
      );
    });

    // Fade in body text and CTA
    gsap.fromTo(
      section.querySelectorAll('[data-fade]'),
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
        },
      }
    );
  }, []);

  // Split headline to chars
  const words = HEADLINE.split(' ');
  const renderedHeadline = words.map((word, wi) => (
    <span key={wi} className={styles.charWrapper}>
      {word.split('').map((char, ci) => (
        <span key={ci} className={styles.char}>
          {char}
        </span>
      ))}
      {wi < words.length - 1 && (
        <span className={`${styles.char} ${styles.space}`}>&nbsp;</span>
      )}
    </span>
  ));

  return (
    <section ref={sectionRef} id="about" className={styles.section}>
      <div className={styles.inner}>
        {/* Left: Headline + body */}
        <div>
          <p className={styles.label} data-fade>About</p>
          <h2 ref={headlineRef} className={styles.headline}>
            {renderedHeadline}
          </h2>
          <p className={styles.body} data-fade>
            Born in Wellington, grown globally. We are a multidisciplinary creative studio
            specialising in high-craft digital experiences — from interactive WebGL worlds
            to bespoke brand systems. Every pixel has purpose.
          </p>
          <a href="#contact" className={styles.cta} data-fade data-cursor="hover">
            Let&apos;s talk
            <ArrowRight size={14} />
          </a>
        </div>

        {/* Right: Stats */}
        <div className={styles.statsGrid}>
          {stats.map((stat, i) => (
            <div
              key={stat.label}
              className={styles.stat}
              ref={(el) => { statRefs.current[i] = el; }}
            >
              <div className={styles.statValue}>
                <span data-value>0</span>
                <span className={styles.statSuffix}>{stat.suffix}</span>
              </div>
              <p className={styles.statLabel}>{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
