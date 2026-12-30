import { useGameStore, type Quality } from '../store/gameStore';
import { useT } from '../hooks/useT';
import { audio } from '../audio/AudioEngine';
import { Button } from './Button';

const QUALITIES: Quality[] = ['low', 'medium', 'high'];

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  percent,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  percent?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-center justify-between text-sm text-bone/80">
        <span>{label}</span>
        <span className="font-mono text-xs text-ember-300/80" dir="ltr">
          {percent ? Math.round(value * 100) + '%' : value.toFixed(2)}
        </span>
      </span>
      <input
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export function SettingsPanel() {
  const t = useT();
  const settings = useGameStore((s) => s.settings);
  const update = useGameStore((s) => s.updateSettings);
  const reset = useGameStore((s) => s.resetSettings);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="label-xs mb-3">{t.settings.audio}</p>
        <div className="flex flex-col gap-3">
          <Slider
            label={t.settings.master}
            value={settings.masterVolume}
            min={0}
            max={1}
            step={0.05}
            percent
            onChange={(v) => update({ masterVolume: v })}
          />
          <Slider
            label={t.settings.ambient}
            value={settings.ambientVolume}
            min={0}
            max={1}
            step={0.05}
            percent
            onChange={(v) => update({ ambientVolume: v })}
          />
          <Slider
            label={t.settings.sfx}
            value={settings.sfxVolume}
            min={0}
            max={1}
            step={0.05}
            percent
            onChange={(v) => update({ sfxVolume: v })}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            update({ muted: !settings.muted });
            audio.click();
          }}
          className="mt-3 flex w-full items-center justify-between rounded border border-bone/10 bg-black/30 px-3 py-2.5 text-sm"
        >
          <span>{t.settings.mute}</span>
          <span
            className={`relative h-6 w-11 rounded-full transition-colors ${
              settings.muted ? 'bg-ember-500/70' : 'bg-bone/15'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-bone transition-all ${
                settings.muted ? 'right-0.5' : 'right-[22px]'
              }`}
            />
          </span>
        </button>
      </div>

      <div>
        <p className="label-xs mb-3">{t.settings.controls}</p>
        <div className="flex flex-col gap-3">
          <Slider
            label={t.settings.mouseSens}
            value={settings.mouseSensitivity}
            min={0.3}
            max={2.5}
            step={0.05}
            onChange={(v) => update({ mouseSensitivity: v })}
          />
          <Slider
            label={t.settings.touchSens}
            value={settings.touchSensitivity}
            min={0.3}
            max={2.5}
            step={0.05}
            onChange={(v) => update({ touchSensitivity: v })}
          />
        </div>
        <button
          type="button"
          onClick={() => {
            update({ invertY: !settings.invertY });
            audio.click();
          }}
          className="mt-3 flex w-full items-center justify-between rounded border border-bone/10 bg-black/30 px-3 py-2.5 text-sm"
        >
          <span>{t.settings.invertY}</span>
          <span
            className={`relative h-6 w-11 rounded-full transition-colors ${
              settings.invertY ? 'bg-ember-500/70' : 'bg-bone/15'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-bone transition-all ${
                settings.invertY ? 'right-0.5' : 'right-[22px]'
              }`}
            />
          </span>
        </button>
      </div>

      <div>
        <p className="label-xs mb-3">{t.settings.graphics}</p>
        <div className="grid grid-cols-3 gap-2">
          {QUALITIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => {
                update({ quality: q });
                audio.click();
              }}
              className={`rounded border px-2 py-2.5 text-sm transition-colors ${
                settings.quality === q
                  ? 'border-ember-400/70 bg-ember-500/20 text-bone'
                  : 'border-bone/10 bg-black/30 text-bone/70 hover:border-bone/25'
              }`}
            >
              {q === 'low' ? t.settings.low : q === 'medium' ? t.settings.medium : t.settings.high}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-bone/40">{t.qualityNote[settings.quality]}</p>
      </div>

      <div>
        <p className="label-xs mb-3">{t.settings.language}</p>
        <div className="grid grid-cols-2 gap-2">
          {(['ar', 'en'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => {
                update({ language: lang });
                audio.click();
              }}
              className={`rounded border px-2 py-2.5 text-sm transition-colors ${
                settings.language === lang
                  ? 'border-ember-400/70 bg-ember-500/20 text-bone'
                  : 'border-bone/10 bg-black/30 text-bone/70 hover:border-bone/25'
              }`}
            >
              {lang === 'ar' ? 'العربية' : 'English'}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            update({ subtitles: !settings.subtitles });
            audio.click();
          }}
          className="mt-3 flex w-full items-center justify-between rounded border border-bone/10 bg-black/30 px-3 py-2.5 text-sm"
        >
          <span>{t.settings.subtitles}</span>
          <span
            className={`relative h-6 w-11 rounded-full transition-colors ${
              settings.subtitles ? 'bg-ember-500/70' : 'bg-bone/15'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-bone transition-all ${
                settings.subtitles ? 'right-0.5' : 'right-[22px]'
              }`}
            />
          </span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-bone/10 pt-3">
        <p className="text-xs text-bone/35">{t.settings.langNote}</p>
        <Button variant="plain" onClick={reset} className="!min-h-0 !px-3 !py-1.5 !text-xs">
          {t.settings.reset}
        </Button>
      </div>
    </div>
  );
}
