// Thùng ủ phân và phân bón (B-10). Chỉ đọc game.state; ghi qua game.compost và game.applyFertilizer.
import { slotHTML, itemName } from './hud.js';
import { itemSVG, plantSVG } from './sprites.js';
import { toast, openPanel } from './widgets.js';
import { COMPOST } from '../core/config.js';
import { PLANTS } from '../data/plants.js';
import { MUTATION_INFO } from '../data/mutations.js';

const POP_MS = 1600;

/**
 * @param {{ game: *, failed: (r: *) => boolean, binEl: HTMLElement }} deps
 */
export function mountCompost({ game, failed, binEl }) {
  // Hiệu ứng ra gói phân: gói bay lên khỏi thùng, thùng nảy, kèm toast
  game.on('fertilizerMade', ({ item }) => {
    toast(`Thùng ủ ra 1 gói ${itemName(item)}!`);
    const pop = document.createElement('span');
    pop.className = 'fert-pop';
    pop.innerHTML = itemSVG(item);
    binEl.append(pop);
    binEl.classList.remove('made');
    void binEl.offsetWidth; // chạy lại animation nếu ra 2 gói liền nhau
    binEl.classList.add('made');
    setTimeout(() => pop.remove(), POP_MS);
  });

  const allItems = () => [...game.state.bag, ...game.state.storage.items];
  const slots = (items, selected) => `<div class="slots">${items.map((it) =>
    `<button class="slot${it.id === selected ? ' selected' : ''}" data-id="${it.id}" aria-label="${itemName(it)} × ${it.count}" title="${itemName(it)}">${slotHTML(it)}</button>`).join('')}</div>`;

  function openCompost() {
    let tab = 'compost';
    let selected = null; // chồng đang chọn (hạt/cây tàn hoặc gói phân)
    let confirm = null; // { id, n } khi hạt hiếm chờ xác nhận
    const off = game.on('inventoryChanged', render);
    const panel = openPanel('Thùng ủ phân', () => off());
    panel.body.addEventListener('click', onClick);
    render();

    function render() {
      const items = allItems();
      if (!items.some((it) => it.id === selected)) selected = null;
      const head = `<div class="tabs" role="tablist">${[['compost', 'Ủ phân'], ['fert', 'Bón phân']].map(([k, n]) =>
        `<button class="tab${tab === k ? ' on' : ''}" role="tab" aria-selected="${tab === k}" data-tab="${k}">${n}</button>`).join('')}</div>`;
      panel.body.innerHTML = head + (tab === 'compost' ? compostHTML(items) : fertHTML(items));
    }

    function compostHTML(items) {
      const p = game.state.compost.progress;
      const pile = items.filter((it) => it.kind === 'seed' || it.kind === 'withered');
      let html = `<p>Đủ ${COMPOST.seedsPerBag} điểm ra 1 gói phân bón ngẫu nhiên. Hạt được 1 điểm, cây tàn được ${COMPOST.witheredValue} điểm.</p>
        <div class="compost-progress"><span class="meter"><i style="transform:scaleX(${p / COMPOST.seedsPerBag})"></i></span><b>${p}/${COMPOST.seedsPerBag}</b></div>`;
      if (!pile.length) return `${html}<p class="empty-note">Chưa có hạt hay cây tàn nào trong túi và kho.</p>`;
      html += slots(pile, selected);
      const it = pile.find((x) => x.id === selected);
      if (!it) return `${html}<p class="empty-note">Chọn hạt hoặc cây tàn để ủ.</p>`;
      const pts = it.kind === 'withered' ? COMPOST.witheredValue : 1;
      html += `<div class="detail"><h3>${itemName(it)}</h3><p>Có ${it.count} · mỗi cái ${pts} điểm</p>`;
      if (confirm?.id === it.id) {
        html += `<p class="warn">Hạt #${it.tier} là hạt hiếm. Ủ thật không?</p><div class="actions">
          <button class="btn alt" data-compost="${it.id}" data-n="${confirm.n}" data-ok="1">Vẫn ủ ${confirm.n}</button><button class="btn" data-cancel>Thôi</button></div>`;
      } else {
        html += `<div class="actions"><button class="btn" data-compost="${it.id}" data-n="1">Ủ 1 · +${pts}</button>${it.count > 1
          ? `<button class="btn alt" data-compost="${it.id}" data-n="${it.count}">Ủ hết ${it.count} · +${pts * it.count}</button>` : ''}</div>`;
      }
      return `${html}</div>`;
    }

    function fertHTML(items) {
      const ferts = items.filter((it) => it.kind === 'fertilizer');
      if (!ferts.length) return '<p class="empty-note">Chưa có gói phân bón. Ủ đủ điểm trong thùng để nhận gói.</p>';
      let html = `<p>Chọn gói phân, rồi chọn cây để bón. Cây nhận thêm đột biến của gói.</p>${slots(ferts, selected)}`;
      const fert = ferts.find((x) => x.id === selected);
      if (!fert) return `${html}<p class="empty-note">Chọn một gói phân bón.</p>`;
      const m = fert.mutations[0];
      const btn = (attrs, tier, mutations, label) => {
        const has = mutations.includes(m);
        return `<button class="target"${attrs}${has ? ' disabled' : ''} title="${has ? `Đã có ${MUTATION_INFO[m].name}` : `Bón cho ${label}`}">${plantSVG(tier, 4, mutations)}<span>${label}${has ? ' · đã có' : ''}</span></button>`;
      };
      const plots = game.state.plots.map((p, i) => (p.crop ? btn(` data-plot="${i}"`, p.crop.tier, p.crop.mutations, `Ô ${i + 1} · ${PLANTS[p.crop.tier - 1].name}`) : '')).join('');
      const stacks = items.filter((it) => it.kind === 'plant').map((it) => btn(` data-stack="${it.id}"`, it.tier, it.mutations, `${itemName(it)}${it.count > 1 ? ` ×${it.count}` : ''}`)).join('');
      const farm = [...game.state.farm.plants].sort((a, b) => a.spot - b.spot).map((p) => btn(` data-farm="${p.id}"`, p.tier, p.mutations, `Chỗ ${p.spot + 1} · ${PLANTS[p.tier - 1].name}`)).join('');
      const group = (title, body) => `<h3>${title}</h3>${body ? `<div class="targets">${body}</div>` : '<p class="empty-note">Không có cây nào.</p>'}`;
      return `${html}<div class="detail"><p>Gói <b>${MUTATION_INFO[m].name}</b>: ${MUTATION_INFO[m].desc}</p>
        ${group('Ô đất', plots)}${group('Cây trong túi và kho', stacks)}${group('Cây trong vườn', farm)}</div>`;
    }

    function onClick(e) {
      const t = e.target.closest('button');
      if (!t || t.disabled) return;
      if (t.dataset.tab) { tab = t.dataset.tab; selected = null; confirm = null; render(); return; }
      if (t.dataset.id) { selected = Number(t.dataset.id); confirm = null; render(); return; }
      if (t.hasAttribute('data-cancel')) { confirm = null; render(); return; }
      if (t.dataset.compost) {
        const id = Number(t.dataset.compost); const n = Number(t.dataset.n);
        const r = game.compost(id, n, { confirmed: Boolean(t.dataset.ok) });
        if (!r.ok && r.error === 'need-confirm') { confirm = { id, n }; render(); return; }
        confirm = null;
        if (!failed(r)) render();
        return;
      }
      const target = t.dataset.plot ? { plot: Number(t.dataset.plot) }
        : t.dataset.stack ? { stackId: Number(t.dataset.stack) }
          : t.dataset.farm ? { farmPlantId: Number(t.dataset.farm) } : null;
      if (!target) return;
      const fert = allItems().find((x) => x.id === selected);
      const label = t.querySelector('span').textContent;
      if (failed(game.applyFertilizer(selected, target))) return;
      toast(`Đã bón ${fert ? itemName(fert) : 'phân bón'} cho ${label}`);
      render();
    }
  }

  /**
   * Bón phân cho một cây đang lớn (B-21): liệt kê gói phân trong túi và kho, gói trùng đột biến thì mờ.
   * @param {{ plot: number } | { farmPlantId: number }} target @param {string} title tên cây @param {string} [note] dòng phụ
   */
  function openFertilize(target, title, note = '') {
    const living = () => ('plot' in target ? game.state.plots[target.plot]?.crop : game.state.farm.plants.find((p) => p.id === target.farmPlantId));
    const panel = openPanel(`Bón phân · ${title}`);
    const draw = () => {
      const plant = living();
      if (!plant) { panel.close(); return; }
      const ferts = allItems().filter((it) => it.kind === 'fertilizer');
      const list = ferts.map((it) => {
        const has = plant.mutations.includes(it.mutations[0]);
        return `<button class="target" data-fert="${it.id}"${has ? ' disabled' : ''} title="${has ? 'Cây đã có đột biến này' : `Bón ${itemName(it)}`}">${itemSVG(it)}<span>${itemName(it)} ×${it.count}${has ? ' · đã có' : ''}</span></button>`;
      }).join('');
      panel.body.innerHTML = `${note ? `<p>${note}</p>` : ''}${ferts.length
        ? `<p class="empty-note">Chọn gói phân để bón. Cây nhận thêm đột biến của gói.</p><div class="targets">${list}</div>`
        : '<p class="empty-note">Chưa có phân bón, ủ hạt ở thùng ủ phân.</p>'}`;
    };
    panel.body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-fert]');
      if (!b || b.disabled) return;
      const fert = allItems().find((x) => x.id === Number(b.dataset.fert));
      if (failed(game.applyFertilizer(Number(b.dataset.fert), target))) return;
      toast(`Đã bón ${fert ? itemName(fert) : 'phân bón'} cho ${title}`);
      panel.close();
    });
    draw();
  }

  return { openCompost, openFertilize };
}
