/* Khu vuc quan tri theo thiet ke trong bao cao */
const page = document.body.dataset.page;
const main = $('#main');
const STATUS = { PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', SHIPPING: 'Đang giao', DONE: 'Đã giao', CANCELLED: 'Đã hủy' };
const pill = s => `<span class="st-pill s-${s}">${STATUS[s]}</span>`;
const v = o => (o.PENDING !== undefined ? o : Object.fromEntries(Object.entries(o).map(([k, x]) => [k.toUpperCase(), x])));
const thumbOf = p => thumb({ imageUrl: p.imageUrl, color: p.color, name: p.name });

(async () => {
  if (page === 'login') return login();
  let me;
  try { me = await api('/api/admin/me'); } catch (e) { location.href = '/admin/login.html'; return; }
  const stats = v(await api('/api/admin/stats').catch(() => ({})));
  document.body.insertAdjacentHTML('afterbegin', `<header class="adminbar"><div class="container"><a class="logo" href="/admin/index.html"><span class="mark">${I.tree}</span>Noel Shop</a><span class="sub">Quản trị</span>
    <nav aria-label="Quản trị"><a href="/admin/index.html" class="${page === 'orders' || page === 'order' ? 'on' : ''}">Đơn hàng ${stats.PENDING ? `<span class="badge" id="navBadge">${stats.PENDING}</span>` : '<span class="badge" id="navBadge" hidden></span>'}</a>
    <a href="/admin/products.html" class="${page === 'products' || page === 'form' ? 'on' : ''}">Sản phẩm và tồn kho</a><a href="/index.html" target="_blank" rel="noopener">Xem cửa hàng</a></nav>
    <a class="out" href="#" id="logout" title="${esc(me.fullName)}">Đăng xuất</a></div></header>`);
  $('#logout').onclick = async e => { e.preventDefault(); await api('/api/admin/logout', { method: 'POST' }); location.href = '/admin/login.html'; };
  ({ orders, order, products, form }[page])(stats).catch(e => { main.innerHTML = `<div class="alert err">${esc(e.message)}</div>`; });
})();

function login() {
  main.innerHTML = `<form class="card-box login" id="f"><h1 style="font-size:2rem">Đăng nhập quản trị</h1><div id="err"></div>
    <div class="field"><label class="lbl" for="u">Tên đăng nhập</label><input id="u" name="username" autocomplete="username" required></div>
    <div class="field"><label class="lbl" for="p">Mật khẩu</label><input id="p" name="password" type="password" autocomplete="current-password" required></div>
    <button class="btn block lg">Đăng nhập</button><p class="hint" style="text-align:center"><a href="/index.html">← Về cửa hàng</a></p></form>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    try { await api('/api/admin/login', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); location.href = '/admin/index.html'; }
    catch (er) { $('#err').innerHTML = `<div class="alert err" role="alert">${esc(er.message)}</div>`; }
  };
}

async function orders(stats0) {
  const status = param('status') || '', q = param('q') || '';
  let lastSeen = null;
  const { orders: list, counts } = await api(`/api/admin/orders?status=${status}&q=${encodeURIComponent(q)}`);
  const s = stats0; lastSeen = s.LATEST;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const tabs = [['', 'Tất cả', total], ...Object.keys(STATUS).map(k => [k, STATUS[k], counts[k]])];
  main.innerHTML = `<div class="container"><div id="newbar"></div><div class="ahead"><h1>Đơn hàng</h1>
    <form class="asearch" action=""><input type="hidden" name="status" value="${esc(status)}"><input name="q" value="${esc(q)}" placeholder="Tìm mã đơn, tên hoặc số điện thoại" aria-label="Tìm đơn hàng"><button class="btn line sm">Tìm</button></form></div>
    <div class="stats"><div class="stat red"><span>Chờ xác nhận</span><b>${s.PENDING}</b></div><div class="stat"><span>Đơn đặt hôm nay</span><b>${s.TODAY}</b></div>
    <div class="stat"><span>Đang giao</span><b>${s.SHIPPING}</b></div><div class="stat"><span>Doanh thu (không tính đơn hủy)</span><b class="u">${money(s.REVENUE)}</b></div></div>
    <div class="tabs" role="tablist">${tabs.map(([k, l, c]) => `<a href="?status=${k}" class="${status === k ? 'on' : ''}">${l}<span class="c">${c}</span></a>`).join('')}</div>
    <div class="tbl"><table><thead><tr><th>Mã đơn</th><th>Thời gian đặt</th><th>Khách hàng</th><th>Sản phẩm</th><th class="r">Tổng tiền</th><th>Trạng thái</th><th></th></tr></thead><tbody>
    ${list.map(o => { const f = o.items[0]; const more = o.items.length - 1;
      return `<tr class="${o.status === 'PENDING' ? 'pend' : ''}"><td><a class="id" href="/admin/order.html?id=${o.id}">#${o.id}</a></td><td>${fmtTime(o.createdAt)}</td>
      <td><b>${esc(o.customerName)}</b><small>${esc(o.phone)}</small></td>
      <td>${f ? `${esc(f.name)} × ${f.qty}${more > 0 ? `<small>và ${more} sản phẩm khác</small>` : ''}` : ''}</td><td class="r">${money(o.total)}</td><td>${pill(o.status)}</td>
      <td class="r">${o.nextAction ? `<button class="btn sm" data-adv="${o.id}">${esc(o.nextAction)}</button>` : `<a href="/admin/order.html?id=${o.id}" style="text-decoration:underline;color:var(--muted)">Xem</a>`}</td></tr>`; }).join('')
      || '<tr><td colspan="7" class="empty">Không có đơn hàng.</td></tr>'}</tbody></table></div></div>`;
  $$('[data-adv]').forEach(b => b.onclick = async () => { try { await api(`/api/admin/orders/${b.dataset.adv}/advance`, { method: 'POST' }); location.reload(); } catch (e) { toast(e.message, true); } });
  // Thong bao don moi: hoi dinh ky moi 15 giay
  const base = document.title;
  setInterval(async () => {
    try {
      const n = v(await api('/api/admin/stats')); const nb = $('#navBadge'); if (nb) { nb.textContent = n.PENDING; nb.hidden = !n.PENDING; }
      if (n.LATEST > lastSeen) {
        const k = n.LATEST - lastSeen;
        $('#newbar').innerHTML = `<div class="newbar" role="alert">Có ${k} đơn hàng mới vừa được đặt. <a href="" style="text-decoration:underline">Tải lại danh sách</a></div>`;
        document.title = `(${k} đơn mới) ${base}`;
      }
    } catch (e) { /* bo qua */ }
  }, 15000);
}

async function order() {
  const draw = o => {
    const count = o.items.reduce((s, i) => s + i.qty, 0);
    main.innerHTML = `<div class="container"><div class="crumbs"><a href="/admin/index.html">Đơn hàng</a><span>/</span>#${o.id}</div>
      <div class="ahead" style="margin-bottom:22px"><div><h1 style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">Đơn hàng #${o.id} ${pill(o.status)}</h1><p class="lead" style="margin:4px 0 0">Đặt lúc ${fmtTime(o.createdAt)}</p></div>
        <button class="btn line sm noprint" onclick="print()">In phiếu giao hàng</button></div>
      <div class="detail"><div>
        <div class="panel"><h3>Khách hàng</h3><dl class="kv" style="grid-template-columns:100px 1fr"><dt>Người nhận</dt><dd>${esc(o.customerName)}</dd><dt>Điện thoại</dt><dd><a href="tel:${esc(o.phone)}" style="text-decoration:underline">${esc(o.phone)}</a></dd>
          <dt>Địa chỉ</dt><dd>${esc(o.address)}</dd>${o.note ? `<dt>Ghi chú</dt><dd>${esc(o.note)}</dd>` : ''}<dt>Thanh toán</dt><dd>Thu tiền khi giao hàng: <b>${money(o.total)}</b></dd></dl></div>
        <div class="panel"><h3>Sản phẩm</h3><div class="tbl"><table style="min-width:0"><thead><tr><th>Sản phẩm</th><th class="r">Đơn giá</th><th class="r">Số lượng</th><th class="r">Thành tiền</th></tr></thead><tbody>
          ${o.items.map(i => `<tr><td>${thumbOf(i)}<span style="vertical-align:middle">${esc(i.name)}</span></td><td class="r">${money(i.price)}</td><td class="r">${i.qty}</td><td class="r">${money(i.price * i.qty)}</td></tr>`).join('')}</tbody></table></div>
          <div class="sum" style="max-width:380px;margin-left:auto"><div class="r"><span>Tạm tính</span><b>${money(o.subtotal)}</b></div>${o.couponCode ? `<div class="r disc"><span>Mã ${esc(o.couponCode)}</span><b>−${money(o.discount)}</b></div>` : ''}
          <div class="r"><span>Phí giao hàng</span><b>${o.shipFee ? money(o.shipFee) : 'Miễn phí'}</b></div><div class="tot"><span>Tổng cộng</span><b>${money(o.total)}</b></div></div></div></div>
      <aside><div class="panel noprint"><h3>Xử lý đơn</h3>${o.nextAction ? `<button class="btn block lg" id="adv">${esc(o.nextAction)}</button>` : '<p class="hint" style="margin:0">Đơn đã kết thúc.</p>'}
        ${o.cancellable ? '<button class="btn line red block lg" id="cancel" style="margin-top:10px">Hủy đơn</button>' : ''}</div>
        <div class="panel"><h3>Lịch sử</h3><ul class="tline">${o.history.map((h, i) => `<li class="${i === o.history.length - 1 && o.history.length > 1 ? 'last' : ''}"><b>${esc(h.statusLabel)}</b><small>${fmtTime(h.at)}</small></li>`).join('')}</ul></div></aside></div></div>`;
    const act = (id, path, msg) => { const b = $(id); if (b) b.onclick = async () => { if (msg && !confirm(msg)) return; try { draw(await api(`/api/admin/orders/${o.id}/${path}`, { method: 'POST' })); } catch (e) { toast(e.message, true); } }; };
    act('#adv', 'advance'); act('#cancel', 'cancel', 'Hủy đơn này? Hàng sẽ được cộng lại vào kho.');
  };
  draw(await api('/api/admin/orders/' + encodeURIComponent(param('id'))));
}

async function products() {
  const tab = param('tab') || '';
  const { products: all } = await api('/api/admin/products');
  const on = all.filter(p => p.visible).length, list = all.filter(p => tab === 'on' ? p.visible : tab === 'off' ? !p.visible : true);
  main.innerHTML = `<div class="container"><div class="ahead"><div><h1>Sản phẩm và tồn kho</h1><p class="lead" style="margin:6px 0 0;max-width:760px">Khi đặt hàng, tồn kho tự trừ; khi hủy đơn, hàng được cộng lại. Sản phẩm bị ẩn không hiện với khách nhưng vẫn giữ trong các đơn cũ.</p></div>
    <a class="btn" href="/admin/product-form.html">Thêm sản phẩm</a></div>
    <div class="tabs"><a href="?" class="${!tab ? 'on' : ''}">Tất cả<span class="c">${all.length}</span></a><a href="?tab=on" class="${tab === 'on' ? 'on' : ''}">Đang bán<span class="c">${on}</span></a><a href="?tab=off" class="${tab === 'off' ? 'on' : ''}">Đã ẩn<span class="c">${all.length - on}</span></a></div>
    <div class="tbl"><table><thead><tr><th>Sản phẩm</th><th>Danh mục</th><th class="r">Giá bán</th><th class="r">Đã bán</th><th>Trạng thái</th><th class="r">Tồn kho</th><th></th></tr></thead><tbody>
    ${list.map(p => `<tr><td>${thumbOf(p)}<a class="pn" href="/admin/product-form.html?id=${p.id}">${esc(p.name)}</a></td><td>${esc(p.category)}</td>
      <td class="r">${money(p.price)}${p.oldPrice ? `<small style="text-decoration:line-through">${money(p.oldPrice)}</small>` : ''}</td><td class="r">${p.sold}</td>
      <td>${p.visible ? '<span class="st-pill s-ON">Đang bán</span>' : '<span class="st-pill s-OFF">Đã ẩn</span>'}</td>
      <td><div class="stk"><input type="number" min="0" value="${p.stock}" data-stock="${p.id}" aria-label="Tồn kho ${esc(p.name)}"><button class="btn line sm" data-save="${p.id}">Lưu</button></div></td>
      <td><div class="acts"><a class="btn line sm" href="/admin/product-form.html?id=${p.id}">Sửa</a><button class="hide" data-tg="${p.id}">${p.visible ? 'Ẩn' : 'Hiện'}</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
  $$('[data-save]').forEach(b => b.onclick = async () => { const i = $(`[data-stock="${b.dataset.save}"]`); try { await api(`/api/admin/products/${b.dataset.save}/stock`, { method: 'PUT', body: { stock: i.value } }); toast('Đã cập nhật tồn kho'); } catch (e) { toast(e.message, true); } });
  $$('[data-tg]').forEach(b => b.onclick = async () => { try { await api(`/api/admin/products/${b.dataset.tg}/toggle`, { method: 'POST' }); products(); } catch (e) { toast(e.message, true); } });
}

async function form() {
  const id = param('id');
  const [{ categories }, p] = await Promise.all([api('/api/admin/products'), id ? api('/api/admin/products/' + id) : null]);
  const val = k => p ? esc(p[k] ?? '') : '';
  main.innerHTML = `<div class="container"><div class="crumbs"><a href="/admin/products.html">Sản phẩm</a><span>/</span>${p ? 'Chỉnh sửa' : 'Thêm mới'}</div><h1 style="margin-bottom:24px">${p ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h1>
    <form id="f"><div class="fgrid"><div class="panel"><div id="err"></div>
      <div class="field"><label class="lbl" for="name">Tên sản phẩm</label><input id="name" name="name" maxlength="120" required placeholder="Ví dụ: Cây thông Noel 1m5 kèm đèn" value="${val('name')}"></div>
      <div class="field"><label class="lbl" for="category">Danh mục</label><input id="category" name="category" list="cl" required placeholder="Chọn hoặc gõ danh mục mới" value="${val('category')}"><datalist id="cl">${categories.map(c => `<option value="${esc(c)}">`).join('')}</datalist><div class="hint">Gõ tên mới để tạo danh mục mới; danh mục sẽ hiện trên menu cửa hàng.</div></div>
      <div class="row3"><div class="field"><label class="lbl" for="price">Giá bán (₫)</label><input id="price" name="price" required placeholder="Ví dụ: 250000" value="${p ? p.price : ''}"></div>
        <div class="field"><label class="lbl" for="oldPrice">Giá gốc (₫) <span class="opt">(không bắt buộc)</span></label><input id="oldPrice" name="oldPrice" value="${p && p.oldPrice ? p.oldPrice : ''}"><div class="hint">Nhập nếu đang giảm giá: giá gốc phải cao hơn giá bán.</div></div>
        <div class="field"><label class="lbl" for="stock">Tồn kho</label><input id="stock" name="stock" type="number" min="0" required value="${p ? p.stock : ''}"></div></div>
      <div class="field"><label class="lbl" for="description">Mô tả</label><textarea id="description" name="description" rows="6">${val('description')}</textarea><div class="hint">Chất liệu, kích thước, cách dùng: khách sẽ đọc phần này trước khi mua.</div></div>
      <label class="chk"><input type="checkbox" name="visible" ${!p || p.visible ? 'checked' : ''}><span><b style="color:var(--ink)">Hiển thị trên cửa hàng</b>Bỏ chọn để lưu nháp hoặc tạm ngừng bán.</span></label></div>
      <div><div class="panel"><h3>Ảnh sản phẩm</h3><div class="imgph" id="pv">${p && p.imageUrl ? `<img src="${esc(p.imageUrl)}" alt="Ảnh hiện tại">` : `<div>${I.image}Chưa có ảnh</div>`}</div>
        <button type="button" class="btn line block" id="pick" style="margin-top:14px">Chọn ảnh</button><input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp" hidden>
        <div class="hint">Ảnh JPG, PNG hoặc WebP, tối đa 5 MB. Nên dùng ảnh dọc tỉ lệ 4:5.</div></div></div></div>
      <div class="formfoot"><a class="btn line" href="/admin/products.html">Hủy</a><button class="btn">${p ? 'Lưu thay đổi' : 'Thêm sản phẩm'}</button></div></form></div>`;
  $('#pick').onclick = () => $('#image').click();
  $('#image').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    if (f.size > 5 * 1024 * 1024) { toast('Ảnh lớn hơn 5 MB', true); e.target.value = ''; return; }
    $('#pv').innerHTML = `<img src="${URL.createObjectURL(f)}" alt="Xem trước">`;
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
