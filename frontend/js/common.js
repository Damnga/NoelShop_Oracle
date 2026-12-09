/* Tien ich dung chung: goi API, dinh dang tien, dau/cuoi trang, thong bao */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => Number(n || 0).toLocaleString('vi-VN') + '₫';
const fmtTime = t => t ? new Date(t).toLocaleString('vi-VN', { hour12: false }) : '';
const param = k => new URLSearchParams(location.search).get(k);

async function api(path, { method = 'GET', body, form } = {}) {
  const opt = { method, credentials: 'same-origin', headers: {} };
  if (form) opt.body = form;
  else if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
  const res = await fetch(path, opt);
  let data = null;
  try { data = await res.json(); } catch (e) { /* khong co body */ }
  if (!res.ok) { const err = new Error((data && data.error) || 'Có lỗi xảy ra, vui lòng thử lại.'); err.status = res.status; throw err; }
  return data;
}

function toast(msg, isErr) {
  const t = document.createElement('div');
  t.className = 'toast' + (isErr ? ' err' : '');
  t.setAttribute('role', 'status');
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2800);
}

const TREE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l5 7h-3l4 6h-4l3 5H7l3-5H6l4-6H7z"/><rect x="11" y="20" width="2" height="3"/></svg>';

function thumb(p, big) {
  const inner = p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy">` : TREE;
  return `<div class="${big ? 'big ' : ''}thumb" style="--c:${esc(p.color || '#2d6a4f')}">${inner}</div>`;
}

function renderShell(active) {
  document.body.insertAdjacentHTML('afterbegin', `
  <a class="skip" href="#main">Bỏ qua đến nội dung chính</a>
  <div class="topbar">Miễn phí giao hàng cho đơn từ 500.000₫ · Mã <b>NOEL2026</b> giảm 10%, <b>GIANGSINH</b> giảm 15%</div>
  <header class="site"><div class="container">
    <div class="head-row">
      <a class="logo" href="/index.html">${TREE}Noel Shop</a>
      <form class="search" action="/index.html" role="search"><input name="q" placeholder="Tìm đồ trang trí, quà tặng…" aria-label="Tìm kiếm" value="${esc(param('q') || '')}"><button>Tìm</button></form>
      <nav class="nav"><a href="/tracking.html">Tra cứu đơn</a><a href="/cart.html">Giỏ hàng<span class="badge" id="cartCount">0</span></a></nav>
    </div>
    <div class="cats" id="cats"></div>
  </div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="site"><div class="container">
    <b>Noel Shop</b> – Đồ trang trí và quà tặng Giáng sinh. Bài tập lớn Công nghệ Java + Quản trị CSDL Oracle, Nhóm 10 (Trường ĐH Giao thông Vận tải).</div></footer>`);
  api('/api/categories').then(cats => {
    const cur = param('cat');
    $('#cats').innerHTML = `<a href="/index.html" class="${!cur && active === 'home' ? 'on' : ''}">Tất cả</a>` +
      cats.map(c => `<a href="/index.html?cat=${encodeURIComponent(c)}" class="${cur === c ? 'on' : ''}">${esc(c)}</a>`).join('');
  }).catch(() => {});
  refreshCartCount();
}

function refreshCartCount(q) {
  const set = c => { const el = $('#cartCount'); if (el) el.textContent = c.lines.reduce((s, l) => s + l.qty, 0); };
  if (q) return set(q);
  api('/api/cart').then(set).catch(() => {});
}
