// Vẽ sẵn SVG thành ảnh (B-24, máy điện thoại bị giật). Trình duyệt rasterize <img> một lần, nên thế giới không còn
// hàng nghìn nút SVG sống và CSS drop-shadow phải tính lại mỗi lần vẽ. Bóng đổ vẽ luôn vào ảnh.
// Phần có animation (chọn theo class) tách thành lớp ảnh riêng, đúng thứ tự vẽ, để CSS animation
// (chỉ transform/opacity) chạy trên compositor mà không làm vẽ lại phần tĩnh.
const NS = 'http://www.w3.org/2000/svg';
const SHADOW = 'flood-color="#3a200e" flood-opacity=".35"'; // = var(--shadow)

const svgURL = (vb, ratio, inner) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="${NS}" viewBox="${vb.join(' ')}" preserveAspectRatio="${ratio}">${inner}</svg>`)}`;

/** Bộ lọc bóng đổ: cả hình kèm bóng, hoặc chỉ riêng bóng (lớp dưới cùng khi hình bị tách lớp). */
const shadowed = ([dx, dy, sd], onlyShadow, inner) => {
  const fx = onlyShadow
    ? `<feGaussianBlur in="SourceAlpha" stdDeviation="${sd}"/><feOffset dx="${dx}" dy="${dy}" result="o"/><feFlood ${SHADOW}/><feComposite in2="o" operator="in"/>`
    : `<feDropShadow dx="${dx}" dy="${dy}" stdDeviation="${sd}" ${SHADOW}/>`;
  return `<filter id="bk-sh" x="-30%" y="-30%" width="160%" height="160%">${fx}</filter><g filter="url(#bk-sh)">${inner}</g>`;
};

const openTag = (n) => `<${n.localName}${[...n.attributes].map((a) => ` ${a.name}="${a.value.replace(/"/g, '&quot;')}"`).join('')}>`;

/**
 * Đổi một chuỗi <svg> thành các <img> xếp chồng phủ kín khung cha (cha cần position).
 * @param {string} svg chuỗi <svg viewBox="…">…</svg>
 * @param {{ shadow?: number[], box?: number, anim?: string, cls?: string }} [o]
 *   shadow: [dx, dy, blur] tính bằng px như CSS drop-shadow; box: bề rộng khung (px) để đổi px sang đơn vị viewBox;
 *   anim: selector các phần có animation, tách thành lớp riêng giữ nguyên class (CSS animation áp vào <img>);
 *   cls: class thêm cho ảnh khi không tách lớp.
 * @returns {string}
 */
export function bakeSVG(svg, { shadow, box, anim, cls = '' } = {}) {
  const root = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
  const vb = (root.getAttribute('viewBox') ?? `0 0 ${root.getAttribute('width')} ${root.getAttribute('height')}`).trim().split(/[\s,]+/).map(Number);
  const ratio = root.getAttribute('preserveAspectRatio') ?? 'xMidYMid meet';
  const k = box ? vb[2] / box : 1;
  const sh = shadow && [shadow[0] * k, shadow[1] * k, (shadow[2] / 2) * k]; // blur của CSS ≈ 2 × stdDeviation
  // chừa lề cho bóng và nét vẽ tràn khung (các hình dùng overflow: visible)
  const pad = (sh ? Math.max(Math.abs(sh[0]), Math.abs(sh[1])) + sh[2] * 3 : 0) + vb[2] * 0.04;
  const pvb = [vb[0] - pad, vb[1] - pad, vb[2] + 2 * pad, vb[3] + 2 * pad];
  const at = `left:${(-pad / vb[2]) * 100}%;top:${(-pad / vb[3]) * 100}%;width:${(pvb[2] / vb[2]) * 100}%;height:${(pvb[3] / vb[3]) * 100}%`;
  const kids = [...root.children];
  const defs = kids.filter((n) => n.localName === 'defs').map((n) => n.outerHTML).join('');
  const body = kids.filter((n) => n.localName !== 'defs');
  const img = (inner, c = '', style = '') =>
    `<img class="baked${c ? ` ${c}` : ''}" alt="" draggable="false" style="${at}${style}" src="${svgURL(pvb, ratio, defs + inner)}">`;
  const html = (nodes) => nodes.map((n) => n.outerHTML).join('');
  const moving = (n) => anim && (n.matches(anim) || n.querySelector(anim));

  if (!body.some(moving)) return img(sh ? shadowed(sh, false, html(body)) : html(body), cls);
  return (sh ? img(shadowed(sh, true, html(body))) : '') + layers(body, '', '');

  // Gom các nút tĩnh liền nhau thành một ảnh; nút động thành ảnh riêng (hoặc khung riêng nếu bên trong còn nút động).
  function layers(nodes, open, close) {
    let run = '';
    let out = '';
    const flush = () => { if (run) out += img(open + run + close); run = ''; };
    for (const n of nodes) {
      if (!moving(n)) { run += n.outerHTML; continue; }
      flush();
      if (!n.matches(anim)) { out += layers([...n.children], open + openTag(n), `</${n.localName}>${close}`); continue; }
      const c = n.getAttribute('class');
      const style = `${n.hasAttribute('style') ? `;${n.getAttribute('style')}` : ''}${n.hasAttribute('opacity') ? `;opacity:${n.getAttribute('opacity')}` : ''}`;
      ['class', 'style', 'opacity'].forEach((a) => n.removeAttribute(a));
      out += n.querySelector(anim)
        ? `<div class="layer ${c}" style="${style.slice(1)}">${layers([...n.children], open + openTag(n), `</${n.localName}>${close}`)}</div>`
        : img(open + n.outerHTML + close, c, style);
    }
    flush();
    return out;
  }
}
