import { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { ITEMS, INVENTORY_ORDER } from '../data/items';
import { Button } from './Button';

export function InventoryOverlay() {
  const t = useT();
  const overlay = useGameStore((s) => s.overlay);
  const inventory = useGameStore((s) => s.inventory);
  const close = useGameStore((s) => s.closeInventory);
  const openInspect = useGameStore((s) => s.openInspect);
  const held = useGameStore((s) => s.heldItem);
  const setHeld = useGameStore((s) => s.setHeldItem);
  const [selected, setSelected] = useState<string | null>(inventory[0] ?? null);

  if (overlay !== 'inventory') return null;

  const slots = Math.max(12, Math.ceil(inventory.length / 4) * 4);
  const items = INVENTORY_ORDER.filter((id) => inventory.includes(id));
  const active = selected && inventory.includes(selected) ? ITEMS[selected] : null;

  return (
    <div className="absolute inset-0 z-50 flex flex-col bg-[#05070a]/95 backdrop-blur-md fade-in" dir="rtl">
      <div className="flex items-center justify-between px-5 pt-5">
        <div>
          <p className="label-xs">{t.inventory.title}</p>
          <p className="mt-0.5 text-xs text-bone/35" dir="ltr">
            {items.length} / {slots}
          </p>
        </div>
        <button
          type="button"
          onClick={close}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-bone/20 text-bone/60"
          aria-label={t.inventory.close}
        >
          ✕
        </button>
      </div>

      <div className="flex-1 overflow-y-auto scroll-thin px-5 py-4">
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
          {Array.from({ length: slots }).map((_, i) => {
            const id = items[i];
            const item = id ? ITEMS[id] : null;
            const isSel = id && id === selected;
            return (
              <button
                key={i}
                type="button"
                onClick={() => id && setSelected(id)}
                className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-sm border p-1.5 transition-colors ${
                  item
                    ? isSel
                      ? 'border-ember-400/80 bg-ember-500/15'
                      : 'border-bone/15 bg-black/40 hover:border-bone/30'
                    : 'border-dashed border-bone/8 bg-black/20'
                }`}
              >
                {item ? (
                  <>
                    <span
                      className="h-6 w-6 rounded-sm border border-black/40"
                      style={{ background: item.tone }}
                    />
                    <span className="line-clamp-2 text-center text-[10.5px] leading-tight text-bone/80">
                      {item.name}
                    </span>
                  </>
                ) : null}
              </button>
            );
          })}
        </div>

        <div className="mt-5 min-h-[132px] rounded-sm border border-bone/10 bg-black/35 p-4">
          {active ? (
            <>
              <p className="label-xs">
                {active.category === 'tool'
                  ? t.inventory.categoryTool
                  : active.category === 'document'
                    ? t.inventory.categoryDocument
                    : t.inventory.categoryEvidence}
              </p>
              <p className="mt-1 text-base font-semibold text-bone">{active.name}</p>
              <p className="mt-2 text-[13.5px] leading-relaxed text-bone/70">{active.description}</p>
            </>
          ) : (
            <p className="text-sm text-bone/35">{inventory.length ? t.inventory.selectHint : t.inventory.empty}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2.5 border-t border-bone/10 px-5 py-4">
        <Button
          variant="primary"
          className="flex-1"
          disabled={!active}
          onClick={() => active && openInspect(active.id, 'view')}
        >
          {t.inventory.inspect}
        </Button>
        <Button
          disabled={!active}
          onClick={() => {
            if (!active) return;
            setHeld(held === active.id ? null : active.id);
          }}
        >
          {active && held === active.id ? t.inventory.release : t.inventory.hold}
        </Button>
        <Button onClick={close}>{t.inventory.close}</Button>
      </div>
    </div>
  );
}
