import { useState } from 'react';
import { levelOf, stageOf, useStore } from '../store';
import { BLOOMS, CATEGORIES, ITEMS, type ShopCategory } from '../data/shop';
import { ItemThumb, Plant } from './Plant';
import { Scene } from './Scene';
import { Sym } from './icons';
import { Leaves, Sheet } from './ui';

/** Laden: Extras anprobieren, mit Blättern kaufen, an- und ablegen. */
export function ShopSheet({ onClose }: { onClose: () => void }) {
  const s = useStore();
  const lvl = levelOf(s.xp);
  const stage = stageOf(s.xp);
  const [cat, setCat] = useState<ShopCategory>('kopf');
  const [sel, setSel] = useState<string | null>(null);

  const isBloom = cat === 'bluete';
  const item = !isBloom && sel ? ITEMS.find((i) => i.id === sel) : undefined;
  const bloom = isBloom && sel ? BLOOMS.find((b) => b.id === sel) : undefined;

  // Vorschau: ausgewähltes Teil anprobieren
  const previewEquip = item ? { ...s.equipped, [item.slot]: item.id } : s.equipped;
  const previewStage = isBloom ? 4 : stage;
  const previewBloom = bloom ? bloom.id : s.bloom;

  const action = (() => {
    if (item) {
      const owned = s.owned.includes(item.id);
      if (item.minLevel && lvl < item.minLevel && !owned) return { label: `Ab Level ${item.minLevel}`, disabled: true };
      if (!owned)
        return s.leaves >= item.price
          ? { label: `Kaufen für ${item.price}`, leaf: true, on: () => s.buy(item.id) }
          : { label: `Noch ${item.price - s.leaves} Blätter sammeln`, disabled: true };
      if (s.equipped[item.slot] === item.id) return { label: 'Ablegen', on: () => s.unequip(item.slot), light: true };
      return { label: 'Anziehen', on: () => s.equip(item.id) };
    }
    if (bloom) {
      if (stage < 4) return { label: 'Ab der Blume (Level 7)', disabled: true };
      if (!s.ownedBlooms.includes(bloom.id))
        return s.leaves >= bloom.price
          ? { label: `Kaufen für ${bloom.price}`, leaf: true, on: () => s.buyBloom(bloom.id) }
          : { label: `Noch ${bloom.price - s.leaves} Blätter sammeln`, disabled: true };
      if (s.bloom === bloom.id) return { label: 'Trägst du gerade', disabled: true };
      return { label: 'Diese Farbe tragen', on: () => s.setBloom(bloom.id) };
    }
    return null;
  })();

  return (
    <Sheet title="Laden" onClose={onClose}>
      <Scene height={230} style={{ boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <Leaves n={s.leaves} />
        </div>
        {(item || bloom) && (
          <span className="pill" style={{ position: 'absolute', top: 10, right: 10, background: 'var(--yellow)' }}>
            Anprobe
          </span>
        )}
        <div style={{ position: 'absolute', left: '50%', bottom: 18, transform: 'translateX(-50%)' }}>
          <Plant stage={previewStage} bloom={previewBloom} equipped={previewEquip} size={190} mood={item || bloom ? 'laugh' : 'happy'} />
        </div>
      </Scene>

      <div className="chips" role="tablist" aria-label="Kategorien">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            role="tab"
            className="chip row"
            style={{ gap: 6, display: 'inline-flex' }}
            aria-pressed={cat === c.id}
            aria-selected={cat === c.id}
            onClick={() => {
              setCat(c.id);
              setSel(null);
            }}
          >
            <Sym name={c.icon} size={18} /> {c.label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {isBloom
          ? BLOOMS.map((b) => {
              const owned = s.ownedBlooms.includes(b.id);
              return (
                <button
                  key={b.id}
                  className="card sm col"
                  onClick={() => setSel(b.id)}
                  aria-pressed={sel === b.id}
                  style={{ alignItems: 'center', gap: 4, padding: 8, background: sel === b.id ? 'var(--yellow)' : 'var(--card)' }}
                >
                  <Plant stage={4} bloom={b.id} size={74} animate={false} shadow={false} />
                  <span className="small" style={{ fontSize: 12 }}>
                    {b.name}
                  </span>
                  <Price owned={owned} on={s.bloom === b.id} price={b.price} locked={stage < 4} />
                </button>
              );
            })
          : ITEMS.filter((i) => i.category === cat).map((i) => {
              const owned = s.owned.includes(i.id);
              const locked = !!i.minLevel && lvl < i.minLevel && !owned;
              return (
                <button
                  key={i.id}
                  className="card sm col"
                  onClick={() => setSel(i.id)}
                  aria-pressed={sel === i.id}
                  style={{ alignItems: 'center', gap: 4, padding: 8, background: sel === i.id ? 'var(--yellow)' : 'var(--card)' }}
                >
                  <div style={{ opacity: locked ? 0.45 : 1 }}>
                    <ItemThumb id={i.id} slot={i.slot} size={64} />
                  </div>
                  <span className="small" style={{ fontSize: 12, textAlign: 'center', lineHeight: 1.15 }}>
                    {i.name}
                  </span>
                  <Price owned={owned} on={s.equipped[i.slot] === i.id} price={i.price} locked={locked} minLevel={i.minLevel} />
                </button>
              );
            })}
      </div>

      <p className="small" style={{ color: 'var(--muted)' }}>
        Blätter verdienst du mit Quests. Später gibt es Extras auch zu kaufen, ein Teil geht an Umweltprojekte. Kein Pay-to-win: Extras sind nur Deko.
      </p>

      {action && (
        <div style={{ position: 'sticky', bottom: -22, background: 'var(--milk)', padding: '8px 0 4px', marginBottom: -4 }}>
          <button className={'btn block shadow ' + (action.light ? '' : 'dark')} disabled={action.disabled} onClick={action.on}>
            {action.label} {action.leaf && <Sym name="leaf" size={18} />}
          </button>
        </div>
      )}
    </Sheet>
  );
}

function Price({ owned, on, price, locked, minLevel }: { owned: boolean; on: boolean; price: number; locked: boolean; minLevel?: number }) {
  if (on)
    return (
      <span className="pill" style={{ background: 'var(--green)', fontSize: 11, padding: '0 8px' }}>
        <Sym name="check" size={12} /> An
      </span>
    );
  if (owned)
    return (
      <span className="pill" style={{ fontSize: 11, padding: '0 8px' }}>
        Im Besitz
      </span>
    );
  if (locked)
    return (
      <span className="pill" style={{ fontSize: 11, padding: '0 8px' }}>
        <Sym name="lock" size={13} /> {minLevel ? `Lv ${minLevel}` : 'Blume'}
      </span>
    );
  return (
    <span className="pill" style={{ fontSize: 11, padding: '0 8px' }}>
      <Sym name="leaf" size={13} /> {price || 'Gratis'}
    </span>
  );
}
