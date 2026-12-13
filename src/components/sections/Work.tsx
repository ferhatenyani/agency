"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useRef, useState } from "react";
import { projects, type Project } from "@/content/projects";
import { colors } from "@/content/site";
import { Reveal, RevealLines } from "../Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Selected work. Desktop: two staggered columns (Detroit staircase).
 * Mobile: a full-bleed swipe carousel with snap points and a live counter.
 */
export function Work() {
  const trackRef = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);

  const onScroll = () => {
    const el = trackRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    const card = el.firstElementChild as HTMLElement | null;
    if (!card) return;
    setCurrent(Math.round(el.scrollLeft / (card.offsetWidth + 12)));
  };

  return (
    <section id="work" className="section pt-0">
      <div className="wrap">
        <div className="mb-[clamp(40px,8vw,120px)] grid grid-cols-12 items-end gap-x-6 gap-y-6 pt-[var(--section-y)]">
          <Reveal className="col-span-12 md:col-span-3">
            <p className="meta text-mute">(02) Selected work</p>
          </Reveal>
          <RevealLines
            as="h2"
            className="col-span-9 text-[clamp(64px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-7"
            lines={[
              "Selected",
              <em key="w" className="font-serif tracking-[-0.02em]">
                work
              </em>,
            ]}
          />
          <Reveal delay={0.1} className="col-span-3 text-right md:col-span-2">
            <p className="meta">
              <span className="font-mono md:hidden">
                {String(current + 1).padStart(2, "0")}/{String(projects.length).padStart(2, "0")}
              </span>
              <span className="hidden md:inline">({String(projects.length).padStart(2, "0")})</span>
              <br />
              <span className="text-mute">Concepts</span>
            </p>
          </Reveal>
        </div>
      </div>

      {/* mobile: horizontal snap track that bleeds off the edge; md+: grid */}
      <div className="md:wrap">
        <ul
          ref={trackRef}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2 [scrollbar-width:none] md:grid md:grid-cols-2 md:gap-x-[clamp(20px,3vw,48px)] md:gap-y-[clamp(56px,8vw,112px)] md:overflow-visible md:px-0 md:pb-0"
        >
          {projects.map((p, i) => (
            <li
              key={p.slug}
              className={`w-[84vw] shrink-0 snap-start md:w-auto ${i % 2 === 1 ? "md:pt-[clamp(80px,14vw,240px)]" : ""}`}
            >
              <ProjectCard project={p} index={i} />
            </li>
          ))}
        </ul>
        {/* mobile progress pixels */}
        <div aria-hidden className="mt-5 flex gap-1.5 px-[var(--gutter)] md:hidden">
          {projects.map((p, i) => (
            <span
              key={p.slug}
              className="h-2 transition-all duration-500"
              style={{ width: i === current ? 28 : 8, background: i === current ? colors[p.color] : "var(--line)" }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const color = colors[project.color];
  const content = (
    <>
      <motion.div
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 1.2, ease: EASE }}
        className="relative aspect-[4/5] overflow-hidden rounded-[6px] md:aspect-[4/3]"
        style={{ background: color }}
      >
        <motion.div
          initial={{ scale: 1.25 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 1.6, ease: EASE }}
          className="absolute inset-0"
        >
          <div className="h-full w-full transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.04]">
            {project.image ? (
              <Image
                src={project.image}
                alt={`${project.client}: ${project.title}`}
                fill
                sizes="(min-width: 768px) 50vw, 84vw"
                className="object-cover"
              />
            ) : (
              <div className="placeholder-hatch h-full w-full" />
            )}
          </div>
        </motion.div>
        <span className="meta absolute top-3 left-3 rounded-full bg-paper/90 px-2.5 py-1 font-mono text-ink backdrop-blur">
          ({String(index + 1).padStart(2, "0")}){project.concept ? " Concept" : ""}
        </span>
      </motion.div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[18px] leading-tight font-medium tracking-[-0.01em]">
            <span aria-hidden className="h-2.5 w-2.5 shrink-0" style={{ background: color }} />
            {project.client}
          </p>
          <p className="mt-0.5 text-[16px] leading-snug text-mute md:text-[18px]">{project.title}</p>
        </div>
        <span className="pt-1 font-mono text-[12px] text-mute">{project.year}</span>
      </div>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {project.tags.map((t) => (
          <li key={t} className="rounded-full bg-paper-2 px-2.5 py-1 font-mono text-[11px] uppercase text-ink/70">
            {t}
          </li>
        ))}
      </ul>
    </>
  );

  if (project.href && !project.concept) {
    return (
      <a href={project.href} className="group block">
        {content}
      </a>
    );
  }
  return <div className="group">{content}</div>;
}
