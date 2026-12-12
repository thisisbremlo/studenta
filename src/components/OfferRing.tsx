import { useEffect, useRef, useState, type ReactNode } from "react";
import { useLocale } from "@/i18n/locale";

export interface RingCard {
  key: string;
  href: string;
  external?: boolean;
  icon?: ReactNode;
  eyebrow?: string;
  title: string;
  detail: string;
  meta: string;
}

/**
 * The cards sit on a ring that turns while the page scrolls, as on
 * portfolios.here, and a drag turns it by hand. The front card names itself
 * under the ring. The turn is applied per frame on the DOM, so dragging and
 * scrolling never re-render the list.
 */
export function OfferRing({ cards }: { cards: RingCard[] }) {
  const { t } = useLocale();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const frontRef = useRef(0);
  const downAt = useRef<{ x: number; y: number } | null>(null);
  // The part of the turn that comes from the hand, in radians. Scroll adds to it.
  const dragTurn = useRef(0);
  const [front, setFront] = useState(0);

  useEffect(() => {
    const stage = stageRef.current;
    const els = cardRefs.current.filter((el): el is HTMLAnchorElement => Boolean(el));
    if (!stage || els.length === 0) return;

    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const step = (Math.PI * 2) / els.length;
    let radius = 900;
    let onScreen = true;
    let drag: { id: number; x: number; t: number; v: number } | null = null;
    let lastMoveAt = 0;
    let glideFrame = 0;
    let snapFrame = 0;

    const scrollTurn = () => (reduced ? 0 : window.scrollY * 0.0012);
    const totalTurn = () => scrollTurn() + dragTurn.current;

    const apply = () => {
      const width = els[0].offsetWidth || 280;
      const gap = width < 220 ? 12 : 20;
      radius = (els.length * (width + gap)) / (Math.PI * 2);
      const turn = totalTurn();

      for (let i = 0; i < els.length; i += 1) {
        // Cards come to the front in the order they are written.
        const angle = turn - i * step;
        const x = radius * Math.sin(angle);
        const z = radius * (Math.cos(angle) - 1);
        const el = els[i];
        // Angle folded into one turn, so cards at the back of the ring know where they are.
        const facing = Math.atan2(Math.sin(angle), Math.cos(angle));
        el.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${angle.toFixed(4)}rad)`;
        // Stack by depth, always positive so no engine paints a card behind the page.
        el.style.zIndex = String(1000 + Math.round((z + radius) * 0.5));

        // A card fades as it turns edge-on, so the thin sliver at the screen
        // edge never shows up bright, and nothing pops in or out.
        const facingCos = Math.cos(facing);
        const fade = Math.min(1, Math.max(0, (facingCos - 0.12) / 0.35));
        el.style.opacity = fade.toFixed(3);
        const off = facingCos < 0.12;
        el.style.visibility = off ? "hidden" : "visible";
        el.tabIndex = off ? -1 : 0;
      }

      const next = ((Math.round(turn / step) % els.length) + els.length) % els.length;
      if (next !== frontRef.current) {
        frontRef.current = next;
        setFront(next);
      }
    };

    apply();

    let queued = false;
    const onScroll = () => {
      // A hand turn gives way to the scroll, so the two never fight.
      cancelAnimationFrame(snapFrame);
      snapFrame = 0;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (onScreen) apply();
      });
    };

    // The ring is one screen tall. Past it there is nothing to turn, so the
    // long list below scrolls without 27 style writes per frame.
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) apply();
      },
      { rootMargin: "200px" },
    );
    observer.observe(stage);

    const stopGlide = () => {
      if (glideFrame) cancelAnimationFrame(glideFrame);
      glideFrame = 0;
    };
    const stopSnap = () => {
      if (snapFrame) cancelAnimationFrame(snapFrame);
      snapFrame = 0;
    };

    // After a hand turn the nearest card comes to the front, so the name under
    // the ring always sits under a card that is square to the screen.
    const snap = () => {
      const turn = totalTurn();
      const rest = Math.round(turn / step) * step - turn;
      if (Math.abs(rest) < 0.0015) return;
      if (reduced) {
        dragTurn.current += rest;
        apply();
        return;
      }
      const from = dragTurn.current;
      const to = from + rest;
      const at = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - at) / 200);
        const ease = 1 - Math.pow(1 - p, 3);
        dragTurn.current = from + (to - from) * ease;
        apply();
        snapFrame = p < 1 ? requestAnimationFrame(tick) : 0;
      };
      snapFrame = requestAnimationFrame(tick);
    };

    // A quick throw carries the ring on, then slows down. It never runs far:
    // a throw adds at most two cards, so the ring stays where the hand sent it.
    const glide = (velocity: number) => {
      if (reduced || Math.abs(velocity) < 0.0006) {
        snap();
        return;
      }
      let left = step * 2;
      let v = Math.max(-0.005, Math.min(0.005, velocity));
      let last = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(64, now - last);
        last = now;
        const add = Math.max(-left, Math.min(left, v * dt));
        dragTurn.current += add;
        left -= Math.abs(add);
        v *= Math.exp(-dt / 200);
        apply();
        if (left > 0.0005 && Math.abs(v) > 0.0003) {
          glideFrame = requestAnimationFrame(tick);
        } else {
          glideFrame = 0;
          snap();
        }
      };
      glideFrame = requestAnimationFrame(tick);
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      // The first finger owns the turn until it lifts.
      if (drag) return;
      stopGlide();
      stopSnap();
      lastMoveAt = performance.now();
      drag = { id: event.pointerId, x: event.clientX, t: lastMoveAt, v: 0 };
    };

    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      const now = performance.now();
      if (dx === 0) return;
      const dt = Math.max(8, now - drag.t);
      const perPx = Math.max(180, radius);
      drag.v = (dx / dt / perPx) * 0.8 + drag.v * 0.2;
      drag.x = event.clientX;
      drag.t = now;
      lastMoveAt = now;
      // One pixel of drag is one pixel of ring, so the cards keep up with the hand.
      dragTurn.current += dx / perPx;
      apply();
    };

    // A finger that rested before it left does not throw the ring.
    const endDrag = () => {
      if (!drag) return;
      const v = performance.now() - lastMoveAt < 90 ? drag.v : 0;
      drag = null;
      glide(v);
    };

    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      endDrag();
    };

    const onCancel = () => {
      // The browser took the gesture for a scroll. The scroll itself turns the ring.
      drag = null;
    };

    stage.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("blur", onCancel);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      observer.disconnect();
      stopGlide();
      stopSnap();
      stage.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("blur", onCancel);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [cards.length]);

  const current = cards[front] ?? cards[0];

  return (
    <section
      aria-label={current?.title}
      className="relative mt-6 overflow-hidden sm:mt-10"
      onPointerDown={(event) => {
        downAt.current = { x: event.clientX, y: event.clientY };
      }}
      // A swipe across a card is a turn, not a tap on the offer.
      onClickCapture={(event) => {
        const start = downAt.current;
        downAt.current = null;
        if (!start) return;
        // A click from the keyboard has no coordinates, so it is never a drag.
        if (event.detail === 0) return;
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      {/* Flat, not preserve-3d: a turned card keeps its full clickable face. */}
      <div
        ref={stageRef}
        className="relative mx-auto h-[230px] w-full touch-pan-y select-none [perspective:900px] sm:h-[320px]"
      >
        {cards.map((card, index) => (
          <a
            key={card.key}
            ref={(el) => {
              cardRefs.current[index] = el;
            }}
            href={card.href}
            target={card.external ? "_blank" : undefined}
            rel={card.external ? "noopener noreferrer" : undefined}
            draggable={false}
            className="absolute left-1/2 top-1/2 flex h-[108px] w-[196px] flex-col justify-between overflow-hidden rounded-xl border hairline bg-card p-3.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] backface-hidden will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background sm:h-[136px] sm:w-[286px] sm:p-5"
          >
            <span className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
              <span className="flex min-w-0 items-center gap-1.5">
                {card.icon}
                <span className="truncate">{card.eyebrow}</span>
              </span>
              <span className="shrink-0 tabular-nums">{card.meta}</span>
            </span>

            <span className="block">
              <span className="line-clamp-2 block text-[15px] font-medium leading-[1.3] tracking-[-0.015em] sm:text-[19px]">
                {card.title}
              </span>
              <span className="mt-1 block truncate text-[11px] text-muted-foreground sm:text-[12px]">
                {card.detail}
              </span>
            </span>
          </a>
        ))}
      </div>

      {/* Two fixed lines, so a long name never moves the page while it turns. */}
      <p className="relative mt-6 flex h-[52px] flex-col items-center text-center sm:mt-10">
        <span className="block w-full truncate px-5 text-[15px] leading-6 text-foreground sm:text-[17px]">
          {current?.title}
        </span>
        <span className="mt-1 block w-full truncate px-5 text-[12px] leading-5 text-muted-foreground sm:text-[13px]">
          {current?.detail}
        </span>
      </p>
      <p className="relative -mt-1 text-center text-[11px] text-muted-foreground/80">
        {t("ringDragHint")}
      </p>
    </section>
  );
}
