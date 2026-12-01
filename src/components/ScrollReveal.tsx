"use client";

import React, { useEffect, useRef } from "react";

export type RevealPreset =
  | "mask-rise"
  | "zoom-bloom"
  | "lens-pull"
  | "bank-left"
  | "bank-right"
  | "tilt-unfold"
  | "diag-tl"
  | "diag-br"
  | "pop-wave";

// Module-level singleton IntersectionObservers: ZERO React state, ZERO re-renders during scroll
let enterObserver: IntersectionObserver | null = null;
let exitObserver: IntersectionObserver | null = null;

function isReducedMotionPreferred(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getObservers(): {
  enter: IntersectionObserver;
  exit: IntersectionObserver;
} | null {
  if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") {
    return null;
  }

  if (!enterObserver) {
    enterObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          if (entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            if (target.dataset.reveal !== "in") {
              target.dataset.reveal = "in";
            }
          }
        }
      },
      {
        threshold: 0.06,
        rootMargin: "0px 0px -30px 0px",
      }
    );
  }

  if (!exitObserver) {
    exitObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i];
          // Reset silently to "out" ONLY once completely off-screen above or below (zero edge flicker)
          if (!entry.isIntersecting) {
            const target = entry.target as HTMLElement;
            if (target.dataset.reveal !== "out") {
              target.dataset.reveal = "out";
            }
          }
        }
      },
      {
        threshold: 0,
        rootMargin: "60px 0px 60px 0px",
      }
    );
  }

  return { enter: enterObserver, exit: exitObserver };
}

/**
 * Registers a stationary DOM element with the singleton enter/exit GPU reveal observers.
 * Returns a cleanup callback that unobserves the node on unmount.
 */
export function useScrollRevealRef<T extends HTMLElement = HTMLDivElement>(
  disabled = false
): React.RefObject<T | null> {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (disabled || isReducedMotionPreferred()) {
      el.dataset.reveal = "in";
      return;
    }

    const observers = getObservers();
    if (!observers) {
      el.dataset.reveal = "in";
      return;
    }

    // Ensure initial "out" state paints on frame 1 before observing so above-the-fold elements animate smoothly
    if (el.dataset.reveal !== "in") {
      el.dataset.reveal = "out";
    }

    let rafId = 0;
    let observed = false;

    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      if (!ref.current) return;
      observed = true;
      observers.enter.observe(el);
      observers.exit.observe(el);
    });

    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      if (observed) {
        observers.enter.unobserve(el);
        observers.exit.unobserve(el);
      }
    };
  }, [disabled]);

  return ref;
}

interface ScrollRevealGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  disabled?: boolean;
}

/**
 * Stationary outer observer wrapper. Never translates itself, so inner transforms
 * never disturb IntersectionObserver bounds or trigger edge flicker.
 */
export function ScrollRevealGroup({
  children,
  className = "",
  disabled = false,
  ...rest
}: ScrollRevealGroupProps) {
  const ref = useScrollRevealRef<HTMLDivElement>(disabled);

  return (
    <div
      ref={ref}
      data-reveal={disabled ? "in" : "out"}
      className={className}
      {...rest}
    >
      {children}
    </div>
  );
}

interface RevealItemProps extends React.HTMLAttributes<HTMLDivElement> {
  preset: RevealPreset;
  delay?: number;
  duration?: number;
  children: React.ReactNode;
  maskClassName?: string;
}

/**
 * Pure GPU compositor animated child controlled by its nearest ancestor ScrollRevealGroup.
 * Animates strictly `transform` and `opacity` off the main JS thread at 60-120fps.
 */
export function RevealItem({
  preset,
  delay = 0,
  duration,
  children,
  className = "",
  maskClassName = "",
  style,
  ...rest
}: RevealItemProps) {
  const customStyle = {
    ...style,
    "--rev-delay": `${delay}ms`,
    ...(duration !== undefined ? { "--rev-dur": `${duration}ms` } : {}),
  } as React.CSSProperties;

  if (preset === "mask-rise") {
    return (
      <div className={`overflow-hidden pb-[0.08em] -mb-[0.08em] ${maskClassName}`}>
        <div
          data-rev="mask-rise"
          className={`rev-item ${className}`}
          style={customStyle}
          {...rest}
        >
          {children}
        </div>
      </div>
    );
  }

  return (
    <div
      data-rev={preset}
      className={`rev-item ${className}`}
      style={customStyle}
      {...rest}
    >
      {children}
    </div>
  );
}

interface ScrollRevealProps {
  preset: RevealPreset;
  delay?: number;
  duration?: number;
  className?: string;
  innerClassName?: string;
  disabled?: boolean;
  children: React.ReactNode;
}

/**
 * Standalone stationary-outer + GPU-inner scroll reveal component.
 */
export default function ScrollReveal({
  preset,
  delay = 0,
  duration,
  className = "",
  innerClassName = "",
  disabled = false,
  children,
}: ScrollRevealProps) {
  return (
    <ScrollRevealGroup disabled={disabled} className={className}>
      <RevealItem
        preset={preset}
        delay={delay}
        duration={duration}
        className={innerClassName}
      >
        {children}
      </RevealItem>
    </ScrollRevealGroup>
  );
}
