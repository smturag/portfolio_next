import Reveal from './Reveal';
import styles from './SectionHeading.module.css';

/**
 * The shared section opener: an index, a mono eyebrow, a display title and an
 * optional supporting paragraph.
 */
export default function SectionHeading({ index, eyebrow, title, description, align = 'start' }) {
  return (
    <Reveal className={`${styles.heading} ${align === 'center' ? styles.center : ''}`}>
      <div className={styles.top}>
        {index ? <span className={styles.index}>{index}</span> : null}
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      </div>
      <h2 className={styles.title}>{title}</h2>
      {description ? <p className={styles.description}>{description}</p> : null}
    </Reveal>
  );
}
