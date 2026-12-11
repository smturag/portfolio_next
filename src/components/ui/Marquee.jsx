import styles from './Marquee.module.css';

/**
 * An edge-to-edge scrolling strip of short labels. The list is duplicated so
 * the translation can loop seamlessly; the copy is hidden from assistive tech.
 */
export default function Marquee({ items = [], label }) {
  if (items.length === 0) return null;

  return (
    <div className={styles.marquee} aria-label={label} role={label ? 'group' : undefined}>
      <div className={styles.track}>
        {[0, 1].map((pass) => (
          <ul key={pass} className={styles.row} aria-hidden={pass === 1 ? 'true' : undefined}>
            {items.map((item) => (
              <li key={`${pass}-${item}`} className={styles.item}>
                {item}
                <span className={styles.sep} aria-hidden="true" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
