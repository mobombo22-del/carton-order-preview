/* معاينة طلبية كراتين — منطق الحساب */
(function () {
  'use strict';

  var STORE = 'carton-preview-v1';
  var productsEl = document.getElementById('products');
  var countEl = document.getElementById('product-count');
  var tpl = document.getElementById('card-tpl');
  var summaryEl = document.getElementById('summary');
  var waEl = document.getElementById('wa');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  var seq = 1;

  function uid() { return 'p' + (seq++); }

  function defaults() {
    return [
      { id: uid(), name: 'بنطلون قطن رجالي (عيّنة)', price: 270, pairs: 5, cartons: 1 },
      { id: uid(), name: 'تيشيرت قطن صيفي (عيّنة)', price: 150, pairs: 12, cartons: 0 }
    ];
  }

  var state = load() || { products: defaults() };

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.products)) return null;
      return data;
    } catch (e) { return null; }
  }

  function save() {
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  function num(v) {
    var n = parseFloat(v);
    if (!isFinite(n) || n < 0) return 0;
    return n;
  }

  function fmt(n) {
    var v = Math.round(n * 100) / 100;
    return v.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }

  function lineOf(p) {
    var pairs = num(p.pairs) * num(p.cartons);
    return { pairs: pairs, total: pairs * num(p.price) };
  }

  function buildCard(p) {
    var node = tpl.content.firstElementChild.cloneNode(true);
    node.dataset.id = p.id;
    node.querySelector('.name').value = p.name;
    node.querySelector('[data-k="price"]').value = p.price;
    node.querySelector('[data-k="pairs"]').value = p.pairs;
    node.querySelector('[data-k="cartons"]').value = p.cartons;
    return node;
  }

  function render() {
    productsEl.innerHTML = '';
    state.products.forEach(function (p) { productsEl.appendChild(buildCard(p)); });
    recalc();
  }

  function recalc() {
    var cartons = 0, pairsAll = 0, grand = 0;

    Array.prototype.forEach.call(productsEl.children, function (card) {
      var id = card.dataset.id;
      var p = state.products.filter(function (x) { return x.id === id; })[0];
      if (!p) return;
      var l = lineOf(p);
      cartons += num(p.cartons);
      pairsAll += l.pairs;
      grand += l.total;
      card.querySelector('.pairs').textContent = 'الأزواج: ' + fmt(l.pairs);
      card.querySelector('.total').textContent = fmt(l.total) + ' جنيه';
    });

    document.getElementById('t-cartons').textContent = fmt(cartons);
    document.getElementById('t-pairs').textContent = fmt(pairsAll);
    document.getElementById('t-total').textContent = fmt(grand);

    countEl.textContent = 'عدد المنتجات: ' + state.products.length;

    var text = buildSummary(cartons, pairsAll, grand);
    summaryEl.value = text;
    waEl.href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }

  function buildSummary(cartons, pairsAll, grand) {
    var lines = ['ملخص طلبية كراتين', '==================', ''];
    var used = 0;
    state.products.forEach(function (p) {
      if (num(p.cartons) <= 0) return;
      used++;
      var l = lineOf(p);
      lines.push((p.name || 'منتج بدون اسم').trim());
      lines.push('سعر الزوج: ' + fmt(num(p.price)) + ' جنيه · الأزواج في الكرتونة: ' + fmt(num(p.pairs)) + ' · الكراتين: ' + fmt(num(p.cartons)));
      lines.push('إجمالي الأزواج: ' + fmt(l.pairs) + ' · إجمالي السطر: ' + fmt(l.total) + ' جنيه');
      lines.push('');
    });
    if (!used) {
      lines.push('لسه مفيش كراتين متحددة.');
      lines.push('');
    }
    lines.push('------------------');
    lines.push('عدد الكراتين: ' + fmt(cartons));
    lines.push('إجمالي الأزواج: ' + fmt(pairsAll));
    lines.push('الإجمالي الكلي: ' + fmt(grand) + ' جنيه');
    lines.push('');
    lines.push('الأسعار بالجنيه المصري · الطلبية استلام من المخزن');
    return lines.join('\n');
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---- events ---- */

  productsEl.addEventListener('input', function (e) {
    var field = e.target;
    var card = field.closest('.card');
    if (!card) return;
    var p = state.products.filter(function (x) { return x.id === card.dataset.id; })[0];
    if (!p) return;
    var key = field.dataset.k;
    if (key) {
      p[key] = num(field.value);
    } else if (field.classList.contains('name')) {
      p.name = field.value;
    }
    save();
    recalc();
  });

  productsEl.addEventListener('click', function (e) {
    var card = e.target.closest('.card');
    if (!card) return;
    var p = state.products.filter(function (x) { return x.id === card.dataset.id; })[0];
    if (!p) return;
    var input = card.querySelector('[data-k="cartons"]');

    if (e.target.closest('.plus')) {
      input.value = num(input.value) + 1;
      p.cartons = num(input.value);
    } else if (e.target.closest('.minus')) {
      input.value = Math.max(0, num(input.value) - 1);
      p.cartons = num(input.value);
    } else if (e.target.closest('.del')) {
      state.products = state.products.filter(function (x) { return x.id !== p.id; });
      save();
      render();
      toast('تم حذف المنتج');
      return;
    } else {
      return;
    }
    save();
    recalc();
  });

  document.getElementById('add-product').addEventListener('click', function () {
    var p = { id: uid(), name: 'منتج جديد', price: 0, pairs: 0, cartons: 0 };
    state.products.push(p);
    save();
    render();
    var last = productsEl.lastElementChild;
    if (last) {
      var nameInput = last.querySelector('.name');
      nameInput.focus();
      nameInput.select();
      last.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  });

  document.getElementById('copy').addEventListener('click', function () {
    var text = summaryEl.value;
    function done() { toast('تم نسخ الملخص'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  });

  function fallbackCopy(text, done) {
    summaryEl.removeAttribute('readonly');
    summaryEl.select();
    summaryEl.setSelectionRange(0, text.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    summaryEl.setAttribute('readonly', 'readonly');
    if (ok) { done(); } else { toast('اختار النص وانسخه يدوي'); }
  }

  document.getElementById('reset').addEventListener('click', function () {
    state.products = defaults();
    save();
    render();
    toast('تم إرجاع البيانات الافتراضية');
  });

  render();
})();
