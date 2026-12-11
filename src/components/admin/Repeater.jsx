'use client';

import Icon from '@/components/ui/Icon';
import styles from './Admin.module.css';

/**
 * Generic list editor: renders one block per item and handles adding,
 * removing and reordering. `renderItem(item, update)` receives the item and a
 * setter that patches just that item.
 *
 * @param {object[]} items       the collection being edited
 * @param {function} onChange    called with the next collection
 * @param {function} createItem  builds a blank item (given the next index)
 * @param {function} renderItem  renders the fields for one item
 * @param {function} [itemLabel] short label shown in the item's header bar
 */
export default function Repeater({
  items = [],
  onChange,
  createItem,
  renderItem,
  itemLabel = () => '',
  addLabel = 'Add item',
  emptyLabel = 'Nothing here yet.',
  confirmRemove = true,
}) {
  const patch = (index) => (changes) => {
    const next = items.map((item, i) => (i === index ? { ...item, ...changes } : item));
    onChange(next);
  };

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    onChange(next);
  };

  const remove = (index) => {
    const label = itemLabel(items[index], index) || 'this entry';
    // eslint-disable-next-line no-alert
    if (confirmRemove && !window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    onChange(items.filter((_, i) => i !== index));
  };

  const add = () => onChange([...items, createItem(items.length)]);

  return (
    <>
      {items.length === 0 ? (
        <p className={styles.empty}>{emptyLabel}</p>
      ) : (
        <div className={styles.items}>
          {items.map((item, index) => (
            <section key={item.id ?? index} className={styles.item}>
              <header className={styles.itemBar}>
                <h3 className={styles.itemTitle}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span className={styles.itemName}>{itemLabel(item, index) || '—'}</span>
                </h3>

                <div className={styles.itemTools}>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Move up"
                    title="Move up"
                  >
                    <Icon name="arrowDown" size="0.9rem" className={styles.flip} />
                  </button>
                  <button
                    type="button"
                    className={styles.iconBtn}
                    onClick={() => move(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label="Move down"
                    title="Move down"
                  >
                    <Icon name="arrowDown" size="0.9rem" />
                  </button>
                  <button
                    type="button"
                    className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                    onClick={() => remove(index)}
                    aria-label="Delete"
                    title="Delete"
                  >
                    <Icon name="trash" size="0.9rem" />
                  </button>
                </div>
              </header>

              {renderItem(item, patch(index), index)}
            </section>
          ))}
        </div>
      )}

      <button type="button" className="btn btn--ghost" onClick={add}>
        <Icon name="plus" />
        {addLabel}
      </button>
    </>
  );
}
