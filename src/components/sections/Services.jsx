import Icon from '@/components/ui/Icon';
import Reveal from '@/components/ui/Reveal';
import SectionHeading from '@/components/ui/SectionHeading';
import styles from './Services.module.css';

/** Maps the icon keyword stored in the data onto the inline icon set. */
const ICON_FOR = {
  web: 'globe',
  frontend: 'layers',
  android: 'smartphone',
  mobile: 'smartphone',
  ios: 'smartphone',
  backend: 'server',
  api: 'server',
  database: 'server',
  scrapping: 'terminal',
  scraping: 'terminal',
  devops: 'terminal',
  design: 'sparkle',
};

function iconFor(service) {
  const key = String(service.icon ?? '').toLowerCase();
  return ICON_FOR[key] ?? 'code';
}

export default function Services({ services = [], siteSettings = {} }) {
  if (services.length === 0) return null;

  return (
    <section id="services" className="section">
      <div className="shell">
        <SectionHeading
          index="02"
          eyebrow={siteSettings.servicesSubtitle}
          title={siteSettings.servicesTitle}
          description={`${services.length} areas I work in day to day — from the first schema to the deployed build.`}
        />

        <ol className={styles.list}>
          {services.map((service, i) => (
            <Reveal as="li" key={service.id} delay={i * 0.06} className={styles.item}>
              <span className={styles.index}>{String(i + 1).padStart(2, '0')}</span>

              <span className={styles.iconWrap} aria-hidden="true">
                <Icon name={iconFor(service)} size="1.15rem" />
              </span>

              <div className={styles.body}>
                <h3 className={styles.title}>{service.title}</h3>
                <p className={styles.description}>{service.description}</p>
              </div>

              <span className={styles.arrow} aria-hidden="true">
                <Icon name="arrowUpRight" size="1rem" />
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
