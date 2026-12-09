/* Giao dien khach hang theo thiet ke trong bao cao */
const page = document.body.dataset.page;
const main = $('#main');
renderShell(page);
const box = html => { main.innerHTML = `<div class="container">${html}</div>`; };
({ home, product, cart, checkout, tracking, credits }[page])().catch(e => box(`<div class="alert err">${esc(e.message)}</div>`));

function card(p) {
  const tags = (p.discountPercent ? `<span class="tag">-${p.discountPercent}%</span>` : '') + (p.isNew ? '<span class="tag new">Mới</span>' : '');
  const low = p.stock > 0 && p.stock <= 10 ? `<div class="low">Chỉ còn ${p.stock} sản phẩm</div>` : '';
  return `<article class="card"><a href="/product.html?id=${p.id}" aria-label="${esc(p.name)}">${thumb(p, tags)}</a>
    <div class="cat">${esc(p.category)}</div><h3><a href="/product.html?id=${p.id}">${esc(p.name)}</a></h3>
    <div class="price">${money(p.price)}${p.oldPrice ? `<span class="old">${money(p.oldPrice)}</span>` : ''}</div>${low}
    <button class="btn line" data-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}</button></article>`;
}
function bindAdd(root) {
  $$('[data-add]', root).forEach(b => b.onclick = async () => {
    try { refreshCartCount(await api('/api/cart/items', { method: 'POST', body: { productId: +b.dataset.add, qty: 1 } })); toast('Đã thêm vào giỏ hàng'); }
    catch (e) { toast(e.message, true); }
  });
}
const sortSelect = (sort, q, cat) => `<form class="sortbar" method="get" action="/index.html"><input type="hidden" name="q" value="${esc(q)}"><input type="hidden" name="cat" value="${esc(cat)}">
  <label for="sort">Sắp xếp</label><span class="sel"><select id="sort" name="sort" onchange="this.form.submit()">${[['', 'Mặc định'], ['price-asc', 'Giá thấp đến cao'], ['price-desc', 'Giá cao đến thấp'], ['sale', 'Giảm giá nhiều nhất'], ['new', 'Mới nhất']]
    .map(([v, l]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${l}</option>`).join('')}</select></span><noscript><button class="btn sm">Áp dụng</button></noscript></form>`;

async function home() {
  const q = param('q') || '', cat = param('cat') || '', sort = param('sort') || '';
  const list = await api(`/api/products?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}&sort=${sort}`);
  const grid = arr => `<div class="grid">${arr.map(card).join('')}</div>`;
  if (q || cat) {   // trang danh muc / ket qua tim kiem
    const title = cat || `Kết quả cho “${q}”`;
    box(`<div class="crumbs"><a href="/index.html">Trang chủ</a><span>/</span>${esc(cat || 'Tìm kiếm')}</div>
      <div class="sec-head"><div><h1 style="margin:0">${esc(title)}</h1><p class="lead" style="margin:6px 0 0">${list.length} sản phẩm</p></div>${sortSelect(sort, q, cat)}</div>
      ${list.length ? grid(list) : `<div class="empty"><p>Không tìm thấy sản phẩm phù hợp.</p><a class="btn" href="/index.html">Xem tất cả sản phẩm</a></div>`}`);
    return bindAdd(main);
  }
  const days = Math.max(0, Math.ceil((new Date(new Date().getFullYear(), 11, 25) - new Date()) / 864e5));
  const news = list.filter(p => p.isNew), sale = list.filter(p => p.discountPercent > 0);
  const flakes = Array.from({ length: 22 }, () => `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;animation-duration:${8 + Math.random() * 10}s;animation-delay:-${Math.random() * 10}s"></i>`).join('');
  main.innerHTML = `<section class="hero"><div class="snow" aria-hidden="true">${flakes}</div><div class="container">
      <h1>Trang hoàng nhà cửa cho mùa Giáng sinh</h1>
      <p>Cây thông, dây đèn, quả châu và quà tặng được giao tận nhà trên toàn quốc. Đặt trước ngày 20/12 để kịp trang trí đêm Noel.</p>
      <a class="btn gold" href="/index.html?cat=${encodeURIComponent('Cây thông')}">Chọn cây thông</a><a class="btn line light" href="#all">Xem tất cả sản phẩm</a>
      <div class="bauble" role="img" aria-label="Còn ${days} ngày đến Giáng sinh"><div class="str"></div><div class="cap"></div><div class="ball"><b>${days}</b><small>ngày nữa<br>là Giáng sinh</small></div></div></div></section>
    <div class="container"><div class="perks">
      <div class="perk">${I.truck}<div><b>Giao hàng toàn quốc</b><span>Miễn phí cho đơn từ 500.000₫</span></div></div>
      <div class="perk">${I.cash}<div><b>Thanh toán khi nhận hàng</b><span>Kiểm tra hàng rồi mới trả tiền</span></div></div>
      <div class="perk">${I.gift}<div><b>Gói quà miễn phí</b><span>Ghi chú khi đặt hàng, kèm thiệp chúc</span></div></div></div>
      ${news.length ? `<section class="block"><div class="sec-head"><h2>Hàng mới về</h2></div>${grid(news)}</section>` : ''}
      ${sale.length ? `<section class="block"><div class="sec-head"><h2>Đang giảm giá</h2><a class="more" href="/index.html?sort=sale">Xem tất cả ưu đãi</a></div>${grid(sale.slice(0, 4))}</section>` : ''}
      <section class="block" id="all"><div class="sec-head"><h2>Tất cả sản phẩm</h2>${sortSelect(sort, '', '')}</div>${list.length ? grid(sort ? [...list] : list) : '<div class="empty">Chưa có sản phẩm.</div>'}</section></div>`;
  if (sort) { /* da sap xep tu may chu */ }
  bindAdd(main);
}

async function product() {
  const { product: p, related } = await api('/api/products/' + encodeURIComponent(param('id')));
  document.title = p.name + ' – Noel Shop';
  window.__cat = p.category; renderCatsActive();
  const stock = p.stock <= 0 ? '<div class="low" style="color:var(--holly)">Hết hàng</div>' : p.stock <= 10 ? `<div class="low">Chỉ còn ${p.stock} sản phẩm</div>` : '';
  box(`<div class="crumbs"><a href="/index.html">Trang chủ</a><span>/</span><a href="/index.html?cat=${encodeURIComponent(p.category)}">${esc(p.category)}</a><span>/</span>${esc(p.name)}</div>
    <div class="pdp"><div>${thumb(p)}</div><div><div class="cat" style="margin-top:0">${esc(p.category)}</div><h1>${esc(p.name)}</h1>
      <div class="pricerow"><span class="price">${money(p.price)}</span>${p.oldPrice ? `<span class="old">${money(p.oldPrice)}</span><span class="pill">-${p.discountPercent}%</span>` : ''}</div>${stock}
      <p class="desc">${esc(p.description || '')}</p>
      <div class="buyrow"><div class="qty"><button type="button" id="minus" aria-label="Giảm số lượng">−</button><input id="qty" value="1" inputmode="numeric" aria-label="Số lượng"><button type="button" id="plus" aria-label="Tăng số lượng">+</button></div>
        <button class="btn lg" id="add" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ hàng'}</button></div>
      <div class="facts"><div>${I.truck}Miễn phí giao hàng cho đơn từ 500.000₫</div><div>${I.cash}Thanh toán khi nhận hàng</div><div>${I.gift}Gói quà miễn phí khi bạn ghi chú lúc đặt hàng</div></div></div></div>
    ${related.length ? `<section class="block"><div class="sec-head"><h2>Cùng danh mục ${esc(p.category.toLowerCase())}</h2></div><div class="grid">${related.map(card).join('')}</div></section>` : ''}`);
  const qty = $('#qty'), clamp = v => Math.max(1, Math.min(p.stock || 1, parseInt(v) || 1));
  $('#minus').onclick = () => qty.value = clamp(+qty.value - 1);
  $('#plus').onclick = () => qty.value = clamp(+qty.value + 1);
  qty.onchange = () => qty.value = clamp(qty.value);
  $('#add').onclick = async () => {
    try { refreshCartCount(await api('/api/cart/items', { method: 'POST', body: { productId: p.id, qty: +qty.value } })); toast('Đã thêm vào giỏ hàng'); }
    catch (e) { toast(e.message, true); }
  };
  bindAdd(main);
}
function renderCatsActive() { $$('#cats a').forEach(a => a.classList.toggle('on', decodeURIComponent(a.search.replace('?cat=', '')) === window.__cat)); }

const lineThumb = l => thumb({ imageUrl: l.imageUrl, color: l.color, name: l.name });

async function cart() {
  const draw = q => {
    refreshCartCount(q);
    if (!q.lines.length) { box(`<h1>Giỏ hàng</h1><div class="empty"><p>Giỏ hàng của bạn đang trống.</p><a class="btn" href="/index.html">Tiếp tục mua sắm</a></div>`); return; }
    const count = q.lines.reduce((s, l) => s + l.qty, 0);
    const pct = Math.min(100, Math.round((q.subtotal - q.discount) * 100 / 500000));
    box(`<h1>Giỏ hàng</h1><div class="cart-grid"><div>
      <div class="shipbar">${q.freeShipRemaining ? `Mua thêm <b>${money(q.freeShipRemaining)}</b> để được <b>miễn phí giao hàng</b>.` : 'Đơn hàng của bạn được <b>miễn phí giao hàng</b>.'}<div class="bar"><i style="width:${pct}%"></i></div></div>
      ${q.lines.map(l => `<div class="line">${lineThumb(l)}<div class="info"><b>${esc(l.name)}</b><small>${money(l.price)} / sản phẩm</small>${l.qty > l.stock ? `<small style="color:var(--holly)">Chỉ còn ${Math.max(l.stock, 0)} sản phẩm</small>` : ''}<button class="rm" data-rm="${l.productId}">Xóa</button></div>
        <div class="qty sm"><button data-q="${l.productId}" data-d="-1" aria-label="Giảm">−</button><input value="${l.qty}" data-i="${l.productId}" aria-label="Số lượng ${esc(l.name)}"><button data-q="${l.productId}" data-d="1" aria-label="Tăng">+</button></div>
        <div class="amt">${money(l.price * l.qty)}</div></div>`).join('')}
      <a class="back" href="/index.html">Tiếp tục mua sắm</a></div>
      <aside class="card-box"><h3>Tóm tắt đơn hàng</h3><form id="cf"><label class="lbl" for="code">Mã giảm giá</label><div class="inline"><input id="code" name="code" value="${esc(q.coupon || '')}" placeholder="Nhập mã"><button class="btn line sm" style="white-space:nowrap">${q.coupon ? 'Đổi mã' : 'Áp dụng'}</button></div></form>
        <div class="sum"><div class="r"><span>Tạm tính (${count} sản phẩm)</span><b>${money(q.subtotal)}</b></div>
        ${q.coupon ? `<div class="r disc"><span>Mã ${esc(q.coupon)}</span><b>−${money(q.discount)}</b></div>` : ''}
        <div class="r"><span>Phí giao hàng</span><b>${q.shipFee ? money(q.shipFee) : 'Miễn phí'}</b></div>
        <div class="tot"><span>Tổng cộng</span><b>${money(q.total)}</b></div></div>
        <a class="btn block lg" style="margin-top:18px" href="/checkout.html">Đặt hàng</a></aside></div>`);
    $$('[data-q]').forEach(b => b.onclick = () => change(b.dataset.q, +$(`[data-i="${b.dataset.q}"]`).value + +b.dataset.d));
    $$('[data-i]').forEach(i => i.onchange = () => change(i.dataset.i, +i.value));
    $$('[data-rm]').forEach(b => b.onclick = () => run(api('/api/cart/items/' + b.dataset.rm, { method: 'DELETE' })));
    $('#cf').onsubmit = e => { e.preventDefault(); run(api('/api/cart/coupon', { method: 'POST', body: { code: e.target.code.value } }), 'Đã cập nhật mã giảm giá'); };
  };
  const run = async (p, ok) => { try { draw(await p); if (ok) toast(ok); } catch (e) { toast(e.message, true); } };
  const change = (id, qty) => run(api('/api/cart/items/' + id, { method: 'PUT', body: { qty } }));
  draw(await api('/api/cart'));
}

async function checkout() {
  const q = await api('/api/cart');
  if (!q.lines.length) { location.href = '/cart.html'; return; }
  const count = q.lines.reduce((s, l) => s + l.qty, 0);
  box(`<div class="steps3"><span><span class="n">1</span>Giỏ hàng</span><span class="ln"></span><span class="on"><span class="n">2</span>Thông tin giao hàng</span><span class="ln"></span><span><span class="n">3</span>Hoàn tất</span></div>
    <div class="cart-grid" style="grid-template-columns:1fr 380px"><form id="f" novalidate><h1>Thông tin giao hàng</h1><div id="err"></div>
      <div class="field"><label class="lbl" for="name">Họ và tên người nhận</label><input id="name" name="name" autocomplete="name" required></div>
      <div class="field"><label class="lbl" for="phone">Số điện thoại</label><input id="phone" name="phone" inputmode="tel" autocomplete="tel" required><div class="hint">Chúng tôi sẽ gọi số này để xác nhận đơn.</div></div>
      <div class="field"><label class="lbl" for="address">Địa chỉ nhận hàng</label><textarea id="address" name="address" rows="3" placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" required></textarea></div>
      <div class="field"><label class="lbl" for="note">Ghi chú <span class="opt">(không bắt buộc)</span></label><textarea id="note" name="note" rows="2" placeholder="Ví dụ: gói quà, viết thiệp, giao giờ hành chính"></textarea></div>
      <div class="cod">${I.cash}<div><b>Thanh toán khi nhận hàng (COD)</b><span>Bạn trả tiền mặt cho nhân viên giao hàng sau khi kiểm tra hàng.</span></div></div>
      <button class="btn block lg">Xác nhận đặt hàng ${money(q.total)}</button></form>
      <aside class="card-box" style="margin-top:34px"><div class="head"><h3>Đơn hàng của bạn</h3><a href="/cart.html">Sửa</a></div>
        ${q.lines.map(l => `<div class="mini">${lineThumb(l)}<div class="t">${esc(l.name)}<small>Số lượng: ${l.qty}</small></div><b>${money(l.price * l.qty)}</b></div>`).join('')}
        <div class="sum"><div class="r"><span>Tạm tính (${count} sản phẩm)</span><b>${money(q.subtotal)}</b></div>${q.coupon ? `<div class="r disc"><span>Mã ${esc(q.coupon)}</span><b>−${money(q.discount)}</b></div>` : ''}
        <div class="r"><span>Phí giao hàng</span><b>${q.shipFee ? money(q.shipFee) : 'Miễn phí'}</b></div><div class="tot"><span>Tổng cộng</span><b>${money(q.total)}</b></div></div></aside></div>`);
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    try { const o = await api('/api/orders', { method: 'POST', body: b }); location.href = '/tracking.html?id=' + o.id + '&placed=1'; }
    catch (er) { $('#err').innerHTML = `<div class="alert err" role="alert">${esc(er.message)}</div>`; window.scrollTo({ top: 0, behavior: 'smooth' }); }
  };
}

const STEPS = [['PENDING', 'Chờ xác nhận'], ['CONFIRMED', 'Đã xác nhận'], ['SHIPPING', 'Đang giao'], ['DONE', 'Đã giao']];
function orderView(o, placed) {
  const idx = STEPS.findIndex(s => s[0] === o.status), count = o.items.reduce((s, i) => s + i.qty, 0);
  const at = s => { const h = o.history.find(x => x.status === s); return h ? fmtTime(h.at) : ''; };
  return `${placed ? `<div class="alert ok" role="status">Cảm ơn bạn! Đơn hàng <b>#${o.id}</b> đã được tạo. Hãy lưu mã đơn và số điện thoại để tra cứu.</div>` : ''}
  <div class="order-card"><div class="top"><h3>Đơn hàng #${o.id}</h3><span>Đặt lúc ${fmtTime(o.createdAt)}</span></div>
  ${o.status === 'CANCELLED' ? `<div class="cancelled-note">Đơn hàng đã bị hủy${at('CANCELLED') ? ' lúc ' + at('CANCELLED') : ''}.</div>` :
    `<div class="track">${STEPS.map((s, i) => `<div class="st ${o.status === 'DONE' || i < idx ? 'done' : i === idx ? 'now' : ''}"><span class="dot"></span><b>${s[1]}</b><small>${at(s[0])}</small></div>`).join('')}</div>`}
  <dl class="kv"><dt>Người nhận</dt><dd>${esc(o.customerName)}</dd><dt>Giao đến</dt><dd>${esc(o.address)}</dd>${o.note ? `<dt>Ghi chú</dt><dd>${esc(o.note)}</dd>` : ''}</dl>
  ${o.items.map(i => `<div class="oi">${lineThumb(i)}<div class="t">${esc(i.name)}<small>Số lượng: ${i.qty}</small></div><b>${money(i.price * i.qty)}</b></div>`).join('')}
  <div class="sum"><div class="r"><span>Tạm tính (${count} sản phẩm)</span><b>${money(o.subtotal)}</b></div>${o.couponCode ? `<div class="r disc"><span>Mã ${esc(o.couponCode)}</span><b>−${money(o.discount)}</b></div>` : ''}
  <div class="r"><span>Phí giao hàng</span><b>${o.shipFee ? money(o.shipFee) : 'Miễn phí'}</b></div><div class="tot"><span>Tổng cộng</span><b>${money(o.total)}</b></div></div>
  ${o.status === 'PENDING' ? '<button class="btn line red" id="cancel" style="margin-top:20px">Hủy đơn hàng</button>' : ''}</div>`;
}

async function tracking() {
  const show = async (id, phone, placed) => {
    const o = await api(`/api/orders/${encodeURIComponent(id)}?phone=${encodeURIComponent(phone || '')}`);
    $('#result').innerHTML = orderView(o, placed);
    const c = $('#cancel');
    if (c) c.onclick = async () => {
      if (!confirm('Bạn chắc chắn muốn hủy đơn này?')) return;
      try { const r = await api(`/api/orders/${id}/cancel`, { method: 'POST', body: { phone: phone || '' } }); $('#result').innerHTML = orderView(r); toast('Đã hủy đơn'); }
      catch (e) { toast(e.message, true); }
    };
  };
  main.innerHTML = `<div class="container narrow"><h1>Tra cứu đơn hàng</h1><p class="lead">Nhập mã đơn hàng và số điện thoại bạn đã dùng khi đặt hàng.</p>
    <form class="trk-form" id="tf"><div class="field"><label class="lbl" for="oid">Mã đơn hàng</label><input id="oid" name="id" value="${esc(param('id') || '')}" inputmode="numeric"></div>
    <div class="field"><label class="lbl" for="ph">Số điện thoại đặt hàng</label><input id="ph" name="phone" inputmode="tel"></div><button class="btn lg" style="margin-bottom:0">Tra cứu</button></form><div id="result"></div></div>`;
  $('#tf').onsubmit = async e => {
    e.preventDefault();
    try { await show(e.target.id.value.trim(), e.target.phone.value); } catch (er) { $('#result').innerHTML = `<div class="alert err" role="alert">${esc(er.message)}</div>`; }
  };
  if (param('id')) { try { await show(param('id'), '', param('placed')); } catch (e) { /* can nhap so dien thoai */ } }
}

async function credits() {
  box(`<div class="crumbs"><a href="/index.html">Trang chủ</a><span>/</span>Nguồn ảnh sản phẩm</div><h1>Nguồn ảnh sản phẩm</h1>
    <p class="lead">Ảnh sản phẩm được lấy từ các nguồn ảnh mở (Wikimedia Commons, giấy phép Creative Commons) và chỉ dùng cho mục đích học tập. Tên tác giả và giấy phép từng ảnh được ghi trong báo cáo bài tập lớn.</p>
    <p>Sản phẩm chưa có ảnh được hiển thị bằng ô màu thay thế; quản trị viên có thể tải ảnh lên trong mục <b>Sản phẩm và tồn kho</b>.</p>`);
}
