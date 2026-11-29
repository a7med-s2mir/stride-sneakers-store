// Pure cart and checkout rules, no DOM. Demo store by Ahmad Samir.
(function (root) {
  function r2(n) { return Math.round(n * 100) / 100; }
  function add(cart, id, q) { q = q || 1; var l = cart.find(function (x) { return x.id === id; }); if (l) l.q = Math.min(l.q + q, 10); else cart.push({ id: id, q: Math.min(q, 10) }); return cart; }
  function setQty(cart, id, q) { q = Math.floor(q); if (!(q >= 0)) throw new Error('Quantity must be a number'); var i = cart.findIndex(function (x) { return x.id === id; }); if (i < 0) return cart; if (q === 0) cart.splice(i, 1); else cart[i].q = Math.min(q, 10); return cart; }
  function count(cart) { return cart.reduce(function (s, l) { return s + l.q; }, 0); }
  function subtotal(cart, products) { return r2(cart.reduce(function (s, l) { var p = products.find(function (x) { return x.id === l.id; }); return s + (p ? p.price * l.q : 0); }, 0)); }
  function discount(sub, promo, code) { if (!code) return 0; if (!promo || String(code).trim().toUpperCase() !== promo.code) throw new Error('That promo code is not valid'); return r2(sub * promo.pct / 100); }
  function shipping(sub, rules) { return sub === 0 || sub >= rules.freeOver ? 0 : rules.fee; }
  function totals(cart, products, promo, code, rules) {
    var sub = subtotal(cart, products), d = discount(sub, promo, code), ship = shipping(sub - d, rules);
    return { subtotal: sub, discount: d, shipping: ship, total: r2(sub - d + ship) };
  }
  function validate(f) {
    var e = {};
    if (!f.name || f.name.trim().length < 2) e.name = 'Enter your name';
    if (!/^01[0-9]{9}$/.test((f.phone || '').replace(/\s/g, ''))) e.phone = 'Enter an Egyptian mobile number like 01012345678';
    if (!f.city || !f.city.trim()) e.city = 'Enter your city';
    if (!f.address || f.address.trim().length < 6) e.address = 'Enter your address';
    if (['cod', 'card'].indexOf(f.pay) < 0) e.pay = 'Choose a payment method';
    return e;
  }
  function placeOrder(cart, products, form, promo, code, rules, n) {
    if (!cart.length) throw new Error('Your cart is empty');
    var err = validate(form); if (Object.keys(err).length) { var x = new Error('Please fix the highlighted fields'); x.fields = err; throw x; }
    var t = totals(cart, products, promo, code, rules);
    return { no: 'ORD-' + (1000 + n), items: cart.map(function (l) { var p = products.find(function (y) { return y.id === l.id; }); return { id: l.id, name: p.name, q: l.q, price: p.price }; }), totals: t, pay: form.pay, city: form.city.trim(), date: new Date().toISOString().slice(0, 10) };
  }
  var api = { add: add, setQty: setQty, count: count, subtotal: subtotal, discount: discount, shipping: shipping, totals: totals, validate: validate, placeOrder: placeOrder };
  if (typeof module !== 'undefined') module.exports = api; else root.CART = api;
})(typeof window !== 'undefined' ? window : globalThis);
