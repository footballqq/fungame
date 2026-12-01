// 新概念英语工具函数：R2 图片解析、预留音频接口、富文本渲染、乱序与判分
import { getSettings } from './nce_store.js';

export function getImgRoot() {
  try {
    const params = new URLSearchParams(location.search);
    const q = params.get('imgRoot');
    if (q) return q.replace(/\/+$/, '');
  } catch {}
  if (typeof window !== 'undefined' && window.IMG_ROOT) {
    return String(window.IMG_ROOT).replace(/\/+$/, '');
  }
  try {
    if (typeof location !== 'undefined' && location.hostname.endsWith('.pages.dev')) {
      return 'https://pub-bdfae4d0af3a482494691abe07411e09.r2.dev';
    }
  } catch {}
  return '';
}

export function resolveImageUrl(relPath) {
  if (!relPath) return '';
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const clean = String(relPath).replace(/^\/+/, '');
  const root = getImgRoot();
  return root ? `${root}/${clean}` : clean;
}

// 预留音频接口：优先读取 URL ?audioRoot= -> window.AUDIO_ROOT -> localStorage.nce_settings.audioRoot
export function getAudioRoot() {
  try {
    const params = new URLSearchParams(location.search);
    const q = params.get('audioRoot');
    if (q) return q.replace(/\/+$/, '');
  } catch {}
  if (typeof window !== 'undefined' && window.AUDIO_ROOT) {
    return String(window.AUDIO_ROOT).replace(/\/+$/, '');
  }
  const st = getSettings();
  if (st.audioRoot && String(st.audioRoot).trim()) {
    return String(st.audioRoot).trim().replace(/\/+$/, '');
  }
  return '';
}

export function resolveAudioUrl(audioMeta) {
  if (!audioMeta || !audioMeta.relative_path) return '';
  const root = getAudioRoot();
  if (!root) return '';
  const clean = String(audioMeta.relative_path).replace(/^\/+/, '');
  return `${root}/${encodeURI(clean)}`;
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderRichText(text) {
  if (!text) return '';
  const parts = String(text).split(/(<table[\s\S]*?<\/table>)/gi);
  return parts
    .map(part => {
      if (/^<table/i.test(part)) return part;
      return escapeHtml(part).replace(/\n/g, '<br>');
    })
    .join('');
}

export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function normalizeEnglish(str) {
  return String(str ?? '')
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:'"()\-]/g, '')
    .replace(/\s+/g, ' ');
}

export function formatDuration(seconds) {
  const s = Math.round(Number(seconds || 0));
  if (!s) return '';
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${String(rem).padStart(2, '0')}`;
}
