import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import styles from './Contact.module.css';

const SOCIAL_ICONS = {
  github: 'github',
  linkedin: 'linkedin',
  facebook: 'facebook',
  twitter: 'twitter',
  x: 'twitter',
};

export default function Contact({ personal = {}, siteSettings = {} }) {
  const socials = Object.entries(siteSettings.socials ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.startsWith('http')
  );

  return (
    <section id="contact" className={`section ${styles.contact}`}>
      <div className={`shell ${styles.inner}`}>
        <Reveal className={styles.head}>
          <span className="eyebrow">Start a conversation</span>
          <h2 className={styles.title}>
            Have a system worth building?
            <br />
            <span className={styles.titleMuted}>Let&apos;s scope it properly.</span>
          </h2>
          <p className={styles.blurb}>
            Open to full-time roles, long-term contracts and focused engagements — web platforms,
            APIs, real-time infrastructure and cross-platform apps.
          </p>
        </Reveal>

        <Reveal delay={0.1} className={styles.channels}>
          {personal.email ? (
            <a href={`mailto:${personal.email}`} className={styles.primaryChannel}>
              <span className={styles.channelLabel}>
                <Icon name="mail" size="0.9rem" />
                Email
              </span>
              <span className={styles.channelValue}>{personal.email}</span>
              <Icon name="arrowUpRight" size="1.1rem" className={styles.channelArrow} />
            </a>
          ) : null}

          <div className={styles.secondaryRow}>
            {personal.phone ? (
              <a href={`tel:${personal.phone.replace(/\s+/g, '')}`} className={styles.channel}>
                <span className={styles.channelLabel}>
                  <Icon name="phone" size="0.9rem" />
                  Phone
                </span>
                <span className={styles.channelValue}>{personal.phone}</span>
              </a>
            ) : null}

            {personal.location ? (
              <div className={styles.channel}>
                <span className={styles.channelLabel}>
                  <Icon name="pin" size="0.9rem" />
                  Location
                </span>
                <span className={styles.channelValue}>{personal.location}</span>
              </div>
            ) : null}
          </div>

          {socials.length > 0 ? (
            <ul className={styles.socials}>
              {socials.map(([name, url]) => (
                <li key={name}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer me"
                    className={styles.social}
                    aria-label={name}
                    title={name}
                  >
                    <Icon name={SOCIAL_ICONS[name.toLowerCase()] ?? 'globe'} size="1.05rem" />
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>
      </div>
    </section>
  );
}
