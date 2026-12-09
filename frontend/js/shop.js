/* Giao dien khach hang: trang chu, chi tiet, gio hang, dat hang, tra cuu */
const page = document.body.dataset.page;
const main = $('#main');
renderShell(page);
({ home, product, cart, checkout, tracking }[page])().catch(e => { main.innerHTML = `<div class="alert err">${esc(e.message)}</div>`; });

function card(p) {
  const low = p.stock > 0 && p.stock <= 10 ? `<span class="low">Chỉ còn ${p.stock} sản phẩm</span>` : '';
  return `<article class="card">
    <a href="/product.html?id=${p.id}" aria-label="${esc(p.name)}"><div class="thumb-wrap">${thumbWithTags(p)}</div></a>
    <div class="body"><span class="cat">${esc(p.category)}</span>
      <h3><a href="/product.html?id=${p.id}">${esc(p.name)}</a></h3>
      <div><span class="price">${money(p.price)}</span>${p.oldPrice ? `<span class="old">${money(p.oldPrice)}</span>` : ''}</div>${low}
      <button class="btn sm" data-add="${p.id}" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}</button>
    </div></article>`;
}
function thumbWithTags(p) {
  return thumb(p).replace('</div>', `${p.discountPercent ? `<span class="tag">-${p.discountPercent}%</span>` : ''}${p.isNew ? '<span class="tag new">Mới</span>' : ''}</div>`);
}
function bindAdd(root) {
  $$('[data-add]', root).forEach(b => b.onclick = async () => {
    try { refreshCartCount(await api('/api/cart/items', { method: 'POST', body: { productId: +b.dataset.add, qty: 1 } })); toast('Đã thêm vào giỏ hàng'); }
    catch (e) { toast(e.message, true); }
  });
}

async function home() {
  const q = param('q') || '', cat = param('cat') || '', sort = param('sort') || '';
  const list = await api(`/api/products?q=${encodeURIComponent(q)}&cat=${encodeURIComponent(cat)}&sort=${sort}`);
  const filtering = q || cat;
  const days = Math.max(0, Math.ceil((new Date(new Date().getFullYear(), 11, 25) - new Date()) / 864e5));
  const grid = arr => `<div class="grid">${arr.map(card).join('')}</div>`;
  let html = '';
  if (!filtering) html += `<section class="hero"><h1>Giáng sinh<br>rực rỡ cùng Noel Shop</h1>
    <p>Cây thông, đèn trang trí, quà tặng và phụ kiện – giao toàn quốc, thanh toán khi nhận hàng.</p>
    <a class="btn gold" href="#all">Mua sắm ngay</a>
    <div class="bauble" aria-label="Còn ${days} ngày đến Giáng sinh"><div><b>${days}</b><span>ngày nữa</span></div></div></section>`;
  html += `<form class="toolbar" id="sortForm"><h2 class="sec" style="margin:0;flex:1">${filtering ? `Kết quả${cat ? ' – ' + esc(cat) : ''}${q ? ' cho “' + esc(q) + '”' : ''} (${list.length})` : 'Sản phẩm'}</h2>
    <input type="hidden" name="q" value="${esc(q)}"><input type="hidden" name="cat" value="${esc(cat)}">
    <label>Sắp xếp <select name="sort" onchange="this.form.submit()">${[['', 'Mặc định'], ['price-asc', 'Giá tăng dần'], ['price-desc', 'Giá giảm dần'], ['sale', 'Giảm giá nhiều nhất'], ['new', 'Mới nhất']]
      .map(([v, l]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <noscript><button class="btn sm">Áp dụng</button></noscript></form>`;
  if (!list.length) html += `<div class="empty"><p>Không tìm thấy sản phẩm phù hợp.</p><a class="btn" href="/index.html">Xem tất cả sản phẩm</a></div>`;
  else if (filtering || sort) html += grid(list);
  else {
    const news = list.filter(p => p.isNew), sale = list.filter(p => p.discountPercent > 0);
    if (news.length) html += `<h2 class="sec">Hàng mới về</h2>${grid(news)}`;
    if (sale.length) html += `<h2 class="sec">Đang giảm giá</h2>${grid(sale)}`;
    html += `<h2 class="sec" id="all">Tất cả sản phẩm</h2>${grid(list)}`;
  }
  main.innerHTML = html;
  bindAdd(main);
}

async function product() {
  const { product: p, related } = await api('/api/products/' + encodeURIComponent(param('id')));
  document.title = p.name + ' – Noel Shop';
  main.innerHTML = `<div class="two"><div>${thumbWithTags(p).replace('class="thumb"', 'class="thumb big"')}</div>
    <div><span class="cat">${esc(p.category)}</span><h1 style="margin:4px 0 8px">${esc(p.name)}</h1>
    <div><span class="price" style="font-size:1.8rem">${money(p.price)}</span>${p.oldPrice ? `<span class="old">${money(p.oldPrice)}</span>` : ''}</div>
    <p>${esc(p.description || '')}</p>
    <p>${p.stock <= 0 ? '<b style="color:var(--holly)">Hết hàng</b>' : p.stock <= 10 ? `<b class="low">Chỉ còn ${p.stock} sản phẩm</b>` : 'Còn hàng'}</p>
    <div class="row"><div class="qty"><button type="button" id="minus" aria-label="Giảm">−</button><input id="qty" value="1" inputmode="numeric" aria-label="Số lượng"><button type="button" id="plus" aria-label="Tăng">+</button></div>
    <button class="btn" id="add" ${p.stock <= 0 ? 'disabled' : ''}>${p.stock <= 0 ? 'Hết hàng' : 'Thêm vào giỏ'}</button></div></div></div>
    ${related.length ? `<h2 class="sec">Cùng danh mục “${esc(p.category)}”</h2><div class="grid">${related.map(card).join('')}</div>` : ''}`;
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

async function cart() {
  const draw = q => {
    refreshCartCount(q);
    if (!q.lines.length) { main.innerHTML = `<div class="empty"><h2>Giỏ hàng trống</h2><a class="btn" href="/index.html">Tiếp tục mua sắm</a></div>`; return; }
    main.innerHTML = `<h1>Giỏ hàng</h1><div class="two" style="grid-template-columns:1.6fr 1fr"><div class="scroll"><table>
      <tr><th>Sản phẩm</th><th class="num">Đơn giá</th><th>Số lượng</th><th class="num">Thành tiền</th><th></th></tr>
      ${q.lines.map(l => `<tr><td><span class="mini" style="--c:${esc(l.color)}">${l.imageFile ? `<img src="${l.imageFile.includes('-') ? '/uploads/' : '/img/'}${esc(l.imageFile)}" alt="">` : TREE}</span>${esc(l.name)}${l.qty > l.stock ? '<br><span class="low">Chỉ còn ' + Math.max(l.stock, 0) + '</span>' : ''}</td>
      <td class="num">${money(l.price)}</td>
      <td><div class="qty"><button data-q="${l.productId}" data-d="-1" aria-label="Giảm">−</button><input value="${l.qty}" data-i="${l.productId}" aria-label="Số lượng"><button data-q="${l.productId}" data-d="1" aria-label="Tăng">+</button></div></td>
      <td class="num">${money(l.price * l.qty)}</td><td><button class="btn ghost sm" data-rm="${l.productId}">Xóa</button></td></tr>`).join('')}</table></div>
      <div class="panel sum"><form id="cf" class="row" style="margin-bottom:12px"><input name="code" placeholder="Mã giảm giá" value="${esc(q.coupon || '')}" aria-label="Mã giảm giá" style="flex:1;padding:10px;border:1px solid #c9d6d2;border-radius:10px"><button class="btn sm">Áp dụng</button></form>
        <div><span>Tạm tính</span><span>${money(q.subtotal)}</span></div>
        <div><span>Giảm giá${q.coupon ? ` (${esc(q.coupon)} −${q.couponPercent}%)` : ''}</span><span>−${money(q.discount)}</span></div>
        <div><span>Phí giao hàng</span><span>${q.shipFee ? money(q.shipFee) : 'Miễn phí'}</span></div>
        ${q.freeShipRemaining ? `<p class="hint">Mua thêm ${money(q.freeShipRemaining)} để được miễn phí giao hàng.</p>` : ''}
        <div class="total"><span>Tổng cộng</span><span>${money(q.total)}</span></div>
        <a class="btn" style="display:block;text-align:center;margin-top:14px" href="/checkout.html">Tiến hành đặt hàng</a></div></div>`;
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
  main.innerHTML = `<h1>Đặt hàng</h1><div class="two"><form class="panel" id="f" novalidate><div id="err"></div>
    <div class="field"><label for="name">Họ và tên</label><input id="name" name="name" required autocomplete="name"></div>
    <div class="field"><label for="phone">Số điện thoại</label><input id="phone" name="phone" inputmode="tel" required autocomplete="tel"><span class="hint">10 hoặc 11 chữ số, bắt đầu bằng 0.</span></div>
    <div class="field"><label for="address">Địa chỉ giao hàng</label><textarea id="address" name="address" rows="3" required></textarea><span class="hint">Ghi đủ số nhà, đường, phường, quận, tỉnh.</span></div>
    <div class="field"><label for="note">Ghi chú</label><textarea id="note" name="note" rows="2"></textarea></div>
    <p class="hint">Thanh toán khi nhận hàng (COD).</p><button class="btn">Xác nhận đặt hàng</button></form>
    <div class="panel sum"><h3>Đơn hàng của bạn</h3>${q.lines.map(l => `<div><span>${esc(l.name)} × ${l.qty}</span><span>${money(l.price * l.qty)}</span></div>`).join('')}
    <div><span>Giảm giá</span><span>−${money(q.discount)}</span></div><div><span>Phí giao hàng</span><span>${q.shipFee ? money(q.shipFee) : 'Miễn phí'}</span></div>
    <div class="total"><span>Tổng cộng</span><span>${money(q.total)}</span></div></div></div>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const b = Object.fromEntries(new FormData(e.target));
    try { const o = await api('/api/orders', { method: 'POST', body: b }); location.href = '/tracking.html?id=' + o.id + '&placed=1'; }
    catch (er) { $('#err').innerHTML = `<div class="alert err" role="alert">${esc(er.message)}</div>`; }
  };
}

const STEPS = [['PENDING', 'Chờ xác nhận'], ['CONFIRMED', 'Đã xác nhận'], ['SHIPPING', 'Đang giao'], ['DONE', 'Đã giao']];
function orderView(o, placed) {
  const idx = STEPS.findIndex(s => s[0] === o.status);
  return `${placed ? `<div class="alert ok">Cảm ơn bạn! Đơn hàng <b>#${o.id}</b> đã được tạo. Hãy lưu mã đơn và số điện thoại để tra cứu.</div>` : ''}
  <div class="panel"><h2 style="margin-top:0">Đơn #${o.id} <span class="status s-${o.status}">${esc(o.statusLabel)}</span></h2>
  ${o.status === 'CANCELLED' ? '<p>Đơn hàng đã bị hủy.</p>' : `<div class="steps">${STEPS.map((s, i) => `<div class="${i < idx || o.status === 'DONE' ? 'done' : i === idx ? 'now' : ''}">${s[1]}</div>`).join('')}</div>`}
  <p><b>${esc(o.customerName)}</b> · ${esc(o.phone)}<br>${esc(o.address)}${o.note ? '<br><i>' + esc(o.note) + '</i>' : ''}</p>
  <div class="scroll"><table><tr><th>Sản phẩm</th><th class="num">Giá</th><th class="num">SL</th><th class="num">Thành tiền</th></tr>
  ${o.items.map(i => `<tr><td>${esc(i.name)}</td><td class="num">${money(i.price)}</td><td class="num">${i.qty}</td><td class="num">${money(i.price * i.qty)}</td></tr>`).join('')}</table></div>
  <div class="sum" style="max-width:340px;margin-left:auto"><div><span>Tạm tính</span><span>${money(o.subtotal)}</span></div><div><span>Giảm giá${o.couponCode ? ' (' + esc(o.couponCode) + ')' : ''}</span><span>−${money(o.discount)}</span></div>
  <div><span>Phí giao hàng</span><span>${money(o.shipFee)}</span></div><div class="total"><span>Tổng cộng</span><span>${money(o.total)}</span></div></div>
  <h3>Lịch sử</h3><ul class="timeline">${o.history.map(h => `<li><b>${esc(h.statusLabel)}</b> – ${fmtTime(h.at)}</li>`).join('')}</ul>
  ${o.status === 'PENDING' ? '<button class="btn ghost" id="cancel">Hủy đơn hàng</button>' : ''}</div>`;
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
  main.innerHTML = `<h1>Tra cứu đơn hàng</h1><form class="panel row" id="tf" style="margin-bottom:20px">
    <input name="id" placeholder="Mã đơn (VD: 1001)" value="${esc(param('id') || '')}" aria-label="Mã đơn" style="padding:10px;border:1px solid #c9d6d2;border-radius:10px">
    <input name="phone" placeholder="Số điện thoại đặt hàng" aria-label="Số điện thoại" style="padding:10px;border:1px solid #c9d6d2;border-radius:10px"><button class="btn">Tra cứu</button></form><div id="result"></div>`;
  $('#tf').onsubmit = async e => {
    e.preventDefault();
    try { await show(e.target.id.value.trim(), e.target.phone.value); } catch (er) { $('#result').innerHTML = `<div class="alert err">${esc(er.message)}</div>`; }
  };
  if (param('id')) { try { await show(param('id'), '', param('placed')); } catch (e) { /* can nhap so dien thoai */ } }
}
