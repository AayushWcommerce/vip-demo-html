  // ── v2 state. chosen = { "clothing|Sarees": [ids in order] }: only what the creator picked. Nothing is picked by default.
  var ORDER = ["clothing", "jewelry", "bundles", "decor", "beauty", "pre", "others"];
  var NAME = { clothing: "Fashion", jewelry: "Jewelry", bundles: "Bundles", decor: "Home Decor", beauty: "Beauty", pre: "Pre-order", others: "Others" };
  var FLAT = { bundles: 1, others: 1 };
  var SIZED = { "Kurti Sets": 1, "Kurti Tops": 1, "Dresses": 1, "Co-ord Sets": 1 };
  var TORD = ["Sarees", "Ready to Wear Sarees", "Kurti Sets", "Kurti Tops", "Dresses", "Co-ord Sets", "Earrings", "Necklaces", "Bangles"];
  var SZ = ["S", "M", "L", "XL", "XXL"], PAGE = 8;
  delete ITEMS.y9.later;
  Object.keys(ITEMS).forEach(function (id, i) { var x = ITEMS[id]; if (SIZED[x.cat] && x.kind === "piece") x.sizes = SZ.filter(function (_, k) { return (k + i) % 3 !== 0; }); });
  function keyOf(x) { var c = catOf(x); return c + "|" + (FLAT[c] ? "" : x.cat); }
  var POOL = {};
  Object.keys(ITEMS).map(function (k) { return ITEMS[k]; }).sort(function (a, b) { return b.added - a.added; }).forEach(function (x) { (POOL[keyOf(x)] = POOL[keyOf(x)] || []).push(x.id); });
  function typesOf(c, src) { return Object.keys(src).filter(function (k) { return k.split("|")[0] === c && src[k].length; }).sort(function (a, b) { var i = TORD.indexOf(a.split("|")[1]), j = TORD.indexOf(b.split("|")[1]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var SAMPLE = {}; ["clothing", "jewelry", "bundles", "decor"].forEach(function (c) { typesOf(c, POOL).forEach(function (k) { SAMPLE[k] = POOL[k].slice(0, 11); }); });
  var st = { lay: "a", flow: "1", hero: "full", end: "on", chosen: {}, mode: "home", part: "clothing", key: null, d: null, draft: [], view: "pick", adding: null, quick: null, cat: null, type: null, more: {}, f: {}, sheet: null };

  // ── Shopper ──
  function empty(f) { return !f || f.min == null && f.max == null && !(f.sizes || []).length; }
  function pass(id, f) { var x = ITEMS[id], p = shopPrice(x); return empty(f) || (f.min == null || p >= f.min) && (f.max == null || p <= f.max) && (!(f.sizes || []).length || (x.sizes || []).some(function (s) { return f.sizes.indexOf(s) >= 0; })); }
  function sizesIn(ids) { return SZ.filter(function (s) { return ids.some(function (id) { return (ITEMS[id].sizes || []).indexOf(s) >= 0; }); }); }
  function range(ids) { var p = ids.map(function (id) { return shopPrice(ITEMS[id]); }); return [Math.floor(Math.min.apply(0, p)), Math.ceil(Math.max.apply(0, p))]; }
  // One entry per thing a shopper can open. Pre-order, Bundles and Others are one entry each in layouts B and C.
  function entries() {
    var out = [];
    ORDER.forEach(function (c) {
      var ks = typesOf(c, st.chosen); if (!ks.length) return;
      if (FLAT[c] || c === "pre") out.push({ id: c, name: NAME[c], ids: [].concat.apply([], ks.map(function (k) { return st.chosen[k]; })) });
      else ks.forEach(function (k) { out.push({ id: k, name: k.split("|")[1], ids: st.chosen[k] }); });
    });
    return out;
  }
  function pic(ids) { var x = ITEMS[ids[0]], im = x.kind === "bundle" ? x.img[0] : x.img; return '<img loading="lazy" src="' + src(im, 200) + '" alt=""' + (x.mid ? ' style="object-position:center"' : "") + '>'; }
  function pics(l, on, a) { return '<div class="row" role="group" aria-label="Types">' + l.map(function (e) { return '<button type="button" class="tp" data-' + a + '="' + esc(e.id) + '" aria-pressed="' + (e.id === on) + '"><i><span>' + pic(e.ids) + '</span></i>' + esc(e.name) + '</button>'; }).join("") + '</div>'; }
  function chips(e, n) {
    var f = st.f[e.id] || {}, r = range(e.ids), hasP = r[1] > r[0], hasS = sizesIn(e.ids).length, p = f.min != null || f.max != null, s = (f.sizes || []).length;
    return '<div class="flt">' + (hasP ? '<button type="button" class="fc' + (p ? " on" : "") + '" data-fs="price" data-e="' + esc(e.id) + '">' + (p ? "✓ " : "") + 'Price</button>' : "") +
      (hasS ? '<button type="button" class="fc' + (s ? " on" : "") + '" data-fs="size" data-e="' + esc(e.id) + '">' + (s ? "✓ " : "") + 'Size' + (s ? " · " + s : "") + '</button>' : "") + '<span class="cnt2">' + n + (n === 1 ? " piece" : " pieces") + '</span></div>' +
      (empty(f) ? "" : '<div class="ap">' + (p ? '<button type="button" data-rmf="price" data-e="' + esc(e.id) + '">' + (f.min == null ? "Under " + money(f.max) : f.max == null ? "Over " + money(f.min) : money(f.min) + " – " + money(f.max)) + ' ✕</button>' : "") + (f.sizes || []).map(function (z) { return '<button type="button" data-rmf="' + z + '" data-e="' + esc(e.id) + '">Size ' + z + ' ✕</button>'; }).join("") + '</div>');
  }
  function grid(e, vis, first) {
    var lim = st.more[e.id] || first;
    if (!vis.length) return '<div class="none">No pieces match.<br><button type="button" data-clr="' + esc(e.id) + '">Clear filters</button></div>';
    return '<div class="fgrid">' + vis.slice(0, lim).map(function (id) { return tile(id); }).join("") + '</div>' + (vis.length > lim ? '<button type="button" class="seeall" data-more="' + esc(e.id) + '" data-n="' + (lim + PAGE) + '">See more ' + esc(e.name.toLowerCase()) + '</button>' : "");
  }
  function vis(e) { return e.ids.filter(function (id) { return pass(id, st.f[e.id]); }); }
  function renderPhone() {
    var P = $("#page"), y = P.scrollTop, rows = [].map.call(P.querySelectorAll(".row,.cl-ch"), function (r) { return r.scrollLeft; }), E = entries();
    var hd = '<header class="f-hd">' + I.burger + '<img src="' + LOGO + '" alt=""><div><b>The Crafts Archive</b><small>A store by Satish</small></div>' + I.cart + '</header>';
    if (!E.length) { P.innerHTML = hd + '<div class="nolp"><b>Page not open yet</b><span>It opens once the creator chooses at least one piece.</span><button type="button" data-sample>Show a sample page</button></div>'; return; }
    var hero = '<section class="hero' + (st.hero === "short" ? " short" : "") + '"><div class="ln"></div><div class="dots"></div><div class="in"><div class="eb">15% OFF · TILL 31 JAN</div><h2 class="fest">Winter picks</h2><p>Handpicked by Satish. The offer ends 31 Jan.</p><div class="of"><b class="fest">15% off</b>till 31 Jan</div><div class="cd"><b>WINTER15</b>Auto-applied at checkout</div></div></section>';
    var body = "", e, v;
    if (st.lay === "a") {
      var cs = ORDER.filter(function (c) { return typesOf(c, st.chosen).length; }); if (cs.indexOf(st.cat) < 0) st.cat = cs[0];
      var ts = typesOf(st.cat, st.chosen).map(function (k) { return { id: k, name: k.split("|")[1] || NAME[st.cat], ids: st.chosen[k] }; });
      e = ts.filter(function (t) { return t.id === st.type; })[0] || ts[0]; v = vis(e);
      body = '<section class="sec" style="padding-top:16px"><div class="cl-ch" role="tablist" aria-label="Category">' + cs.map(function (c) { return '<button type="button" role="tab" data-cat="' + c + '" aria-selected="' + (c === st.cat) + '">' + NAME[c] + '</button>'; }).join("") + '</div>' + (ts.length > 1 ? pics(ts, e.id, "type") : "") + '<div class="stick">' + chips(e, v.length) + '</div>' + grid(e, v, PAGE) + '</section>';
    } else if (st.lay === "b") {
      e = E.filter(function (t) { return t.id === st.type; })[0] || E[0]; v = vis(e);
      body = '<section class="sec" style="padding-top:18px">' + pics(E, e.id, "type") + '<div class="stick">' + chips(e, v.length) + '</div>' + grid(e, v, PAGE) + '</section>';
    } else {
      body = '<section class="sec" style="padding-top:4px"><div class="stick line"><div class="cl-ch" aria-label="Jump to">' + E.map(function (t) { return '<button type="button" data-jump="' + esc(t.id) + '">' + esc(t.name) + '</button>'; }).join("") + '</div></div>' + E.map(function (t) { var w = vis(t); return '<div class="sct" data-sct="' + esc(t.id) + '"><div class="top"><h3 class="fest">' + esc(t.name) + '</h3></div>' + chips(t, w.length) + grid(t, w, 4) + '</div>'; }).join("") + '</section>';
    }
    P.innerHTML = hd + hero + body + (st.end === "on" ? '<section class="clos"><div class="dots"></div><h3 class="fest" style="font-size:30px">Shop more from The Crafts Archive</h3><div>Shop the full catalog →</div></section>' : '<div style="height:40px"></div>');
    P.scrollTop = y; [].forEach.call(P.querySelectorAll(".row,.cl-ch"), function (r, i) { r.scrollLeft = rows[i] || 0; });
    if (st.lay === "c") mark();
  }
  function mark() { var P = $("#page"), on = null; [].forEach.call(P.querySelectorAll(".sct"), function (s) { if (on === null || s.getBoundingClientRect().top - P.getBoundingClientRect().top < 140) on = s.dataset.sct; }); [].forEach.call(P.querySelectorAll("[data-jump]"), function (b) { var y = b.dataset.jump === on; if (y && b.getAttribute("aria-selected") !== "true") b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 16; b.setAttribute("aria-selected", y); }); }
  $("#page").addEventListener("scroll", function () { if (st.lay === "c") mark(); });
  function entry(id) { return entries().filter(function (e) { return e.id === id; })[0] || { id: id, name: "", ids: st.chosen[id] || [] }; }
  function renderSheet() {
    var S = $("#psheet"), s = st.sheet; if (!s) { S.innerHTML = ""; return; }
    var e = entry(s.e), r = range(e.ids), price = s.k === "price", n = e.ids.filter(function (id) { return pass(id, s.f); }).length;
    S.innerHTML = '<div class="scrim" data-x="shut"></div><div class="sheet fs" role="dialog" aria-modal="true" aria-label="' + (price ? "Price" : "Size") + '"><div class="bar"></div><div class="hd"><h3>' + (price ? "Price" : "Size") + '</h3><button type="button" data-x="clear">Clear</button></div>' +
      (price ? '<h4>Price (₹' + r[0] + ' – ₹' + r[1] + ')</h4><div class="mm"><label>Min<input type="number" inputmode="numeric" id="fmin" placeholder="' + r[0] + '" value="' + (s.f.min == null ? "" : s.f.min) + '"></label><label>Max<input type="number" inputmode="numeric" id="fmax" placeholder="' + r[1] + '" value="' + (s.f.max == null ? "" : s.f.max) + '"></label></div>'
        : '<div class="sz">' + sizesIn(e.ids).map(function (z) { var on = (s.f.sizes || []).indexOf(z) >= 0; return '<button type="button" class="fc' + (on ? " on" : "") + '" data-z="' + z + '" aria-pressed="' + on + '">' + (on ? "✓ " : "") + z + '</button>'; }).join("") + '</div>') +
      '<button type="button" class="go" data-x="ok">Show ' + n + (n === 1 ? " piece" : " pieces") + '</button></div>';
  }
  $("#psheet").addEventListener("input", function (ev) { var v = ev.target.value === "" ? null : Number(ev.target.value); st.sheet.f[ev.target.id === "fmin" ? "min" : "max"] = v; var n = entry(st.sheet.e).ids.filter(function (id) { return pass(id, st.sheet.f); }).length; $("#psheet .go").textContent = "Show " + n + (n === 1 ? " piece" : " pieces"); });
  $("#psheet").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-x],[data-z]"); if (!b) return; var s = st.sheet;
    if (b.dataset.z) { var l = s.f.sizes = s.f.sizes || [], i = l.indexOf(b.dataset.z); if (i < 0) l.push(b.dataset.z); else l.splice(i, 1); renderSheet(); return; }
    if (b.dataset.x === "clear") { if (s.k === "price") s.f.min = s.f.max = null; else s.f.sizes = []; renderSheet(); return; }
    if (b.dataset.x === "ok") { st.f[s.e] = s.f; delete st.more[s.e]; }
    st.sheet = null; renderSheet(); renderPhone();
  });
  $("#page").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return; var d = b.dataset;
    if (d.sample != null) { fill(true); return; }
    if (d.cat) { st.cat = d.cat; st.type = null; renderPhone(); $(".row") && ($(".row").scrollLeft = 0); }
    else if (d.type) { st.type = d.type; renderPhone(); }
    else if (d.jump) { var t = [].filter.call(document.querySelectorAll(".sct"), function (x) { return x.dataset.sct === d.jump; })[0]; $("#page").scrollTop += t.getBoundingClientRect().top - $("#page").getBoundingClientRect().top - 48; }
    else if (d.more) { st.more[d.more] = +d.n; renderPhone(); }
    else if (d.clr) { delete st.f[d.clr]; renderPhone(); }
    else if (d.fs) { st.sheet = { k: d.fs, e: d.e, f: clone(st.f[d.e] || {}) }; renderSheet(); }
    else if (d.rmf) { var f = st.f[d.e]; if (d.rmf === "price") f.min = f.max = null; else f.sizes.splice(f.sizes.indexOf(d.rmf), 1); renderPhone(); }
  });

  // ── Partner app ──
  function head(t, b) { return '<div class="th"><button type="button" class="bk" ' + (b || 'tabindex="-1"') + ' aria-label="Back">' + I.back + '</button><h2>' + t + '</h2></div>'; }
  function count(o, c) { return Object.keys(o).reduce(function (n, k) { return n + (!c || k.split("|")[0] === c ? o[k].length : 0); }, 0); }
  function coupons() {
    var n = count(st.chosen);
    return head("Discounts & Coupons") + '<div class="cw"><div style="display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:500"><span>Your coupons</span><span class="mk">+ Create coupon</span></div>' +
      '<div class="cbox"><div class="r"><span class="code">WINTER15</span><span class="off">15% OFF</span><span class="stt">live</span></div><div class="sm">2027-01-20 → 2027-01-31 · Once per customer</div>' +
      '<div class="ln"><div class="r"><span style="font-size:12px;font-weight:500">Landing page</span><span class="sm" style="margin:0 0 0 auto">' + (n ? n + (n === 1 ? " piece" : " pieces") + " chosen" : "No pieces chosen yet") + '</span></div>' +
      '<div class="waya"><span class="newtag" style="top:-6px;right:8px">NEW</span><button type="button" data-act="ask">' + (n ? I.arr + "Edit pieces" : I.plus + "Choose pieces") + '</button></div></div>' +
      '<div class="ln"><span style="font-size:12px;font-weight:500;color:#DC3F3F">Delete</span></div></div></div>';
  }
  function sheet(t, body) { return '<div class="scrim" data-act="shut"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="' + t + '"><div class="bar"></div><div class="hd"><h3>' + t + '</h3></div>' + body + '</div>'; }
  function askSheet() {
    return sheet("Choose a category", '<div class="lst">' + ORDER.map(function (c) { var n = count(st.chosen, c); return '<button type="button" class="op" data-part="' + c + '"><span class="thumb" style="flex:none">' + photo(ITEMS[POOL[typesOf(c, POOL)[0]][0]], 120) + '</span><span><b>' + NAME[c] + '</b><small>' + (n ? n + " chosen" : "None chosen") + '</small></span>' + I.go + '</button>'; }).join("") + '</div>');
  }
  function acard(id, i) {
    var x = ITEMS[id];
    return '<div class="card' + (x.mid ? " mid" : "") + '" data-id="' + id + '"><div class="im" style="position:relative">' + photo(x, 340) + '</div><span class="num">' + (i + 1) + '</span><button type="button" class="grip" aria-label="Move ' + esc(x.name) + ', place ' + (i + 1) + '. Use the arrow keys.">' + DOTS + '</button><button type="button" class="rmx" style="color:#2C2C2C" data-rm="' + id + '" aria-label="Remove ' + esc(x.name) + '">' + I.x + '</button><div class="bd"><div class="n">' + esc(x.name) + '</div><div class="p">' + money(x.mrp) + '</div></div></div>';
  }
  function pcard(id) {
    var x = ITEMS[id], i = st.draft.indexOf(id);
    return '<button type="button" class="card pickc' + (x.mid ? " mid" : "") + '" data-tog="' + id + '" aria-pressed="' + (i >= 0) + '"><div class="im">' + photo(x, 340) + '<span class="tk">' + (i >= 0 ? i + 1 : "") + '</span></div><div class="bd"><div class="n">' + esc(x.name) + '</div><div class="p">' + money(x.mrp) + '</div></div></button>';
  }
  function dirty() { return JSON.stringify(norm(st.d)) !== JSON.stringify(norm(st.chosen)); }
  function norm(o) { var r = {}; Object.keys(o).sort().forEach(function (k) { if (o[k].length) r[k] = o[k]; }); return r; }
  function sorts() { return '<div class="qs one" role="group" aria-label="Sort">' + QUICK.map(function (s) { return '<button type="button" class="l-chip" data-q="' + s[0] + '" aria-pressed="' + (st.quick === s[0]) + '">' + s[1] + '</button>'; }).join("") + '</div>'; }
  function edit() {
    var ks = typesOf(st.part, POOL), n = st.draft.length, tot = count(st.d, st.part), arr = n > 0 && (st.flow === "2" || st.view === "order"), g;
    var h = head(NAME[st.part], 'data-act="home"') + (ks.length > 1 ? '<div class="ty" role="group" aria-label="Types">' + ks.map(function (k) { var m = (st.d[k] || []).length; return '<button type="button" data-key="' + esc(k) + '" aria-pressed="' + (k === st.key) + '">' + esc(k.split("|")[1]) + (m ? " · " + m : "") + '</button>'; }).join("") + '</div>' : "");
    if (st.flow === "1") {
      h += '<div class="seg"><button type="button" data-view="pick" aria-pressed="' + !arr + '">Choose</button><button type="button" data-view="order" aria-pressed="' + arr + '"' + (n ? "" : " disabled") + '>Arrange' + (n ? " · " + n : "") + '</button></div>';
      g = arr ? sorts() + '<div class="pscroll arr" id="pscroll"><div class="pgrid">' + st.draft.map(acard).join("") + '</div></div>'
        : '<p class="line1">Tap the pieces to show on your page.</p><div class="pscroll" id="pscroll"><div class="pgrid">' + POOL[st.key].map(pcard).join("") + '</div></div>';
    } else {
      g = n ? '<div class="tools"><button type="button" class="addtop" data-act="add"' + (n === POOL[st.key].length ? " disabled" : "") + '>' + I.plus + 'Add pieces</button></div>' + sorts() + '<div class="pscroll arr" id="pscroll"><div class="pgrid">' + st.draft.map(acard).join("") + '</div></div>'
        : '<div class="pscroll" id="pscroll"><div class="zero"><b>No pieces chosen yet</b><button type="button" class="addtop" data-act="add">' + I.plus + 'Add pieces</button></div></div>';
    }
    return h + g + '<div class="pbar"><button type="button" class="pbtn ol" data-act="home">Cancel</button><button type="button" class="pbtn" data-act="save"' + (dirty() ? "" : " disabled") + '>Save' + (tot ? " · " + tot : "") + '</button></div>';
  }
  function addSheet() {
    var l = POOL[st.key].filter(function (id) { return st.draft.indexOf(id) < 0; }), k = st.adding.length;
    return sheet("Add " + (st.key.split("|")[1] || NAME[st.part]).toLowerCase(), '<div class="lst">' + l.map(function (id) { var x = ITEMS[id]; return '<button type="button" class="op" data-add="' + id + '" aria-pressed="' + (st.adding.indexOf(id) >= 0) + '"><span class="thumb" style="flex:none">' + photo(x, 160) + '</span><span><b>' + esc(x.name) + '</b><small>' + money(x.mrp) + '</small></span><i class="cbx"></i></button>'; }).join("") + '</div><button type="button" class="pbtn" data-act="addok"' + (k ? "" : " disabled") + '>' + (k ? "Add " + k + (k === 1 ? " piece" : " pieces") : "Select pieces") + '</button>');
  }
  function renderPartner() {
    var P = $("#partner"), keep = function (s) { var e = $(s); return e ? [e.scrollTop, e.scrollLeft] : [0, 0]; }, a = keep("#pscroll"), t = keep("#partner .ty"), l = keep("#partner .lst"), q = keep("#partner .qs");
    P.innerHTML = (st.mode === "edit" ? edit() : coupons()) + (st.mode === "ask" ? askSheet() : st.adding ? addSheet() : "") + '<div class="snack" id="snack" role="status"></div>';
    [["#pscroll", a], ["#partner .ty", t], ["#partner .lst", l], ["#partner .qs", q]].forEach(function (z) { var e = $(z[0]); if (e) { e.scrollTop = z[1][0]; e.scrollLeft = z[1][1]; } });
    $$("#tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.mode === st.mode); });
  }
  var snackT;
  function snack(m) { var s = $("#snack"); s.innerHTML = '<div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + m + '</span></div>'; s.className = "snack on"; clearTimeout(snackT); snackT = setTimeout(function () { s.classList.remove("on"); }, 4000); }
  function openType(k) { st.key = k; st.draft = st.d[k] = st.d[k] || []; st.quick = null; if (!st.draft.length) st.view = "pick"; }
  function open(c) { st.part = c; st.mode = "edit"; st.d = clone(st.chosen); st.view = "pick"; openType(typesOf(c, POOL)[0]); renderPartner(); $("#pscroll").scrollTop = 0; panel(); }
  function go(m) { st.mode = m; st.adding = null; renderPartner(); panel(); }
  $("#partner").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act],[data-part],[data-key],[data-view],[data-tog],[data-rm],[data-q],[data-add]"); if (!b || b.disabled) return; var d = b.dataset, i;
    if (d.part) return open(d.part);
    if (d.key) { openType(d.key); renderPartner(); $("#pscroll").scrollTop = 0; return; }
    if (d.view) { st.view = d.view; renderPartner(); $("#pscroll").scrollTop = 0; return; }
    if (d.tog) { i = st.draft.indexOf(d.tog); if (i < 0) st.draft.push(d.tog); else st.draft.splice(i, 1); renderPartner(); return; }
    if (d.rm) { st.draft.splice(st.draft.indexOf(d.rm), 1); if (!st.draft.length) st.view = "pick"; renderPartner(); return; }
    if (d.q) { var s = QUICK.filter(function (x) { return x[0] === d.q; })[0]; st.quick = s[0]; st.draft.sort(function (x, y) { return s[2](ITEMS[x], ITEMS[y]); }); renderPartner(); return; }
    if (d.add) { i = st.adding.indexOf(d.add); if (i < 0) st.adding.push(d.add); else st.adding.splice(i, 1); renderPartner(); return; }
    if (d.act === "ask") go("ask");
    if (d.act === "home") go("home");
    if (d.act === "shut") { if (st.adding) { st.adding = null; renderPartner(); } else go("home"); }
    if (d.act === "add") { st.adding = []; renderPartner(); }
    if (d.act === "addok") { st.adding.forEach(function (id) { st.draft.push(id); }); st.adding = null; st.quick = null; renderPartner(); }
    if (d.act === "save") { st.chosen = norm(clone(st.d)); st.cat = st.part; st.type = st.draft.length ? (st.lay !== "a" && (FLAT[st.part] || st.part === "pre") ? st.part : st.key) : null; renderPhone(); renderPartner(); snack("Saved. Shoppers see it now."); }
  });
  function doSwap(a, b) { var i = st.draft.indexOf(a), j = st.draft.indexOf(b); if (i < 0 || j < 0) return; st.draft[i] = b; st.draft[j] = a; st.quick = null; renderPartner(); [a, b].forEach(function (id) { $('#pscroll [data-id="' + id + '"]').classList.add("flash"); }); }

  // ── Panel ──
  function panel() {
    $$("[data-opt]").forEach(function (g) { [].forEach.call(g.children, function (b) { var on = st[g.dataset.opt] === b.dataset.v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); });
    var q = "?lay=" + st.lay + "&flow=" + st.flow + "&hero=" + st.hero + "&end=" + st.end + (count(st.chosen) ? "&sample" : "") + (st.mode === "home" ? "" : "&mode=" + st.mode + "&part=" + st.part);
    $("#link").value = location.href.split("?")[0].split("#")[0] + q;
    try { history.replaceState(null, "", q + (document.body.classList.contains("hidepanel") ? "&hidepanel" : "")); } catch (e) {}
  }
  function fill(on) { st.chosen = on ? clone(SAMPLE) : {}; st.f = {}; st.more = {}; st.cat = st.type = st.sheet = null; renderSheet(); $("#page").scrollTop = 0; renderPhone(); go("home"); }
  $$("[data-opt]").forEach(function (g) { g.addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; var o = g.dataset.opt; st[o] = b.dataset.v; st.adding = null; if (o === "lay") { st.type = st.sheet = null; st.f = {}; st.more = {}; renderSheet(); $("#page").scrollTop = 0; } renderPhone(); if (o === "flow") { st.view = "pick"; renderPartner(); } panel(); }); });
  $("#sample").onclick = function () { fill(true); }; $("#fresh").onclick = function () { fill(false); };
  $("#tabs").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; if (b.dataset.mode === "edit") { if (st.mode !== "edit") open(st.part); } else go(b.dataset.mode); });
  $("#copy").onclick = function () { $("#link").select(); try { navigator.clipboard.writeText($("#link").value).then(function () { $("#copy").textContent = "Copied"; setTimeout(function () { $("#copy").textContent = "Copy"; }, 1500); }, function () {}); } catch (e) {} };
  addEventListener("keydown", function (ev) { if (ev.key !== "Escape") return; if (st.sheet) { st.sheet = null; renderSheet(); } else if (st.adding) { st.adding = null; renderPartner(); } else if (st.mode === "ask") go("home"); });
