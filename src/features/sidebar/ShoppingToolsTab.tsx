import { useState } from 'react';
import type { PhaseInfo, ShoppingItem, ToolItem } from '../../domain/types';
import styles from './Sidebar.module.css';

interface ShoppingToolsTabProps {
  phases: PhaseInfo[];
  shoppingList: ShoppingItem[];
  toolsRequired: ToolItem[];
  onToggleShoppingItem: (id: string) => void;
  onToggleToolItem: (id: string) => void;
}

export function ShoppingToolsTab({
  phases,
  shoppingList,
  toolsRequired,
  onToggleShoppingItem,
  onToggleToolItem,
}: ShoppingToolsTabProps) {
  const [phaseFilter, setPhaseFilter] = useState<number | 'all'>('all');

  const filteredShopping =
    phaseFilter === 'all'
      ? shoppingList
      : shoppingList.filter((item) => item.phase === phaseFilter);

  const filteredTools =
    phaseFilter === 'all'
      ? toolsRequired
      : toolsRequired.filter((tool) => tool.phases.includes(phaseFilter));

  const checkedCount = filteredShopping.filter((i) => i.checked).length;

  // Group shopping items by store aisle
  const byAisle = new Map<string, ShoppingItem[]>();
  for (const item of filteredShopping) {
    const existing = byAisle.get(item.aisle) ?? [];
    existing.push(item);
    byAisle.set(item.aisle, existing);
  }

  return (
    <>
      <div>
        <h2 className={styles.sectionTitle}>Filter by Build Phase</h2>
        <div className={styles.phaseRow}>
          <button
            type="button"
            className={`${styles.phasePill} ${
              phaseFilter === 'all' ? styles.phasePillActive : ''
            }`}
            onClick={() => setPhaseFilter('all')}
          >
            All
          </button>
          {phases.map((p) => (
            <button
              key={p.number}
              type="button"
              className={`${styles.phasePill} ${
                phaseFilter === p.number ? styles.phasePillActive : ''
              }`}
              onClick={() => setPhaseFilter(p.number)}
            >
              P{p.number}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h2 className={styles.sectionTitle}>
          Tools Needed ({filteredTools.length})
        </h2>
        <div className={styles.card}>
          {filteredTools.map((tool) => (
            <label key={tool.id} className={styles.checklistItem}>
              <input
                type="checkbox"
                checked={Boolean(tool.owned)}
                onChange={() => onToggleToolItem(tool.id)}
              />
              <div className={styles.checklistBody}>
                <span
                  className={
                    tool.owned ? styles.checklistDone : styles.checklistTitle
                  }
                >
                  {tool.name}
                </span>
                {tool.notes && (
                  <span className={styles.checklistSub}>{tool.notes}</span>
                )}
              </div>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className={styles.furnHeader}>
          <h2 className={styles.sectionTitle}>Shopping Checklist</h2>
          <span className={styles.swatchCode}>
            {checkedCount}/{filteredShopping.length} got
          </span>
        </div>

        <div className={styles.furnList}>
          {Array.from(byAisle.entries()).map(([aisle, items]) => (
            <div key={aisle} className={styles.card}>
              <span className={styles.aisleHeader}>{aisle}</span>
              {items.map((item) => (
                <label key={item.id} className={styles.checklistItem}>
                  <input
                    type="checkbox"
                    checked={Boolean(item.checked)}
                    onChange={() => onToggleShoppingItem(item.id)}
                  />
                  <div className={styles.checklistBody}>
                    <span
                      className={
                        item.checked
                          ? styles.checklistDone
                          : styles.checklistTitle
                      }
                    >
                      {item.name}
                    </span>
                    <span className={styles.checklistSub}>
                      {item.qty} · {item.estCost} · P{item.phase}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
