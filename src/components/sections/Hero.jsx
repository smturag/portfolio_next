import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import RoleRotator from '@/components/ui/RoleRotator';
import Marquee from '@/components/ui/Marquee';
import Globe from '@/components/ui/Globe';

export default function Hero({ personal = {}, siteSettings = {}, stats = [], skills = [] }) {
  return (
    <section
      id="home"
      className="section section-flush overflow-hidden pt-[calc(var(--header-h)+clamp(2rem,6vw,4.5rem))] pb-0"
    >
      {/* A soft accent bloom behind the hero, clipped by the section. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-104 left-1/2 -z-10 h-200 w-[min(80rem,150%)] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--a9)_16%,transparent)_0%,transparent_62%)]"
      />

      {/* The turning globe, behind the type. Its lens follows the pointer. */}
      <Globe className="-z-10" />

      <div className="shell">
        {/* A thin masthead rule, the way a cover page opens. */}
        <Reveal className="flex items-center gap-4 pb-6">
          <span className="status">
            <span className="status-dot" />
            Available for new work
          </span>
          <span className="h-px min-w-4 flex-1 bg-line" aria-hidden="true" />
          {siteSettings.heroGreeting ? (
            <span className="hidden font-mono text-2xs tracking-[0.16em] text-fg-subtle uppercase sm:block">
              {siteSettings.heroGreeting}
            </span>
          ) : null}
        </Reveal>

        {/* The name runs the full width — the loudest element on the page. */}
        <Reveal delay={0.05}>
          <h1 className="flex items-start border-b border-line py-[clamp(0.5rem,2vw,1.5rem)] text-4xl leading-[0.86] font-bold tracking-[-0.055em] sm:text-5xl">
            <span>{personal.name}</span>
            <span className="text-accent-text">.</span>
          </h1>
        </Reveal>

        <div className="grid gap-[clamp(2rem,5vw,3.5rem)] py-[clamp(2rem,5vw,3.5rem)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)_minmax(0,0.7fr)] lg:items-start">
          <Reveal delay={0.12} className="max-w-80">
            <figure className="group relative aspect-4/5 overflow-hidden rounded-lg border border-line bg-surface shadow-float">
              {personal.avatar ? (
                <Image
                  src={personal.avatar}
                  alt={`Portrait of ${personal.name ?? 'the site owner'}`}
                  width={720}
                  height={900}
                  priority
                  sizes="(max-width: 64rem) 60vw, 300px"
                  className="size-full object-cover transition-[scale] duration-500 ease-brand group-hover:scale-105"
                />
              ) : null}

              <figcaption className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 bg-linear-to-t from-(--portrait-overlay) to-transparent px-4 pt-10 pb-4 text-white">
                <span className="font-display text-xs font-semibold tracking-tight">
                  {personal.titles?.[0]}
                </span>
                {personal.location ? (
                  <span className="inline-flex items-center gap-1.5 font-mono text-2xs text-white/70">
                    <Icon name="pin" size="0.8rem" />
                    {personal.location}
                  </span>
                ) : null}
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={0.18} className="flex min-w-0 flex-col items-start gap-4">
            <RoleRotator roles={personal.titles} />

            <p className="max-w-[34rem] text-base leading-[1.66] text-fg-muted">
              {personal.heroSubtitle}
            </p>

            <div className="mt-2 flex flex-wrap gap-3">
              <a href="#work" className="btn btn-primary btn-lg">
                View selected work
                <Icon name="arrowDown" />
              </a>
              {personal.resumeUrl ? (
                <a
                  href={personal.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-lg"
                >
                  <Icon name="download" />
                  Résumé
                </a>
              ) : null}
            </div>

            {personal.email ? (
              <a
                href={`mailto:${personal.email}`}
                className="inline-flex items-center gap-1.5 font-mono text-2xs text-fg-subtle transition-colors hover:text-accent-text"
              >
                <Icon name="mail" size="0.9rem" />
                {personal.email}
              </a>
            ) : null}
          </Reveal>

          <Reveal
            delay={0.24}
            as="dl"
            className="grid [grid-template-columns:repeat(auto-fit,minmax(6.5rem,1fr))] content-start gap-4 lg:grid-cols-1 lg:gap-6"
          >
            {stats.map(({ label, value }) => (
              <div key={label} className="flex flex-col-reverse gap-1 border-t border-line pt-3">
                <dt className="font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">
                  {label}
                </dt>
                <dd className="font-display text-2xl leading-none font-semibold tracking-[-0.045em]">
                  {value}
                </dd>
              </div>
            ))}
          </Reveal>
        </div>

        <a
          href="#about"
          className="hidden w-max items-center gap-3 pb-8 font-mono text-2xs tracking-[0.16em] text-fg-subtle uppercase transition-colors hover:text-accent-text lg:flex"
        >
          <span className="h-10 w-px overflow-hidden bg-line-strong" aria-hidden="true">
            <span className="block h-[45%] w-px animate-[trickle_2.2s_var(--ease-brand-in-out)_infinite] bg-accent-text" />
          </span>
          Scroll
        </a>
      </div>

      <Marquee items={skills} label="Core technologies" />
    </section>
  );
}
