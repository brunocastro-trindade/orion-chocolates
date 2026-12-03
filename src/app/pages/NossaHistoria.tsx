import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Target, Eye, HeartHandshake } from "lucide-react";
import NavBarFrame from "@/app/components/NavBarFrame";
import Footer from "@/app/components/Footer";
import { useNavScale } from "@/app/hooks/useNavScale";
import { useIsMobile } from "@/app/hooks/useIsMobile";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Translations } from "@/i18n/translations";
import imgHistoria1958 from "@/assets/images/historia-1958-fundadores.webp";
import imgHistoria1974 from "@/assets/images/historia-1974-loja.webp";
import imgHistoria1978 from "@/assets/images/historia-1978-embalagens-B0zFG-Te.webp";
import imgHistoria1980 from "@/assets/images/historia-1980-enchente.webp";
import imgSucessao from "@/assets/images/historia-1983-1984-sucessao.webp";
import imgLojaNeumarkt from "@/assets/images/historia-2010-loja-shopping.webp";
import imgLojaParkEuropeu from "@/assets/images/historia-2012-park-europeu.webp";

gsap.registerPlugin(ScrollTrigger);

const HISTORY_HEADING_FONT = "'Vesper Nocturne', serif";
const HISTORY_BODY_FONT = "'Creato Display', 'DM Sans', sans-serif";

// Dark-mode palette for this page only — the rest of the site stays on the
// light ORION theme, so these are scoped hex values rather than the shared
// (light-only) theme.css tokens.
const DARK_BG = "#1b0f11";
const DARK_CARD_BG = "#241316";
const DARK_BORDER = "#3d2226";
const DARK_TEXT = "#f8ecdf";
const DARK_MUTED = "#c9b3a4";

type Milestone = Translations["nossaHistoria"]["milestones"][number];

const MVV_ICONS = [Target, Eye, HeartHandshake];

const MILESTONE_IMAGES: Partial<Record<string, string>> = {
  "1958": imgHistoria1958,
  "1974": imgHistoria1974,
  "1978": imgHistoria1978,
  "1980": imgHistoria1980,
  "1983–1984": imgSucessao,
  "1994": imgLojaNeumarkt,
  "2012": imgLojaParkEuropeu,
};

function HistoryTimeline({ milestones, label, headerHeight, logoBottom }: {
  milestones: Milestone[];
  label: string;
  headerHeight: number;
  /** onde termina o selo do logo, que desce abaixo do header */
  logoBottom: number;
}) {
  const scope = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const progress = useRef<HTMLSpanElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const [activeYear, setActiveYear] = useState(milestones[0].year);

  useGSAP(() => {
    const motion = gsap.matchMedia();

    gsap.utils.toArray<HTMLElement>(".history-milestone", scope.current).forEach((card, index) => {
      const selectYear = () => setActiveYear(milestones[index].year);
      ScrollTrigger.create({
        trigger: card,
        start: "top center",
        onEnter: selectYear,
        onEnterBack: selectYear,
        onLeaveBack: () => setActiveYear(milestones[Math.max(0, index - 1)].year),
      });
    });

    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(progress.current, { scaleY: 0 }, {
        scaleY: 1,
        ease: "none",
        scrollTrigger: { trigger: list.current, start: "top center", end: "bottom center", scrub: true },
      });

      gsap.utils.toArray<HTMLImageElement>(".history-photo", scope.current).forEach((photo) => {
        gsap.fromTo(photo, { scale: 1.06 }, {
          scale: 1,
          duration: 0.65,
          ease: "power2.out",
          scrollTrigger: { trigger: photo, start: "top 90%", once: true },
        });
      });
    });

    return () => motion.revert();
  }, { scope, dependencies: [milestones], revertOnUpdate: true });

  return (
    <section ref={scope} className="mt-12 sm:mt-16" aria-label={label}>
      <nav
        ref={navigation}
        aria-label={label}
        className="sticky z-20 mb-8 flex flex-wrap justify-center gap-1 border-y p-2 backdrop-blur-md"
        style={{
          top: headerHeight,
          // o selo do logo desce abaixo do header: os anos começam logo depois dele
          paddingTop: Math.max(8, logoBottom - headerHeight + 8),
          borderColor: DARK_BORDER,
          background: `${DARK_BG}f2`,
        }}
      >
        {milestones.map(({ year }) => (
          <a
            key={year}
            href={`#historia-${year}`}
            aria-current={year === activeYear ? "location" : undefined}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              const card = document.getElementById(`historia-${year}`);
              if (!card) return;
              event.preventDefault();
              window.history.pushState(window.history.state, "", event.currentTarget.hash);
              const offset = headerHeight + (navigation.current?.offsetHeight ?? 0) + 16;
              const top = card.getBoundingClientRect().top + window.scrollY - offset;
              const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top, behavior: reduceMotion ? "instant" : "smooth" });
              card.focus({ preventScroll: true });
            }}
            className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-primary motion-safe:transition-colors hover:bg-primary hover:text-secondary aria-[current=location]:bg-primary aria-[current=location]:text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {year}
          </a>
        ))}
      </nav>

      <ol ref={list} className="relative space-y-5 border-l pl-4 sm:space-y-7 sm:pl-7" style={{ borderColor: DARK_BORDER }}>
        <li aria-hidden="true" className="pointer-events-none absolute inset-y-0 -left-px w-0.5">
          <span ref={progress} className="block h-full origin-top bg-primary motion-reduce:hidden" />
        </li>
        {milestones.map(({ year, title, text }) => {
          const image = MILESTONE_IMAGES[year];

          return (
            <li
              key={year}
              id={`historia-${year}`}
              tabIndex={-1}
              className="history-milestone grid scroll-mt-44 overflow-hidden rounded-2xl border motion-safe:transition-colors"
              style={{ background: DARK_CARD_BG, borderColor: year === activeYear ? "#e29647" : DARK_BORDER }}
            >
              <article className={image ? "grid sm:grid-cols-2 sm:items-stretch" : ""}>
                <div className="self-center p-6 sm:p-9">
                  <span className="text-lg font-bold tabular-nums text-primary">{year}</span>
                  <h2 className="mt-2 text-[clamp(1.5rem,3vw,2rem)] leading-tight" style={{ fontFamily: HISTORY_HEADING_FONT }}>
                    {title}
                  </h2>
                  <p className="mt-3 max-w-prose leading-relaxed" style={{ color: DARK_MUTED }}>{text}</p>
                </div>

                {image && (
                  <figure className="relative aspect-[4/3] overflow-hidden sm:aspect-auto sm:min-h-64">
                    <img
                      src={image}
                      alt={title}
                      className="history-photo absolute inset-0 h-full w-full object-cover"
                    />
                  </figure>
                )}
              </article>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export default function NossaHistoria() {
  const scale = useNavScale();
  const isMobile = useIsMobile();
  const { t } = useLanguage();
  // altura do selo do logo em navigation-menu-4 (h-20 no celular, md:h-28 no desktop escalado)
  const logoBottom = isMobile ? 80 : 112 * scale;

  return (
    <div className="relative min-h-screen" style={{ background: DARK_BG, color: DARK_TEXT, fontFamily: HISTORY_BODY_FONT }}>
      <header
        className="sticky top-0 z-30 w-full border-b backdrop-blur-sm"
        style={{ height: 64 * scale, borderColor: DARK_BORDER, background: `${DARK_BG}f2` }}
      >
        <NavBarFrame />
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-12 pb-20 sm:px-6 sm:pt-20">
        <section className="mx-auto max-w-2xl text-center">
          <p
            className="text-sm font-bold tracking-[0.2em] text-primary uppercase"
            style={{ fontFamily: HISTORY_BODY_FONT }}
          >
            {t.nossaHistoria.eyebrow}
          </p>
          <h1
            className="mt-4 text-[42px] leading-[1.1] sm:text-[56px]"
            style={{ fontFamily: HISTORY_HEADING_FONT, color: DARK_TEXT }}
          >
            {t.nossaHistoria.title}
          </h1>
          <p
            className="mt-6 text-lg leading-relaxed"
            style={{ fontFamily: HISTORY_BODY_FONT, color: DARK_MUTED }}
          >
            {t.nossaHistoria.lead}
          </p>
        </section>

        <HistoryTimeline
          milestones={t.nossaHistoria.milestones}
          label={t.nossaHistoria.timelineLabel}
          headerHeight={64 * scale}
          logoBottom={logoBottom}
        />

        <section className="mt-16 grid gap-4 sm:mt-20 sm:grid-cols-3">
          {t.nossaHistoria.mvv.map(({ title, text }, i) => {
            const Icon = MVV_ICONS[i];
            return (
              <div
                key={title}
                className="rounded-2xl border p-6 text-center"
                style={{ borderColor: DARK_BORDER, background: DARK_CARD_BG }}
              >
                <div
                  className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary"
                >
                  <Icon className="h-5 w-5 text-secondary" strokeWidth={2.2} />
                </div>
                <h3 className="mt-5 text-xl" style={{ fontFamily: HISTORY_HEADING_FONT, color: DARK_TEXT }}>
                  {title}
                </h3>
                <p className="mt-3 leading-relaxed" style={{ fontFamily: HISTORY_BODY_FONT, color: DARK_MUTED }}>
                  {text}
                </p>
              </div>
            );
          })}
        </section>

        <section className="mt-12 rounded-2xl border px-6 py-10 text-center" style={{ background: DARK_CARD_BG, borderColor: DARK_BORDER }}>
          <p className="text-lg" style={{ fontFamily: HISTORY_BODY_FONT, color: DARK_MUTED }}>
            {t.nossaHistoria.ctaText}
          </p>
          <a
            href="/produtos"
            className="mt-6 inline-flex h-12 items-center justify-center rounded-[14px] bg-primary px-8 font-bold text-secondary transition-opacity hover:opacity-90"
            style={{ fontFamily: HISTORY_BODY_FONT }}
          >
            {t.nossaHistoria.ctaButton}
          </a>
        </section>
      </main>

      <Footer />
    </div>
  );
}
