import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/index.css';
import { useGameStore } from './store/gameStore';
import { playerState } from './player/playerState';
import { getColliders, getObbs } from './game/collision';
import { input } from './game/input';
import { getRegistry } from './interactions/interactionRegistry';
import { audio } from './audio/AudioEngine';

const container = document.getElementById('root');
if (!container) throw new Error('root element missing');

class ErrorBoundary extends Component<{ children: ReactNode }, { err: Error | null }> {
  state = { err: null as Error | null };
  static getDerivedStateFromError(err: Error) {
    return { err };
  }
  componentDidCatch(err: Error) {
    // اطبع الخطأ كاملاً على الشاشة بدل شاشة سوداء صامتة
    const el = document.getElementById('__err');
    const text = 'RENDER ERROR: ' + err.message + '\n' + String(err.stack || '').split('\n').slice(0, 8).join('\n');
    if (el) el.textContent += text + '\n---\n';
    else {
      const d = document.createElement('div');
      d.id = '__err';
      d.style.cssText =
        'position:fixed;left:0;right:0;bottom:0;z-index:99999;max-height:55vh;overflow:auto;background:#2a0d0d;color:#ffd9d9;font:13px/1.55 ui-monospace,Menlo,monospace;padding:12px 14px;direction:ltr;text-align:left;white-space:pre-wrap;border-top:2px solid #ff5a5a';
      d.textContent = text;
      document.body.appendChild(d);
    }
  }
  render() {
    if (this.state.err) {
      return (
        <div style={{ padding: 24, color: '#ffd9d9', fontFamily: 'monospace', direction: 'ltr', textAlign: 'left' }}>
          <div style={{ fontSize: 16, marginBottom: 8 }}>RENDER ERROR</div>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 12 }}>{this.state.err.message}</pre>
          <pre style={{ whiteSpace: 'pre-wrap', fontSize: 11, opacity: 0.75 }}>{String(this.state.err.stack || '')}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(container).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);

/**
 * سطح تشخيصي للنموذج الأولي: يسمح بفحص الحالة من خارج الصفحة
 * (اختبارات آلية أو وحدة تحكم المتصفح).
 */
declare global {
  interface Window {
    __room404?: {
      store: typeof useGameStore;
      player: typeof playerState;
      colliders: typeof getColliders;
      obbs: typeof getObbs;
      interactions: typeof getRegistry;
      input: typeof input;
      audio: typeof audio;
      version: string;
    };
  }
}

window.__room404 = {
  store: useGameStore,
  player: playerState,
  colliders: getColliders,
  obbs: getObbs,
  interactions: getRegistry,
  input,
  audio,
  version: '0.2.0',
};
