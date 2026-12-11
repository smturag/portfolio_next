import Image from 'next/image';
import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import RoleRotator from '@/components/ui/RoleRotator';
import Marquee from '@/components/ui/Marquee';
import styles from './Hero.module.css';

export default function Hero({ personal = {}, siteSettings = {}, stats = [], skills = [] }) {
  return (
    <section id="home" className={`section section--flush ${styles.hero}`}>
      <div className={`shell ${styles.grid}`}>
        <div className={styles.content}>
          <Reveal className={styles.status}>
            <span className="status">
              <span className="status__dot" />
              Available for new work
            </span>
            {siteSettings.heroGreeting ? (
              <span className={styles.greeting}>{siteSettings.heroGreeting}</span>
            ) : null}
          </Reveal>

          <Reveal delay={0.06}>
            <h1 className={styles.title}>
              {personal.name}
              <span className={styles.titlePeriod}>.</span>
            </h1>
          </Reveal>

          <Reveal delay={0.12}>
            <RoleRotator roles={personal.titles} />
          </Reveal>

          <Reveal delay={0.18}>
            <p className={styles.subtitle}>{personal.heroSubtitle}</p>
          </Reveal>

          <Reveal delay={0.24} className={styles.ctaRow}>
            <a href="#work" className="btn btn--primary btn--lg">
              View selected work
              <Icon name="arrowDown" />
            </a>
            {personal.resumeUrl ? (
              <a
                href={personal.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost btn--lg"
              >
                <Icon name="download" />
                Résumé
              </a>
            ) : null}
          </Reveal>

          <Reveal delay={0.3} as="dl" className={styles.stats}>
            {stats.map(({ label, value }) => (
              <div key={label} className={styles.stat}>
                <dt className={styles.statLabel}>{label}</dt>
                <dd className={styles.statValue}>{value}</dd>
              </div>
            ))}
          </Reveal>
        </div>

        <Reveal delay={0.14} className={styles.portraitWrap}>
          <figure className={styles.portrait}>
            {personal.avatar ? (
              <Image
                src={personal.avatar}
                alt={`Portrait of ${personal.name ?? 'the site owner'}`}
                width={720}
                height={880}
                priority
                sizes="(max-width: 60rem) 80vw, 420px"
                className={styles.portraitImg}
              />
            ) : null}
            <span className={styles.corner} data-corner="tl" aria-hidden="true" />
            <span className={styles.corner} data-corner="br" aria-hidden="true" />

            <figcaption className={styles.caption}>
              <span className={styles.captionName}>{personal.name}</span>
              <span className={styles.captionRole}>{personal.titles?.[0]}</span>
            </figcaption>
          </figure>

          <ul className={styles.meta}>
            {personal.location ? (
              <li>
                <Icon name="pin" size="0.9rem" />
                {personal.location}
              </li>
            ) : null}
            {personal.email ? (
              <li>
                <Icon name="mail" size="0.9rem" />
                <a href={`mailto:${personal.email}`} className="link">
                  {personal.email}
                </a>
              </li>
            ) : null}
          </ul>
        </Reveal>
      </div>

      <a href="#about" className={styles.scrollCue}>
        <span className={styles.scrollCueLine} aria-hidden="true" />
        Scroll
      </a>

      <Marquee items={skills} label="Core technologies" />
    </section>
  );
}
