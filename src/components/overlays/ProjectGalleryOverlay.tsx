"use client";

import { useRef, useState, useCallback, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Building2,
  Cpu,
  Shield,
  Activity,
  Landmark,
  Layers,
  Award,
  Coins,
  Dices,
  KeyRound,
  RefreshCw,
  GitBranch,
  Image as ImageIcon,
  Lock,
  Globe,
  Search,
  X,
  Code2,
  MessageSquare,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { filterProjectsByQuery } from "@/lib/portfolio";
import { CINEMA_EASE } from "@/components/SectionCurves";
import { RevealItem, ScrollRevealGroup } from "@/components/ScrollReveal";

const ICON_MAP: Record<
  ProjectItem["iconKey"],
  React.ComponentType<{ className?: string }>
> = {
  building: Building2,
  cpu: Cpu,
  shield: Shield,
  activity: Activity,
  landmark: Landmark,
  layers: Layers,
  award: Award,
  coins: Coins,
  dice: Dices,
  key: KeyRound,
  refresh: RefreshCw,
  gitbranch: GitBranch,
  image: ImageIcon,
  lock: Lock,
  globe: Globe,
};

function GalleryCard({
  project,
  index,
  isDarkLab,
  isFiltering,
  onSelect,
  onAskAmit,
}: {
  project: ProjectItem;
  index: number;
  isDarkLab: boolean;
  isFiltering: boolean;
  onSelect: () => void;
  onAskAmit: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  const handleLeave = useCallback(() => {
    setHovered(false);
  }, []);

  const Icon = ICON_MAP[project.iconKey] || Cpu;

  // Alternating zoom-bloom & tilt-unfold rhythm across columns (0ms, 110ms, 220ms column stagger)
  const colDelay = (index % 3) * 110;
  const cardPreset = index % 2 === 0 ? "zoom-bloom" : "tilt-unfold";

  const cardSurface = (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleLeave}
      className={`gpu-card card-hover-lift card-sheen-sweep relative h-full rounded-[24px] flex flex-col overflow-hidden ${
        isDarkLab
          ? "specular-surface-dark bg-[#1C120C] shadow-[inset_0_1px_0_rgba(250,246,240,0.08),0_22px_54px_-28px_rgba(0,0,0,0.85)] hover:shadow-[inset_0_1px_0_rgba(255,138,61,0.28),0_32px_68px_-24px_rgba(232,93,4,0.38)]"
          : "specular-surface bg-[#FFFCF7] shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_38px_-24px_rgba(20,14,11,0.22)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,1),0_30px_64px_-24px_rgba(232,93,4,0.3)]"
      }`}
    >
      <span aria-hidden="true" className="card-sheen-beam" />

      <div className="relative z-10 p-6 flex flex-col flex-1">
        {/* Monospace Protocol Metadata Header */}
        <div
          className={`flex items-center justify-between gap-3 text-xs font-mono-tabular mb-4 ${
            isDarkLab ? "text-[#A69688]" : "text-[#6E5F54]"
          }`}
        >
          <span className="truncate">
            <span
              className={
                isDarkLab
                  ? "text-[#FF6B1A] font-semibold"
                  : "text-[#C84B04] font-semibold"
              }
            >
              {project.network}
            </span>
            <span
              aria-hidden="true"
              className={
                isDarkLab
                  ? "mx-1.5 text-[#FAF6F0]/25"
                  : "mx-1.5 text-[#16100C]/25"
              }
            >
              ·
            </span>
            <span>{project.standard}</span>
          </span>
        </div>

        {/* Icon + Title (inner beat +140ms) */}
        <div className="flex items-start gap-3.5 mb-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-300 ${
              hovered ? "scale-110" : ""
            } ${
              isDarkLab
                ? "bg-[#120B07] text-[#FF6B1A] shadow-[inset_0_1px_0_rgba(255,138,61,0.2)]"
                : "bg-[#F3EAE0] text-[#E85D04] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]"
            }`}
          >
            <Icon className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            {isFiltering ? (
              <h3
                className={`font-display text-lg font-bold tracking-[-0.025em] leading-snug transition-colors ${
                  hovered
                    ? isDarkLab
                      ? "text-[#FF6B1A]"
                      : "text-[#E85D04]"
                    : isDarkLab
                    ? "text-[#FAF6F0]"
                    : "text-[#16100C]"
                }`}
              >
                {project.title}
              </h3>
            ) : (
              <RevealItem preset="mask-rise" delay={colDelay + 140}>
                <h3
                  className={`font-display text-lg font-bold tracking-[-0.025em] leading-snug transition-colors ${
                    hovered
                      ? isDarkLab
                        ? "text-[#FF6B1A]"
                        : "text-[#E85D04]"
                      : isDarkLab
                      ? "text-[#FAF6F0]"
                      : "text-[#16100C]"
                  }`}
                >
                  {project.title}
                </h3>
              </RevealItem>
            )}
            <p
              className={`text-xs font-mono-tabular font-medium mt-0.5 ${
                isDarkLab ? "text-[#FF6B1A]" : "text-[#C84B04]"
              }`}
            >
              {project.metric}
            </p>
          </div>
        </div>

        {/* Humanized 2-sentence description (inner beat +220ms) */}
        {isFiltering ? (
          <p
            className={`text-sm leading-relaxed flex-1 mb-4 ${
              isDarkLab ? "text-[#D8CEC4]" : "text-[#4A3F37]"
            }`}
          >
            {project.description}
          </p>
        ) : (
          <RevealItem
            preset="zoom-bloom"
            delay={colDelay + 220}
            className="flex-1 mb-4"
          >
            <p
              className={`text-sm leading-relaxed ${
                isDarkLab ? "text-[#D8CEC4]" : "text-[#4A3F37]"
              }`}
            >
              {project.description}
            </p>
          </RevealItem>
        )}

        {/* Tactile Tech Stack Tags (inner beat +260ms) */}
        {isFiltering ? (
          <div className="flex flex-wrap items-center gap-1.5 mb-5">
            {project.tech.map((techItem) => (
              <span
                key={techItem}
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono-tabular transition-transform duration-150 hover:-translate-y-0.5 ${
                  isDarkLab
                    ? "bg-[#251811] text-[#B9ABA0] hover:text-[#FAF6F0]"
                    : "bg-[#F3EAE0]/90 text-[#5D4F46] hover:text-[#16100C]"
                }`}
              >
                {techItem}
              </span>
            ))}
          </div>
        ) : (
          <RevealItem preset="pop-wave" delay={colDelay + 260}>
            <div className="flex flex-wrap items-center gap-1.5 mb-5">
              {project.tech.map((techItem) => (
                <span
                  key={techItem}
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono-tabular transition-transform duration-150 hover:-translate-y-0.5 ${
                    isDarkLab
                      ? "bg-[#251811] text-[#B9ABA0] hover:text-[#FAF6F0]"
                      : "bg-[#F3EAE0]/90 text-[#5D4F46] hover:text-[#16100C]"
                  }`}
                >
                  {techItem}
                </span>
              ))}
            </div>
          </RevealItem>
        )}

        {/* Action Bar */}
        <div className="pt-2 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSelect}
              className={`group/btn btn-spring btn-cta-sheen inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                isDarkLab
                  ? "bg-[#E85D04] hover:bg-[#D14F00] text-[#FAF6F0]"
                  : "bg-[#16100C] hover:bg-[#E85D04] text-[#FAF6F0]"
              }`}
            >
              <span className="relative z-10">Case Study</span>
              <ArrowUpRight
                className="relative z-10 w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onAskAmit}
              className={`btn-spring inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                isDarkLab
                  ? "bg-[#120B07] hover:bg-[#261810] text-[#FAF6F0]"
                  : "bg-[#F3EAE0] hover:bg-[#16100C] text-[#16100C] hover:text-[#FAF6F0]"
              }`}
            >
              <MessageSquare
                className="w-3.5 h-3.5 text-[#E85D04]"
                aria-hidden="true"
              />
              <span>Ask Amit</span>
            </button>
          </div>

          <div
            className={`flex items-center gap-4 text-xs font-semibold ${
              isDarkLab ? "text-[#D8CEC4]" : "text-[#4A3F37]"
            }`}
          >
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/link inline-flex items-center gap-1 hover:text-[#E85D04] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Live App</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            )}
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              className="group/link inline-flex items-center gap-1 hover:text-[#E85D04] transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );

  // Filtering/searching stays instant and 100% lag-free with lightweight CSS fade-scale
  if (isFiltering) {
    return <div className="h-full archive-filter-enter">{cardSurface}</div>;
  }

  return (
    <ScrollRevealGroup className="h-full">
      <RevealItem preset={cardPreset} delay={colDelay} className="h-full">
        {cardSurface}
      </RevealItem>
    </ScrollRevealGroup>
  );
}

export default function ProjectGalleryOverlay({
  variant,
  onClose,
  projects,
  title,
  onProjectClick,
  onAskAmit,
}: {
  variant: "fullstack" | "core";
  onClose: () => void;
  projects: ProjectItem[];
  title: string;
  onProjectClick: (project: ProjectItem) => void;
  onAskAmit: (project: ProjectItem) => void;
}) {
  const prefersReducedMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const isDarkLab = variant === "core";
  const isFiltering = query.trim().length > 0;

  const filteredProjects = useMemo(
    () => filterProjectsByQuery(projects, query),
    [projects, query]
  );

  return (
    <motion.div
      data-testid="project-gallery-overlay"
      data-variant={variant}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} Archive`}
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.24, ease: CINEMA_EASE }}
      className="fixed inset-0 z-[150] overflow-hidden backdrop-blur-md bg-[#140E0B]/60"
    >
      <motion.div
        initial={
          prefersReducedMotion ? false : { opacity: 0, y: 24, scale: 0.95 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={
          prefersReducedMotion ? undefined : { opacity: 0, y: 18, scale: 0.96 }
        }
        transition={{ duration: 0.42, ease: CINEMA_EASE }}
        className={`relative h-full w-full overflow-hidden transform-gpu [backface-visibility:hidden] ${
          isDarkLab
            ? "bg-[#120B07] text-[#FAF6F0] silk-grain-dark"
            : "bg-[#FAF5EE] text-[#140E0B] silk-grain"
        }`}
      >
        {/* Ambient Studio Light Ribbons */}
        {isDarkLab ? (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 left-[12%] w-[640px] h-[420px] rounded-full opacity-55"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(232, 93, 4, 0.32) 0%, rgba(244, 140, 6, 0.14) 44%, rgba(18, 11, 7, 0) 76%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-10%] right-[6%] w-[560px] h-[380px] rounded-full opacity-45"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(244, 140, 6, 0.24) 0%, rgba(200, 90, 23, 0.1) 48%, rgba(18, 11, 7, 0) 76%)",
              }}
            />
          </>
        ) : (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 right-[8%] w-[680px] h-[420px] rounded-full opacity-75"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(244, 140, 6, 0.22) 0%, rgba(232, 93, 4, 0.1) 46%, rgba(250, 245, 238, 0) 74%)",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[-8%] left-[4%] w-[580px] h-[380px] rounded-full opacity-60"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(232, 93, 4, 0.16) 0%, rgba(244, 140, 6, 0.08) 46%, rgba(250, 245, 238, 0) 74%)",
              }}
            />
          </>
        )}

        {/* Dedicated full-viewport scrollable container */}
        <div
          data-testid="gallery-scroll-container"
          className="relative z-10 h-full w-full overflow-y-auto overflow-x-clip overscroll-contain"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {/* Sticky Header (ZERO backdrop-blur inside scroll container): diag-tl Title vs diag-br Search/Controls */}
          <div
            className={`sticky top-0 z-20 overflow-x-clip ${
              isDarkLab
                ? "bg-[#120B07]/98 shadow-[0_14px_32px_-20px_rgba(0,0,0,0.85)]"
                : "bg-[#FAF5EE]/98 shadow-[0_14px_32px_-22px_rgba(20,14,11,0.16)]"
            }`}
          >
            <ScrollRevealGroup className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
              <RevealItem preset="diag-tl" delay={0}>
                <h2
                  className={`font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] ${
                    isDarkLab ? "text-[#FAF6F0]" : "text-[#16100C]"
                  }`}
                >
                  {title}
                </h2>
              </RevealItem>

              <RevealItem preset="diag-br" delay={120}>
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div className="relative flex-1 sm:w-72">
                    <Search
                      className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                        isDarkLab ? "text-[#A69688]" : "text-[#6E5F54]"
                      }`}
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Filter by protocol or standard"
                      aria-label="Filter projects by protocol or standard"
                      className={`w-full h-11 pl-10 pr-3 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#E85D04]/45 transition-shadow ${
                        isDarkLab
                          ? "bg-[#1C120C] text-[#FAF6F0] placeholder:text-[#A69688] shadow-[inset_0_1px_0_rgba(250,246,240,0.08)]"
                          : "bg-[#FFFCF7] text-[#16100C] placeholder:text-[#6E5F54] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_6px_18px_-14px_rgba(20,14,11,0.3)]"
                      }`}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close project gallery"
                    className={`btn-spring inline-flex items-center justify-center w-11 h-11 rounded-full shrink-0 cursor-pointer ${
                      isDarkLab
                        ? "bg-[#E85D04] text-[#FAF6F0] hover:bg-[#D14F00]"
                        : "bg-[#16100C] text-[#FAF6F0] hover:bg-[#E85D04]"
                    }`}
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </RevealItem>
            </ScrollRevealGroup>
          </div>

          {/* 3-Column Alternating zoom-bloom & tilt-unfold Grid (NO layout prop, ZERO layout thrash) */}
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 pb-24">
            {filteredProjects.length === 0 ? (
              <div
                className={`archive-filter-enter p-10 sm:p-12 rounded-2xl text-center ${
                  isDarkLab
                    ? "bg-[#1C120C] shadow-[inset_0_1px_0_rgba(250,246,240,0.08)]"
                    : "bg-[#FFFCF7] shadow-[0_14px_38px_-24px_rgba(20,14,11,0.22)]"
                }`}
              >
                <p
                  className={`font-display text-lg font-bold mb-1 ${
                    isDarkLab ? "text-[#FAF6F0]" : "text-[#16100C]"
                  }`}
                >
                  No matching protocols
                </p>
                <p
                  className={`text-sm mb-4 ${
                    isDarkLab ? "text-[#D8CEC4]" : "text-[#4A3F37]"
                  }`}
                >
                  Try clearing your filter query to browse the full archive.
                </p>
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="btn-spring btn-cta-sheen inline-flex items-center justify-center min-h-[44px] px-5 py-2 rounded-full bg-[#E85D04] text-[#FAF6F0] text-xs font-semibold cursor-pointer"
                >
                  <span className="relative z-10">Reset Filter</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProjects.map((project, index) => (
                  <GalleryCard
                    key={project.id}
                    project={project}
                    index={index}
                    isDarkLab={isDarkLab}
                    isFiltering={isFiltering}
                    onSelect={() => onProjectClick(project)}
                    onAskAmit={() => onAskAmit(project)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}