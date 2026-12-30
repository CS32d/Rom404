import { useT } from '../hooks/useT';

function Key({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <span
      className={`inline-flex h-7 items-center justify-center rounded-[5px] border border-bone/25 bg-black/50 px-2 text-[11.5px] font-semibold text-bone/90 ${
        wide ? 'min-w-[58px]' : 'min-w-[28px]'
      }`}
      dir="ltr"
    >
      {children}
    </span>
  );
}

function Row({ label, keys }: { label: string; keys: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-bone/5 py-2 last:border-0">
      <span className="text-[13px] text-bone/55">{label}</span>
      <span className="flex items-center gap-1.5">{keys}</span>
    </div>
  );
}

export function ControlsPanel() {
  const t = useT();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-sm border border-bone/10 bg-black/25 p-3.5">
        <p className="label-xs mb-1.5">{t.controlsScreen.desktopTitle}</p>
        <Row
          label={t.controlsScreen.move}
          keys={
            <>
              <Key>W</Key>
              <Key>A</Key>
              <Key>S</Key>
              <Key>D</Key>
            </>
          }
        />
        <Row label={t.controlsScreen.look} keys={<Key wide>MOUSE</Key>} />
        <Row label={t.controlsScreen.interact} keys={<Key>E</Key>} />
        <Row label={t.controlsScreen.run} keys={<Key wide>SHIFT</Key>} />
        <Row label={t.controlsScreen.inventory} keys={<Key wide>TAB</Key>} />
        <Row label={t.controlsScreen.pause} keys={<Key wide>ESC</Key>} />
      </div>

      <div className="rounded-sm border border-bone/10 bg-black/25 p-3.5">
        <p className="label-xs mb-1.5">{t.controlsScreen.mobileTitle}</p>
        <Row label={t.controlsScreen.move} keys={<span className="text-[12.5px] text-bone/85">{t.controlsScreen.mobileMove}</span>} />
        <Row label={t.controlsScreen.look} keys={<span className="text-[12.5px] text-bone/85">{t.controlsScreen.mobileLook}</span>} />
        <Row label={t.controlsScreen.interact} keys={<span className="text-[12.5px] text-bone/85">{t.controlsScreen.mobileInteract}</span>} />
        <Row label={t.controlsScreen.run} keys={<span className="text-[12.5px] text-bone/85">{t.controlsScreen.mobileRun}</span>} />
        <Row label={t.controlsScreen.inventory} keys={<span className="text-[12.5px] text-bone/85">{t.controlsScreen.mobileInventory}</span>} />
        <Row label={t.controlsScreen.pause} keys={<span className="text-[12.5px] text-bone/85">{t.controlsScreen.mobilePause}</span>} />
      </div>

      <p className="text-[12px] leading-relaxed text-bone/35 sm:col-span-2">{t.controlsScreen.tip}</p>
    </div>
  );
}
