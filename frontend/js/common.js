/* Tien ich dung chung: goi API, dinh dang, icon, dau/cuoi trang */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => Number(n || 0).toLocaleString('vi-VN') + '₫';
const pad = n => String(n).padStart(2, '0');
const fmtTime = t => { if (!t) return ''; const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}, ${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`; };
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

/* Bo icon SVG (thay emoji de hien thi dong nhat tren moi may) */
const I = {
  tree: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2l4.5 6.5h-2.7L17.5 14h-3.2l3.7 5.5H6L9.7 14H6.5l3.7-5.5H7.5z"/><rect x="11" y="19" width="2" height="3"/></svg>',
  search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
  bag: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
  truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/></svg>',
  cash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3.5 8 4.5 8 8 12 8zM12 8s1.5-4.500 4-3.500S16 8 12 8z"/></svg>',
  image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>'
};

/* Anh san pham; chua co anh -> o mau (pha 18% mau rieng cua san pham) kem bieu tuong */
function thumb(p, extra = '') {
  const inner = p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="${esc(p.name)}" loading="lazy">` : `<span class="ph">${I.tree.replace('class="ico"', 'class="ph"')}</span>`;
  return `<div class="thumb" style="--c:${esc(p.color || '#2d6a4f')}">${inner}${extra}</div>`;
}

const CATS = ['Cây thông', 'Trang trí', 'Đèn LED', 'Quà tặng', 'Trang phục', 'Bánh kẹo'];

function renderShell(active) {
  document.body.insertAdjacentHTML('afterbegin', `
  <a class="skip" href="#main">Bỏ qua đến nội dung chính</a>
  <div class="topbar">Miễn phí giao hàng cho đơn từ 500.000₫. Nhập mã <b>NOEL2026</b> khi thanh toán để giảm thêm 10%.</div>
  <header class="site"><div class="container"><div class="head-row">
    <a class="logo" href="/index.html"><span class="mark">${I.tree}</span>Noel Shop</a>
    <form class="search" action="/index.html" role="search"><input name="q" placeholder="Tìm cây thông, đèn, quà tặng..." aria-label="Tìm kiếm sản phẩm" value="${esc(param('q') || '')}"><button aria-label="Tìm">${I.search}</button></form>
    <nav class="nav" aria-label="Điều hướng chính"><a href="/tracking.html">Tra cứu đơn</a><a href="/cart.html" aria-label="Giỏ hàng">${I.bag}<span class="lbl-t">Giỏ hàng</span><span class="badge" id="cartCount">0</span></a></nav>
  </div></div>
  <nav class="cats" aria-label="Danh mục"><div class="container" id="cats"></div></nav></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="site"><div class="container"><div class="foot">
    <div><a class="logo" href="/index.html"><span class="mark">${I.tree}</span>Noel Shop</a><p>Đồ trang trí và quà Giáng sinh, giao tận nhà trên toàn quốc. Thanh toán khi nhận hàng.</p></div>
    <div><h4>Danh mục</h4><ul id="footCats"></ul></div>
    <div><h4>Hỗ trợ khách hàng</h4><ul><li><a href="/tracking.html">Tra cứu đơn hàng</a></li><li><a href="/cart.html">Giỏ hàng của bạn</a></li><li><a href="/credits.html">Nguồn ảnh sản phẩm</a></li></ul></div>
  </div><div class="copy">© 2026 Noel Shop – Bài tập lớn Công nghệ Java và Quản trị CSDL Oracle, Nhóm 10, Trường Đại học Giao thông Vận tải.</div></div></footer>`);
  const draw = cats => {
    const cur = param('cat');
    $('#cats').innerHTML = `<a href="/index.html" class="${active === 'home' && !cur ? 'on' : ''}">Tất cả</a>` +
      cats.map(c => `<a href="/index.html?cat=${encodeURIComponent(c)}" class="${cur === c || (active === 'product' && window.__cat === c) ? 'on' : ''}">${esc(c)}</a>`).join('');
    $('#footCats').innerHTML = cats.map(c => `<li><a href="/index.html?cat=${encodeURIComponent(c)}">${esc(c)}</a></li>`).join('');
  };
  draw(CATS);
  api('/api/categories').then(c => { window.__cats = c; draw(c); }).catch(() => {});
  refreshCartCount();
}

function refreshCartCount(q) {
  const set = c => { const el = $('#cartCount'); if (el) el.textContent = c.lines.reduce((s, l) => s + l.qty, 0); };
  if (q) return set(q);
  api('/api/cart').then(set).catch(() => {});
}
