(function () {
  var S = window.STORE, R = document.documentElement.style;
  Object.keys(S.theme).forEach(function (k) { R.setProperty('--' + k, S.theme[k]); });
  document.title = S.name + ' (demo store) by Ahmad Samir';
  var KEY = 'store-' + S.slug, st = { cart: [], orders: 0, code: '', cat: 'All', q: '', sort: 'pop' };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv) { st.cart = sv.cart || []; st.orders = sv.orders || 0; } } catch (e) {}
  function save() { localStorage.setItem(KEY, JSON.stringify({ cart: st.cart, orders: st.orders })); }
  var $ = function (i) { return document.getElementById(i); };
  var money = function (n) { return Number(n).toLocaleString('en', { maximumFractionDigits: 0 }) + ' EGP'; };
  function h(tag, props) { var e = document.createElement(tag); props = props || {}; Object.keys(props).forEach(function (k) { if (k === 'class') e.className = props[k]; else if (k === 'text') e.textContent = props[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), props[k]); else if (props[k] != null && props[k] !== false) e.setAttribute(k, props[k]); }); var a = arguments; (function add(l) { l.forEach(function (c) { if (c == null || c === false) return; if (Array.isArray(c)) return add(c); e.append(c.nodeType ? c : document.createTextNode(c)); }); })([].slice.call(a, 2)); return e; }
  function icon(c) { return h('i', { class: 'fa-solid ' + c }); }
  function bg(p) { return 'background:linear-gradient(135deg,hsl(' + p.hue + ',75%,55%),hsl(' + (p.hue + 40) + ',70%,40%))'; }
  function prod(id) { return S.products.find(function (p) { return p.id === id; }); }
  function stars(r, n) { var s = ''; for (var i = 1; i <= 5; i++) s += i <= Math.round(r) ? '\u2605' : '\u2606'; return h('div', { class: 'stars' }, s, h('span', { text: r.toFixed(1) + ' (' + n + ')' })); }

  // page shell
  document.body.append(
    h('div', { class: 'demo' }, h('b', { text: 'DEMO STORE' }), ' by Ahmad Samir. Fictional products, nothing is sold and no payment is taken.'),
    h('header', null, h('div', { class: 'logo' }, icon(S.icon), S.name), h('div', { class: 'search' }, icon('fa-magnifying-glass'), h('input', { id: 'q', placeholder: 'Search products...', 'aria-label': 'Search' })), h('button', { class: 'cartbtn', id: 'cartbtn' }, icon('fa-bag-shopping'), 'Cart', h('span', { id: 'cnt', text: '0' }))),
    h('section', { class: 'hero' }, h('div', null, h('h1', null, S.hero[0] + ' ', h('em', { text: S.hero[1] })), h('p', { text: S.tagline }), h('button', { class: 'cta', onclick: function () { $('shop').scrollIntoView({ behavior: 'smooth' }); } }, 'Shop now'), h('div', { class: 'perks' }, h('span', null, icon('fa-truck-fast'), 'Free delivery over ' + money(S.shipping.freeOver)), h('span', null, icon('fa-tag'), 'Code ' + S.promo.code + ' = ' + S.promo.pct + '% off'), h('span', null, icon('fa-rotate-left'), '14-day returns'))), h('div', { class: 'art' }, h('div', { class: 'blob big' }, icon(S.icon)), h('div', { class: 'blob', style: 'width:60px;height:60px;background:var(--pri);right:4%;top:6%;opacity:.5;animation-delay:-2s' }), h('div', { class: 'blob', style: 'width:36px;height:36px;background:var(--pri2);left:2%;bottom:10%;opacity:.5;animation-delay:-4s' }))),
    h('div', { class: 'bar', id: 'shop' }, h('div', { id: 'chips', style: 'display:contents' }), h('select', { id: 'sort', 'aria-label': 'Sort' }, [['pop', 'Most popular'], ['lo', 'Price: low to high'], ['hi', 'Price: high to low'], ['rate', 'Best rated']].map(function (o) { return h('option', { value: o[0], text: o[1] }); }))),
    h('div', { class: 'grid', id: 'grid' }),
    h('footer', null, h('b', { text: S.name }), ' is a demo project by Ahmad Samir. All products, prices and reviews are made up.'),
    h('div', { class: 'shade', id: 'shade' }), h('aside', { class: 'drawer', id: 'drawer' }, h('h2', null, 'Your cart', h('button', { class: 'x', id: 'close', 'aria-label': 'Close' }, '\u2715')), h('div', { class: 'lines', id: 'lines' }), h('div', { class: 'sum', id: 'sum' })),
    h('div', { class: 'modal', id: 'modal', hidden: '' }));

  function chips() { var c = $('chips'); c.innerHTML = ''; ['All'].concat(S.categories).forEach(function (n) { c.append(h('button', { class: 'chip' + (st.cat === n ? ' on' : ''), text: n, onclick: function () { st.cat = n; chips(); grid(); } })); }); }
  function grid() {
    var g = $('grid'); g.innerHTML = '';
    var l = S.products.filter(function (p) { return (st.cat === 'All' || p.cat === st.cat) && (p.name + p.cat + p.desc).toLowerCase().indexOf(st.q.toLowerCase()) > -1; });
    var by = { pop: function (a, b) { return b.reviews - a.reviews; }, lo: function (a, b) { return a.price - b.price; }, hi: function (a, b) { return b.price - a.price; }, rate: function (a, b) { return b.rating - a.rating; } }[st.sort];
    l.sort(by);
    if (!l.length) g.append(h('div', { class: 'empty', text: 'No products match your search.' }));
    l.forEach(function (p, i) {
      g.append(h('div', { class: 'p', style: 'animation-delay:' + i * 40 + 'ms' },
        h('div', { class: 'pic', style: bg(p), onclick: function () { quick(p); } }, p.badge ? h('span', { class: 'tag', text: p.badge }) : null, icon(p.icon)),
        h('div', { class: 'info' }, h('h3', { text: p.name }), stars(p.rating, p.reviews), h('div', { class: 'row' }, h('div', { class: 'price' }, money(p.price), p.old ? h('s', { text: money(p.old) }) : null), h('button', { class: 'add', 'aria-label': 'Add ' + p.name, onclick: function () { addToCart(p.id); } }, '+')))));
    });
  }
  function addToCart(id) { CART.add(st.cart, id, 1); save(); upd(); var b = $('cartbtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
  function upd() { $('cnt').textContent = CART.count(st.cart); renderCart(); }
  function openCart(o) { $('drawer').classList.toggle('on', o); $('shade').classList.toggle('on', o); }
  function totals() { try { return { t: CART.totals(st.cart, S.products, S.promo, st.code, S.shipping) }; } catch (e) { st.code = ''; return { t: CART.totals(st.cart, S.products, S.promo, '', S.shipping), err: e.message }; } }
  var promoMsg = { text: '', cls: '' };
  function renderCart() {
    var L = $('lines'), M = $('sum'); L.innerHTML = ''; M.innerHTML = '';
    if (!st.cart.length) { L.append(h('p', { class: 'empty', text: 'Your cart is empty. Add something you like.' })); }
    st.cart.forEach(function (l) {
      var p = prod(l.id);
      L.append(h('div', { class: 'line' }, h('div', { class: 'thumb', style: bg(p) }, icon(p.icon)), h('div', { class: 'n' }, p.name, h('small', { text: money(p.price) })),
        h('div', { class: 'qty' }, h('button', { 'aria-label': 'Less', onclick: function () { CART.setQty(st.cart, l.id, l.q - 1); save(); upd(); } }, '\u2212'), h('b', { text: l.q }), h('button', { 'aria-label': 'More', onclick: function () { CART.setQty(st.cart, l.id, l.q + 1); save(); upd(); } }, '+'))));
    });
    var r = totals(), t = r.t; if (r.err) promoMsg = { text: r.err, cls: 'err' };
    var pi = h('input', { placeholder: 'Promo code', value: st.code, 'aria-label': 'Promo code' });
    M.append(h('div', { class: 'promo' }, pi, h('button', { onclick: function () { try { CART.discount(1, S.promo, pi.value); st.code = pi.value.trim().toUpperCase(); promoMsg = pi.value.trim() ? { text: 'Code applied', cls: 'ok' } : { text: '', cls: '' }; } catch (e) { st.code = ''; promoMsg = { text: e.message, cls: 'err' }; } renderCart(); } }, 'Apply')),
      h('div', { class: 'msg ' + promoMsg.cls, text: promoMsg.text }),
      h('div', null, h('span', { text: 'Subtotal' }), h('span', { text: money(t.subtotal) })), t.discount ? h('div', null, h('span', { text: 'Discount' }), h('span', { text: '-' + money(t.discount) })) : '',
      h('div', null, h('span', { text: 'Delivery' }), h('span', { text: t.shipping ? money(t.shipping) : 'Free' })), h('div', { class: 't' }, h('span', { text: 'Total' }), h('span', { text: money(t.total) })),
      h('button', { class: 'cta', disabled: st.cart.length ? null : '', onclick: checkout }, 'Checkout (demo)'));
    if (!st.cart.length) M.querySelector('.cta').disabled = true;
  }
  function modal(node) { var m = $('modal'); m.innerHTML = ''; m.hidden = false; m.append(h('div', { class: 'box' }, node)); m.onclick = function (e) { if (e.target === m) m.hidden = true; }; }
  function quick(p) {
    modal(h('div', null, h('div', { class: 'detail' }, h('div', { class: 'pic', style: bg(p) }, icon(p.icon)), h('div', null, h('h2', { text: p.name }), stars(p.rating, p.reviews), h('p', { text: p.desc }), h('div', { class: 'price', style: 'margin:10px 0' }, money(p.price), p.old ? h('s', { text: money(p.old) }) : null), h('button', { class: 'cta', onclick: function () { addToCart(p.id); $('modal').hidden = true; openCart(true); } }, 'Add to cart')))));
  }
  function checkout() {
    openCart(false);
    var f = {}, fields = [['name', 'Full name', 'text'], ['phone', 'Mobile number', 'tel'], ['city', 'City', 'text'], ['address', 'Address', 'text']], els = {}, errs = {};
    var form = h('div');
    fields.forEach(function (x) { var i = h('input', { type: x[2], id: 'f-' + x[0], placeholder: x[1] }); var s = h('small'); els[x[0]] = { i: i, s: s }; form.append(h('div', { class: 'f' }, h('label', { text: x[1] }), i, s)); });
    var pay = h('div', { class: 'pay' }, h('label', null, h('input', { type: 'radio', name: 'pay', value: 'cod', checked: '' }), 'Pay on delivery (demo)'), h('label', null, h('input', { type: 'radio', name: 'pay', value: 'card' }), 'Card (demo: nothing is charged, no card details asked)'));
    var t = totals().t;
    modal(h('div', null, h('h2', { text: 'Checkout' }), h('div', { class: 'note', text: 'This is a demo. No real order and no real payment. Use any made-up details.' }), form, pay, h('div', { class: 'sum', style: 'border-radius:12px;margin-bottom:12px' }, h('div', { class: 't' }, h('span', { text: 'Total to pay' }), h('span', { text: money(t.total) }))),
      h('button', { class: 'cta', style: 'width:100%', onclick: function () {
        var data = { pay: (document.querySelector('input[name=pay]:checked') || {}).value }; fields.forEach(function (x) { data[x[0]] = els[x[0]].i.value; });
        try { var o = CART.placeOrder(st.cart, S.products, data, S.promo, st.code, S.shipping, st.orders + 1); st.orders++; st.cart = []; st.code = ''; promoMsg = { text: '', cls: '' }; save(); upd(); success(o); }
        catch (e) { var er = e.fields || {}; fields.forEach(function (x) { els[x[0]].s.textContent = er[x[0]] || ''; els[x[0]].i.classList.toggle('bad', !!er[x[0]]); }); if (!e.fields) { els.name.s.textContent = e.message; } }
      } }, 'Place demo order')));
  }
  function success(o) {
    modal(h('div', { class: 'ok' }, h('div', { class: 'tick' }, icon('fa-check')), h('h2', { text: 'Thank you!' }), h('p', { text: 'Demo order ' + o.no + ' placed. Total ' + money(o.totals.total) + ', ' + (o.pay === 'cod' ? 'pay on delivery' : 'card demo') + '. Nothing was charged and nothing will be shipped.' }), h('button', { class: 'cta', onclick: function () { $('modal').hidden = true; } }, 'Keep browsing')));
    for (var i = 0; i < 40; i++) { var c = h('div', { class: 'conf', style: 'left:' + Math.random() * 100 + 'vw;background:hsl(' + Math.random() * 360 + ',80%,60%);animation-delay:' + Math.random() * .6 + 's' }); document.body.append(c); setTimeout(function (e) { e.remove(); }.bind(null, c), 3000); }
  }
  $('q').oninput = function (e) { st.q = e.target.value; grid(); };
  $('sort').onchange = function (e) { st.sort = e.target.value; grid(); };
  $('cartbtn').onclick = function () { openCart(true); }; $('close').onclick = $('shade').onclick = function () { openCart(false); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { openCart(false); $('modal').hidden = true; } });
  chips(); grid(); upd();
})();
