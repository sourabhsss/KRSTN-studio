'use client';

import { useRef, useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight } from 'lucide-react';
import { projects } from '@/app/data/mockData';
import ProjectCard from './ProjectCard';
import styles from './Projects.module.css';

gsap.registerPlugin(ScrollTrigger);

export default function Projects() {
  const trackRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const isDragging = useRef(false);
  const startX = useRef(0);
  const currentX = useRef(0);
  const targetX = useRef(0);
  const velocity = useRef(0);
  const lastX = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const track = trackRef.current;
    const wrapper = wrapperRef.current;
    if (!track || !wrapper) return;

    let maxScroll = 0;

    const calcMax = () => {
      maxScroll = -(track.scrollWidth - wrapper.clientWidth);
    };
    calcMax();
    window.addEventListener('resize', calcMax);

    const clamp = (val: number, min: number, max: number) =>
      Math.min(Math.max(val, min), max);

    // Inertia animation loop
    const animateInertia = () => {
      velocity.current *= 0.92;
      targetX.current += velocity.current;
      targetX.current = clamp(targetX.current, maxScroll, 0);
      currentX.current += (targetX.current - currentX.current) * 0.1;

      track.style.transform = `translateX(${currentX.current}px)`;
      rafRef.current = requestAnimationFrame(animateInertia);
    };
    rafRef.current = requestAnimationFrame(animateInertia);

    const onPointerDown = (e: PointerEvent) => {
      isDragging.current = true;
      startX.current = e.clientX - currentX.current;
      lastX.current = e.clientX;
      velocity.current = 0;
      wrapper.style.cursor = 'grabbing';
      track.style.transition = 'none';
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      velocity.current = (e.clientX - lastX.current) * 1.2;
      lastX.current = e.clientX;
      targetX.current = e.clientX - startX.current;
      targetX.current = clamp(targetX.current, maxScroll - 80, 80);
    };

    const onPointerUp = () => {
      isDragging.current = false;
      wrapper.style.cursor = 'grab';
      // Snap back if overscrolled
      targetX.current = clamp(targetX.current, maxScroll, 0);
    };

    wrapper.style.cursor = 'grab';
    wrapper.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // Section entrance animation
    const section = sectionRef.current;
    if (section) {
      gsap.fromTo(
        section.querySelectorAll('[data-card]'),
        { opacity: 0, y: 60 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
          },
        }
      );

      gsap.fromTo(
        section.querySelectorAll('[data-header-item]'),
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
          },
        }
      );
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      wrapper.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', calcMax);
    };
  }, []);

  return (
    <section ref={sectionRef} id="work" className={styles.section}>
      <div className={styles.header}>
        <span className={styles.title} data-header-item>Selected Work</span>
        <a href="#" className={styles.viewAll} data-header-item data-cursor="hover">
          View All Projects
          <ArrowRight size={12} />
        </a>
      </div>

      <div ref={wrapperRef} className={styles.dragWrapper}>
        <div ref={trackRef} className={styles.track}>
          {projects.map((project) => (
            <div key={project.id} data-card>
              <ProjectCard project={project} />
            </div>
          ))}
        </div>
      </div>

      <div className={styles.dragHint}>
        <div className={styles.dragLine} />
        <span className={styles.dragLabel}>Drag to explore</span>
        <div className={styles.dragLine} />
      </div>
    </section>
  );
}
