/* Khu vuc quan tri */
const page = document.body.dataset.page;
const main = $('#main');
const STATUS = { PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao', DONE: 'Đã giao', CANCELLED: 'Đã hủy' };
const st = s => `<span class="status s-${s}">${STATUS[s]}</span>`;

(async () => {
  if (page === 'login') return login();
  try { var me = await api('/api/admin/me'); } catch (e) { location.href = '/admin/login.html'; return; }
  document.body.insertAdjacentHTML('afterbegin', `<div class="adminbar"><div class="container wide"><b>Noel Shop · Quản trị</b>
    <a href="/admin/index.html" class="${page === 'orders' || page === 'order' ? 'on' : ''}">Đơn hàng</a>
    <a href="/admin/products.html" class="${page === 'products' || page === 'form' ? 'on' : ''}">Sản phẩm</a>
    <a href="/index.html" target="_blank">Xem cửa hàng</a><span class="sp"></span><span>${esc(me.fullName)}</span>
    <a href="#" id="logout">Đăng xuất</a></div></div>`);
  $('#logout').onclick = async e => { e.preventDefault(); await api('/api/admin/logout', { method: 'POST' }); location.href = '/admin/login.html'; };
  ({ orders, order, products, form }[page])().catch(e => { main.innerHTML = `<div class="alert err">${esc(e.message)}</div>`; });
})();

function login() {
  main.innerHTML = `<form class="panel" id="f" style="max-width:380px;margin:60px auto"><h1 style="margin-top:0">Đăng nhập quản trị</h1><div id="err"></div>
    <div class="field"><label for="u">Tên đăng nhập</label><input id="u" name="username" autocomplete="username" required></div>
    <div class="field"><label for="p">Mật khẩu</label><input id="p" name="password" type="password" autocomplete="current-password" required></div>
    <button class="btn">Đăng nhập</button></form>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    try { await api('/api/admin/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); location.href = '/admin/index.html'; }
    catch (er) { $('#err').innerHTML = `<div class="alert err" role="alert">${esc(er.message)}</div>`; }
  };
}

async function orders() {
  let status = param('status') || '', q = param('q') || '', lastSeen = 0;
  const load = async () => {
    const [{ orders: list, counts }, stats] = await Promise.all([
      api(`/api/admin/orders?status=${status}&q=${encodeURIComponent(q)}`), api('/api/admin/stats')]);
    if (!lastSeen) lastSeen = stats.LATEST ?? stats.latest;
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    main.innerHTML = `<div id="newbar"></div><div class="stats">
      <div class="stat">Chờ xác nhận<b>${stats.PENDING ?? stats.pending}</b></div><div class="stat">Đơn hôm nay<b>${stats.TODAY ?? stats.today}</b></div>
      <div class="stat">Doanh thu<b>${money(stats.REVENUE ?? stats.revenue)}</b></div><div class="stat">Đang giao<b>${stats.SHIPPING ?? stats.shipping}</b></div></div>
      <div class="tabs"><a href="?" class="${!status ? 'on' : ''}">Tất cả (${total})</a>${Object.keys(STATUS).map(s => `<a href="?status=${s}" class="${status === s ? 'on' : ''}">${STATUS[s]} (${counts[s]})</a>`).join('')}</div>
      <form class="row" style="margin-bottom:14px"><input type="hidden" name="status" value="${esc(status)}"><input name="q" value="${esc(q)}" placeholder="Mã đơn, tên hoặc số điện thoại" aria-label="Tìm đơn" style="padding:10px;border:1px solid #c9d6d2;border-radius:10px;min-width:260px"><button class="btn sm">Tìm</button></form>
      <div class="scroll"><table><tr><th>Mã đơn</th><th>Thời gian</th><th>Khách hàng</th><th class="num">Số món</th><th class="num">Tổng tiền</th><th>Trạng thái</th><th></th></tr>
      ${list.map(o => `<tr class="${o.status === 'PENDING' ? 'pending' : ''}"><td><a href="/admin/order.html?id=${o.id}"><b>#${o.id}</b></a></td><td>${fmtTime(o.createdAt)}</td>
      <td>${esc(o.customerName)}<br><span class="hint">${esc(o.phone)}</span></td><td class="num">${o.itemCount}</td><td class="num">${money(o.total)}</td><td>${st(o.status)}</td>
      <td>${o.nextAction ? `<button class="btn sm" data-adv="${o.id}">${esc(o.nextAction)}</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="empty">Không có đơn hàng.</td></tr>'}</table></div>`;
    $$('[data-adv]').forEach(b => b.onclick = async () => { try { await api(`/api/admin/orders/${b.dataset.adv}/advance`, { method: 'POST' }); load(); } catch (e) { toast(e.message, true); } });
  };
  await load();
  // Thong bao don moi: hoi dinh ky 15 giay
  const base = document.title;
  setInterval(async () => {
    try {
      const s = await api('/api/admin/stats'); const latest = s.LATEST ?? s.latest;
      if (latest > lastSeen) {
        const n = latest - lastSeen;
        $('#newbar').innerHTML = `<div class="newbar" role="alert">Có ${n} đơn hàng mới vừa được đặt. <a href="">Tải lại danh sách</a></div>`;
        document.title = `(${n} đơn mới) ${base}`;
      }
    } catch (e) { /* bo qua */ }
  }, 15000);
}

async function order() {
  const draw = o => {
    main.innerHTML = `<p class="noprint"><a href="/admin/index.html">← Danh sách đơn</a></p><div class="two"><div class="panel">
      <h1 style="margin-top:0">Đơn #${o.id} ${st(o.status)}</h1><p><b>${esc(o.customerName)}</b> · <a href="tel:${esc(o.phone)}">${esc(o.phone)}</a><br>${esc(o.address)}${o.note ? '<br><i>Ghi chú: ' + esc(o.note) + '</i>' : ''}<br><span class="hint">Đặt lúc ${fmtTime(o.createdAt)}</span></p>
      <table><tr><th>Sản phẩm</th><th class="num">Giá</th><th class="num">SL</th><th class="num">Thành tiền</th></tr>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td class="num">${money(i.price)}</td><td class="num">${i.qty}</td><td class="num">${money(i.price * i.qty)}</td></tr>`).join('')}</table>
      <div class="sum" style="max-width:340px;margin-left:auto"><div><span>Tạm tính</span><span>${money(o.subtotal)}</span></div><div><span>Giảm giá${o.couponCode ? ' (' + esc(o.couponCode) + ')' : ''}</span><span>−${money(o.discount)}</span></div><div><span>Phí giao hàng</span><span>${money(o.shipFee)}</span></div><div class="total"><span>Tổng cộng</span><span>${money(o.total)}</span></div></div></div>
      <div class="panel"><h3 style="margin-top:0">Lịch sử trạng thái</h3><ul class="timeline">${o.history.map(h => `<li><b>${esc(h.statusLabel)}</b> – ${fmtTime(h.at)}</li>`).join('')}</ul>
      <div class="row noprint">${o.nextAction ? `<button class="btn" id="adv">${esc(o.nextAction)}</button>` : ''}${o.cancellable ? '<button class="btn ghost" id="cancel">Hủy đơn</button>' : ''}<button class="btn gold" onclick="print()">In phiếu giao hàng</button></div></div></div>`;
    const act = (id, path, msg) => { const b = $(id); if (b) b.onclick = async () => { if (msg && !confirm(msg)) return; try { draw(await api(`/api/admin/orders/${o.id}/${path}`, { method: 'POST' })); } catch (e) { toast(e.message, true); } }; };
    act('#adv', 'advance'); act('#cancel', 'cancel', 'Hủy đơn này? Hàng sẽ được cộng lại vào kho.');
  };
  draw(await api('/api/admin/orders/' + encodeURIComponent(param('id'))));
}

async function products() {
  let tab = param('tab') || '';
  const { products: all } = await api('/api/admin/products');
  const list = all.filter(p => tab === 'on' ? p.visible : tab === 'off' ? !p.visible : true);
  main.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:12px"><h1 style="margin:0">Sản phẩm</h1><a class="btn" href="/admin/product-form.html">+ Thêm sản phẩm</a></div>
    <div class="tabs"><a href="?" class="${!tab ? 'on' : ''}">Tất cả (${all.length})</a><a href="?tab=on" class="${tab === 'on' ? 'on' : ''}">Đang bán (${all.filter(p => p.visible).length})</a><a href="?tab=off" class="${tab === 'off' ? 'on' : ''}">Đang ẩn (${all.filter(p => !p.visible).length})</a></div>
    <div class="scroll"><table><tr><th>Sản phẩm</th><th>Danh mục</th><th class="num">Giá</th><th class="num">Đã bán</th><th>Tồn kho</th><th></th></tr>
    ${list.map(p => `<tr><td><span class="mini" style="--c:${esc(p.color)}">${p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="">` : TREE}</span>${esc(p.name)} ${p.visible ? '' : '<span class="status s-CANCELLED">Ẩn</span>'}</td><td>${esc(p.category)}</td>
    <td class="num">${money(p.price)}</td><td class="num">${p.sold}</td>
    <td><input type="number" min="0" value="${p.stock}" data-stock="${p.id}" style="width:80px;padding:6px;border:1px solid #c9d6d2;border-radius:8px" aria-label="Tồn kho ${esc(p.name)}"></td>
    <td class="row"><a class="btn ghost sm" href="/admin/product-form.html?id=${p.id}">Sửa</a><button class="btn sm" data-tg="${p.id}">${p.visible ? 'Ẩn' : 'Hiện lại'}</button></td></tr>`).join('')}</table></div>`;
  $$('[data-stock]').forEach(i => i.onchange = async () => { try { await api(`/api/admin/products/${i.dataset.stock}/stock`, { method: 'PUT', body: { stock: i.value } }); toast('Đã cập nhật tồn kho'); } catch (e) { toast(e.message, true); } });
  $$('[data-tg]').forEach(b => b.onclick = async () => { try { await api(`/api/admin/products/${b.dataset.tg}/toggle`, { method: 'POST' }); products(); } catch (e) { toast(e.message, true); } });
}

async function form() {
  const id = param('id');
  const [{ categories }, p] = await Promise.all([api('/api/admin/products'), id ? api('/api/admin/products/' + id) : null]);
  const v = k => p ? esc(p[k] ?? '') : '';
  main.innerHTML = `<p><a href="/admin/products.html">← Sản phẩm</a></p><form class="panel" id="f" style="max-width:720px"><h1 style="margin-top:0">${p ? 'Sửa' : 'Thêm'} sản phẩm</h1><div id="err"></div>
    <div class="field"><label for="name">Tên (tối đa 120 ký tự)</label><input id="name" name="name" maxlength="120" required value="${v('name')}"></div>
    <div class="field"><label for="category">Danh mục</label><input id="category" name="category" list="cl" required value="${v('category')}"><datalist id="cl">${categories.map(c => `<option value="${esc(c)}">`).join('')}</datalist><span class="hint">Chọn có sẵn hoặc gõ tên mới để tạo danh mục.</span></div>
    <div class="row"><div class="field" style="flex:1"><label for="price">Giá bán</label><input id="price" name="price" required value="${p ? p.price : ''}"></div>
    <div class="field" style="flex:1"><label for="oldPrice">Giá gốc (nếu giảm giá)</label><input id="oldPrice" name="oldPrice" value="${p && p.oldPrice ? p.oldPrice : ''}"></div>
    <div class="field" style="flex:1"><label for="stock">Tồn kho</label><input id="stock" name="stock" type="number" min="0" required value="${p ? p.stock : 0}"></div></div>
    <div class="field"><label for="description">Mô tả</label><textarea id="description" name="description" rows="3">${v('description')}</textarea></div>
    <div class="field"><label for="image">Ảnh (JPG, PNG, WebP – tối đa 5 MB${p ? '; bỏ trống để giữ ảnh cũ' : ''})</label><input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" ${p ? '' : 'required'}>
      <div id="pv" style="margin-top:8px">${p && p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="Ảnh hiện tại" style="max-width:160px;border-radius:10px">` : ''}</div></div>
    <label><input type="checkbox" name="visible" ${!p || p.visible ? 'checked' : ''}> Hiển thị trên cửa hàng</label><br><br>
    <button class="btn">${p ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</button></form>`;
  $('#image').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast('Ảnh lớn hơn 5 MB', true); e.target.value = ''; return; }
    $('#pv').innerHTML = `<img src="${URL.createObjectURL(f)}" alt="Xem trước" style="max-width:160px;border-radius:10px">`;
  };
  $('#f').onsubmit = async e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    fd.set('visible', e.target.visible.checked ? 'true' : 'false');
    if (!fd.get('image') || !fd.get('image').size) fd.delete('image');
    try { await api(id ? '/api/admin/products/' + id : '/api/admin/products', { method: id ? 'PUT' : 'POST', form: fd }); location.href = '/admin/products.html'; }
    catch (er) { $('#err').innerHTML = `<div class="alert err" role="alert">${esc(er.message)}</div>`; window.scrollTo(0, 0); }
  };
}
