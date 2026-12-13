"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { projects, type Project } from "@/content/projects";
import { Reveal, RevealLines } from "../Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Selected work. Two staggered columns (Detroit staircase), identical cells
 * with micro tags (Phantom). Cards are placeholders until content is added
 * in src/content/projects.ts.
 */
export function Work() {
  return (
    <section id="work" className="section pt-0">
      <div className="wrap">
        <div className="mb-[clamp(56px,8vw,120px)] grid grid-cols-12 items-end gap-x-6 gap-y-6 border-t border-line pt-[var(--section-y)]">
          <Reveal className="col-span-12 md:col-span-3">
            <p className="meta text-mute">(02) Selected work</p>
          </Reveal>
          <RevealLines
            as="h2"
            className="col-span-12 text-[clamp(56px,9vw,150px)] leading-[0.9] font-light tracking-[-0.05em] md:col-span-7"
            lines={[
              "Selected",
              <em key="w" className="font-serif tracking-[-0.02em]">
                work
              </em>,
            ]}
          />
          <Reveal delay={0.1} className="col-span-12 md:col-span-2 md:text-right">
            <p className="meta">
              ({String(projects.length).padStart(2, "0")})
              <br />
              <span className="text-mute">Case studies soon</span>
            </p>
          </Reveal>
        </div>

        <ul className="grid grid-cols-1 gap-x-[clamp(20px,3vw,48px)] gap-y-[clamp(56px,8vw,112px)] md:grid-cols-2">
          {projects.map((p, i) => (
            <li key={p.slug} className={i % 2 === 1 ? "md:pt-[clamp(80px,14vw,240px)]" : undefined}>
              <ProjectCard project={p} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const content = (
    <>
      <motion.div
        initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
        whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
        viewport={{ once: true, margin: "0px 0px -15% 0px" }}
        transition={{ duration: 1.2, ease: EASE }}
        className="relative aspect-[4/3] overflow-hidden rounded-[6px]"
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
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            ) : (
              <div className="placeholder-hatch flex h-full w-full flex-col justify-between p-4">
                <span className="meta font-mono text-mute">
                  ({String(index + 1).padStart(2, "0")})
                </span>
                <span className="self-center font-serif text-[clamp(28px,3vw,44px)] text-ink/40 italic">
                  Coming soon
                </span>
                <span className="meta self-end font-mono text-mute">Placeholder</span>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-[18px] leading-tight font-medium tracking-[-0.01em]">{project.client}</p>
          <p className="text-[18px] leading-tight text-mute">{project.title}</p>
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

  if (project.href && !project.placeholder) {
    return (
      <a href={project.href} className="group block">
        {content}
      </a>
    );
  }
  return <div className="group">{content}</div>;
}
