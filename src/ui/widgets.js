// Thông báo góc và bảng nổi dùng chung.

let toastBox = null;

/**
 * Hiện một thông báo ở góc phải trên.
 * @param {string} text
 * @param {'info'|'error'|'rare'} [kind='info']
 * @param {string} [iconSvg] chuỗi <svg> đặt trước chữ
 */
export function toast(text, kind = 'info', iconSvg = '') {
  if (!toastBox?.isConnected) {
    toastBox = document.createElement('div');
    toastBox.className = 'toasts';
    toastBox.setAttribute('role', 'status');
    toastBox.setAttribute('aria-live', 'polite');
    document.body.append(toastBox);
  }
  const t = document.createElement('div');
  t.className = `toast ${kind}`;
  t.innerHTML = iconSvg;
  t.append(text);
  toastBox.append(t);
  while (toastBox.children.length > 4) toastBox.firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, kind === 'rare' ? 4500 : 2600);
}

/**
 * Mở một bảng nổi có tiêu đề và nút đóng. Esc hoặc bấm nền để đóng.
 * @param {string} title
 * @param {() => void} [onClose]
 * @returns {{ body: HTMLElement, close: () => void }}
 */
export function openPanel(title, onClose) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';
  overlay.innerHTML = `<div class="panel" role="dialog" aria-modal="true"><div class="panel-head"><h2></h2><button class="panel-close" aria-label="Đóng">×</button></div><div class="panel-body"></div></div>`;
  overlay.querySelector('h2').textContent = title;
  const prevFocus = document.activeElement;
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  function close() {
    if (!overlay.isConnected) return;
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    onClose?.();
    prevFocus?.focus?.();
  }
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  overlay.querySelector('.panel-close').addEventListener('click', close);
  document.addEventListener('keydown', onKey);
  document.body.append(overlay);
  overlay.querySelector('.panel-close').focus();
  return { body: overlay.querySelector('.panel-body'), close };
}

/** Định dạng số kiểu Việt Nam: 1.234.567 */
export const fmt = (n) => Math.round(n).toLocaleString('vi-VN');

/** m:ss từ mili giây */
export const mmss = (ms) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
