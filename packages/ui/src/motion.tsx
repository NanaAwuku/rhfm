import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { createElement, useEffect, useRef, useState } from "react";

import { cn } from "./cn";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  delay?: number;
  children: ReactNode;
}

export function Reveal({ as = "div", delay = 0, className, children, ...props }: RevealProps) {
  return createElement(
    as,
    {
      className: cn("reveal", className),
      style: delay ? { animationRange: `entry ${5 + delay / 40}% cover ${26 + delay / 30}%` } : undefined,
      ...props,
    },
    children,
  );
}

export function RevealGroup({
  children,
  className,
  step = 90,
  ...props
}: HTMLAttributes<HTMLDivElement> & { step?: number }) {
  return (
    <div className={className} {...props}>
      {Array.isArray(children)
        ? children.map((child, index) => (
            <Reveal key={index} delay={index * step}>
              {child}
            </Reveal>
          ))
        : children}
    </div>
  );
}

interface MarqueeProps {
  children: ReactNode;
  className?: string;
  duration?: number;
  reverse?: boolean;
}

export function Marquee({ children, className, duration = 45, reverse = false }: MarqueeProps) {
  return (
    <div className={cn("group flex overflow-hidden", className)}>
      <div
        className="flex shrink-0 animate-marquee items-center group-hover:[animation-play-state:paused] motion-reduce:animate-none"
        style={{
          animationDuration: `${duration}s`,
          animationDirection: reverse ? "reverse" : undefined,
        }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}

export function CountUp({
  value,
  duration = 1600,
  className,
}: {
  value: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const done = useRef(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting || done.current) return;
        done.current = true;
        observer.disconnect();

        const start = performance.now();
        let frame = 0;

        const tick = (now: number) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
          setDisplay(Math.round(eased * value));
          if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
      },
      { threshold: 0.4 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

export function Magnetic({
  children,
  className,
  strength = 0.28,
}: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (prefersReducedMotion()) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    let frame = 0;

    const move = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = node.getBoundingClientRect();
        const x = event.clientX - (rect.left + rect.width / 2);
        const y = event.clientY - (rect.top + rect.height / 2);
        node.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
      });
    };

    const reset = () => {
      cancelAnimationFrame(frame);
      node.style.transform = "";
    };

    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", reset);
    };
  }, [strength]);

  return (
    <div
      ref={ref}
      className={cn("inline-block transition-transform duration-500 ease-[var(--ease-spring)]", className)}
    >
      {children}
    </div>
  );
}

export function ScrollProgress({ className }: { className?: string }) {
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(CSS.supports("animation-timeline: scroll()"));
  }, []);

  if (!supported) return null;

  return (
    <div
      aria-hidden
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-gold-400",
        "[animation:progress-grow_linear_both] [animation-timeline:scroll()]",
        className,
      )}
    />
  );
}
