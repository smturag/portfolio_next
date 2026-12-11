import Reveal from './Reveal';
import styles from './SectionHeading.module.css';

/**
 * The shared section opener: a boxed index, a mono eyebrow, a rule out to the
 * edge, a display title and — on wide screens — a supporting paragraph set
 * beside the title rather than under it.
 */
export default function SectionHeading({ index, eyebrow, title, description, align = 'start' }) {
  return (
    <Reveal className={`${styles.heading} ${align === 'center' ? styles.center : ''}`}>
      <div className={styles.top}>
        {index ? <span className={styles.index}>{index}</span> : null}
        {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
        <span className={styles.rule} aria-hidden="true" />
      </div>

      <h2 className={styles.title}>{title}</h2>

      {description ? <p className={styles.description}>{description}</p> : null}
    </Reveal>
  );
}
