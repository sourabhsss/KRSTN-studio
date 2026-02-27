'use client';

import { useRef, useEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import styles from './Contact.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    const headline = headlineRef.current;
    if (!section || !headline) return;

    gsap.fromTo(
      headline,
      { opacity: 0, y: 60 },
      {
        opacity: 1,
        y: 0,
        duration: 1.1,
        ease: 'expo.out',
        scrollTrigger: {
          trigger: section,
          start: 'top 70%',
        },
      }
    );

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
          start: 'top 65%',
        },
      }
    );
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    // Mock submit
    alert(`Thank you! We'll be in touch at ${email}`);
    setEmail('');
  };

  return (
    <section ref={sectionRef} id="contact" className={styles.section}>
      <div className={styles.glow} aria-hidden="true" />

      <div className={styles.inner}>
        <p className={styles.label} data-fade>Get in Touch</p>

        <h2 ref={headlineRef} className={styles.headline}>
          Let&apos;s work
          <span className={styles.headlineAccent}>together.</span>
        </h2>

        <form className={styles.emailRow} onSubmit={handleSubmit} data-fade>
          <input
            type="email"
            className={styles.emailInput}
            placeholder="hello@yourcompany.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit" className={styles.sendBtn} data-cursor="hover" aria-label="Send">
            <ArrowUpRight size={18} />
          </button>
        </form>
      </div>

      <div className={styles.inner}>
        <div className={styles.divider} />
        <footer className={styles.footer}>
          <span className={styles.footerLeft}>
            © 2025 KRSTN Studio. All rights reserved.
          </span>
          <div className={styles.footerRight}>
            {['Instagram', 'LinkedIn', 'GitHub'].map((social) => (
              <a key={social} href="#" className={styles.footerLink} data-cursor="hover">
                {social}
              </a>
            ))}
            <button
              className={styles.backTop}
              data-cursor="hover"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              <ArrowUp size={11} />
              Top
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
}
