'use client';

import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/app/data/mockData';
import styles from './ProjectCard.module.css';

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 8}deg) scale(1.02)`;
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(800px) rotateY(0deg) rotateX(0deg) scale(1)';
  };

  return (
    <div
      ref={cardRef}
      className={styles.card}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      data-cursor="hover"
    >
      {/* Accent top line */}
      <div
        className={styles.accentLine}
        style={{ background: project.accentColor }}
      />

      {/* Project image */}
      <div className={styles.imageWrapper}>
        <img
          src={project.imageUrl}
          alt={project.title}
          className={styles.image}
          draggable={false}
        />
      </div>

      {/* Overlay gradient */}
      <div className={styles.overlay} />

      {/* Arrow icon */}
      <div className={styles.arrow}>
        <ArrowUpRight className={styles.arrowIcon} />
      </div>

      {/* Project info */}
      <div className={styles.info}>
        <span className={styles.number}>{project.id}</span>
        <h3 className={styles.title}>{project.title}</h3>
        <div className={styles.meta}>
          <span className={styles.category}>{project.category}</span>
          <span className={styles.year}>{project.year}</span>
        </div>
      </div>
    </div>
  );
}
