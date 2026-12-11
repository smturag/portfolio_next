'use client';

import Icon from '@/components/ui/Icon';

const iconBtn =
  'grid size-8 place-items-center rounded-sm border border-line-strong bg-surface text-fg-muted transition-colors duration-150 enabled:hover:border-line-bold enabled:hover:text-fg disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Generic list editor: renders one block per item and handles adding,
 * removing and reordering. `renderItem(item, patch)` receives the item and a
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
    onChange(items.map((item, i) => (i === index ? { ...item, ...changes } : item)));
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

  return (
    <>
      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-line-strong p-8 text-center text-xs text-fg-subtle">
          {emptyLabel}
        </p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((item, index) => (
            <section
              key={item.id ?? index}
              className="flex flex-col gap-4 rounded-md border border-line bg-bg-subtle p-4"
            >
              <header className="flex items-center justify-between gap-3">
                <h3 className="inline-flex min-w-0 items-baseline gap-2.5 font-mono text-2xs tracking-[0.06em] text-fg-subtle uppercase">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <span className="truncate font-sans text-xs tracking-normal text-fg normal-case">
                    {itemLabel(item, index) || '—'}
                  </span>
                </h3>

                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => move(index, -1)}
                    disabled={index === 0}
                    aria-label="Move up"
                    title="Move up"
                  >
                    <Icon name="arrowDown" size="0.9rem" className="rotate-180" />
                  </button>
                  <button
                    type="button"
                    className={iconBtn}
                    onClick={() => move(index, 1)}
                    disabled={index === items.length - 1}
                    aria-label="Move down"
                    title="Move down"
                  >
                    <Icon name="arrowDown" size="0.9rem" />
                  </button>
                  <button
                    type="button"
                    className={`${iconBtn} enabled:hover:border-danger enabled:hover:bg-danger-surface enabled:hover:text-danger`}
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

      <button
        type="button"
        className="btn btn-ghost self-start"
        onClick={() => onChange([...items, createItem(items.length)])}
      >
        <Icon name="plus" />
        {addLabel}
      </button>
    </>
  );
}
