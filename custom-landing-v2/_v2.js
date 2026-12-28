  // ── v2 state. chosen = { "clothing|Sarees": [ids in order] }: only what the creator picked. Nothing is picked by default.
  var ORDER = ["clothing", "jewelry", "bundles", "decor", "beauty", "pre", "others"];
  var NAME = { clothing: "Fashion", jewelry: "Jewelry", bundles: "Bundles", decor: "Home Decor", beauty: "Beauty", pre: "Pre-order", others: "Others" };
  var FLAT = { bundles: 1, others: 1 };
  var SIZED = { "Kurti Sets": 1, "Kurti Tops": 1, "Dresses": 1, "Co-ord Sets": 1 };
  var TORD = ["Sarees", "Ready to Wear Sarees", "Kurti Sets", "Kurti Tops", "Dresses", "Co-ord Sets", "Earrings", "Necklaces", "Bangles"];
  var SZ = ["S", "M", "L", "XL", "XXL"], PAGE = 8;
  delete ITEMS.y9.later;
  Object.keys(ITEMS).forEach(function (id, i) { var x = ITEMS[id]; if (SIZED[x.cat]) { x.all = SZ; x.sizes = SZ.filter(function (_, k) { return (k + i) % 4 !== 0; }); } });
  ["p1", "p2", "p3", "p4"].forEach(function (id, i) { var x = clone(ITEMS[id]); x.id = "s" + id; x.kind = "piece"; x.name = x.name.replace(", woven to order", ""); x.added = 10 - i; ITEMS[x.id] = x; });
  // Clothing also has a colour group (x.fam) and a fabric. Sample fabrics, read off the sample names.
  Object.keys(ITEMS).forEach(function (id) { var x = ITEMS[id], n = x.name; if (x.grp !== "Clothes") return; x.fab = /Kota Doria/.test(n) ? "Kota Doria" : /Mulmul/.test(n) ? "Mulmul" : /Silk|Paithani/.test(n) ? "Silk" : /Sharara|Peplum|Georgette|Pre-Draped/.test(n) ? "Georgette" : "Cotton"; });
  // The 12 colour groups of the festival page (swatchHex.js): every shade of pink is under Pink.
  var SWATCH = { red: "#B3202A", pink: "#D9568A", orange: "#E07B24", yellow: "#D4A017", green: "#1F7A4D", blue: "#2C6FB7", purple: "#7A4A9E", brown: "#7A5230", white: "#F2EEE3", grey: "#9A9A9A", black: "#1A1A1A", multi: "conic-gradient(#B3202A,#E07B24,#D4A017,#1F7A4D,#2C6FB7,#7A4A9E,#B3202A)" };
  function cap(c) { return c === "multi" ? "Multicolour" : c.charAt(0).toUpperCase() + c.slice(1); }
  // Filters with choices, in the store's order. of = a piece's own values. Options come only from the pieces on the page.
  var MF = {
    fabric: { name: "Fabric", pick: "Select fabrics", of: function (x) { return x.fab ? [x.fab] : []; }, min: 2 },
    colour: { name: "Colour", pick: "Select swatches", of: function (x) { return x.grp === "Clothes" && x.fam ? [x.fam] : []; }, min: 2, order: Object.keys(SWATCH), label: cap },
    size: { name: "Size", pick: "Select sizes", of: function (x) { return x.sizes || []; }, min: 1, order: SZ }
  };
  var MK = ["fabric", "colour", "size"];
  function lab(k, v) { return MF[k].label ? MF[k].label(v) : v; }
  function opts(k, ids) { var o = []; ids.forEach(function (id) { MF[k].of(ITEMS[id]).forEach(function (v) { if (o.indexOf(v) < 0) o.push(v); }); }); return MF[k].order ? MF[k].order.filter(function (v) { return o.indexOf(v) >= 0; }) : o.sort(); }
  function keyOf(x) { var c = catOf(x); return c + "|" + (FLAT[c] ? "" : x.cat); }
  var POOL = {};
  Object.keys(ITEMS).map(function (k) { return ITEMS[k]; }).sort(function (a, b) { return b.added - a.added; }).forEach(function (x) { (POOL[keyOf(x)] = POOL[keyOf(x)] || []).push(x.id); });
  function typesOf(c, src) { return Object.keys(src).filter(function (k) { return k.split("|")[0] === c && src[k].length; }).sort(function (a, b) { var i = TORD.indexOf(a.split("|")[1]), j = TORD.indexOf(b.split("|")[1]); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j); }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  var SAMPLE = {}; ORDER.forEach(function (c) { typesOf(c, POOL).forEach(function (k) { SAMPLE[k] = POOL[k].slice(); }); });
  // The offer and its page, as in the real app: a coupon first, then its landing page.
  var DEMO = { code: "WINTER10", percent: 10, who: "ALL", start: "2026-12-20", end: "2027-01-31", display: true };
  function iso(d) { return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  var TODAY = iso(new Date());
  function newForm() { return { percent: 10, code: "", who: "ALL", channel: "custom", start: "", end: "", noEnd: false, display: true }; }
  function hueOf(c) { return HUES.filter(function (h) { return h[1] === c; })[0] || HUES[0]; }
  function hue() { var h = hueOf(st.pg && st.pg.color); return "--bg:" + h[1] + ";--acc:" + h[2]; }
  function dm(d) { return new Date(d + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  // Every word starts with a capital; what the creator typed in capitals stays.
  function caps(v) { return v.replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); }); }
  function setCoupon(c) { st.cp = c; OFF = c ? c.percent : 10; }
  var st = { cp: null, pg: null, form: null, pf: null, lay: "f", flow: "1", hero: "short", visit: 0, pn: 8, end: "on", chosen: {}, mode: "home", part: "clothing", key: null, d: null, draft: [], view: "pick", adding: null, cf: {}, cs: null, quick: null, cat: null, type: null, more: {}, f: {}, sheet: null };

  // ── Shopper ──
  function empty(f) { return !f || f.min == null && f.max == null && !MK.some(function (k) { return (f[k] || []).length; }); }
  function mrpOf(x) { return x.mrp; }
  function pass(id, f, pr) { var x = ITEMS[id], p = (pr || shopPrice)(x); return empty(f) || (f.min == null || p >= f.min) && (f.max == null || p <= f.max) && MK.every(function (k) { return !(f[k] || []).length || MF[k].of(x).some(function (v) { return f[k].indexOf(v) >= 0; }); }); }
  function range(ids, pr) { var p = ids.map(function (id) { return (pr || shopPrice)(ITEMS[id]); }); return [Math.floor(Math.min.apply(0, p)), Math.ceil(Math.max.apply(0, p))]; }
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
  function stile(id) {
    var x = ITEMS[id], h = tile(id); if (!x.all) return h;
    return h.replace(/<\/div>$/, '<div class="szr"><span>Size</span>' + x.all.map(function (z) { return x.sizes.indexOf(z) >= 0 ? '<i>' + z + '</i>' : '<i class="out">' + z + '</i>'; }).join("") + '</div></div>');
  }
  function pic(ids) { var x = ITEMS[ids[0]], im = x.kind === "bundle" ? x.img[0] : x.img; return '<img loading="lazy" src="' + src(im, 200) + '" alt=""' + (x.mid ? ' style="object-position:center"' : "") + '>'; }
  function pics(l, on, a) { return '<div class="row" role="group" aria-label="Types">' + l.map(function (e) { return '<button type="button" class="tp" data-' + a + '="' + esc(e.id) + '" aria-pressed="' + (e.id === on) + '"><i><span>' + pic(e.ids) + '</span></i>' + esc(e.name) + '</button>'; }).join("") + '</div>'; }
  // The filters this list has, in the store's order. "all" = the store's Filters button: every filter in one sheet.
  function avail(ids, pr) { var r = range(ids, pr); return (r[1] > r[0] ? ["price"] : []).concat(MK.filter(function (k) { return opts(k, ids).length >= MF[k].min; })); }
  function chips(e, n, F, pr) {
    var f = F || st.f[e.id] || {}, r = range(e.ids, pr), p = f.min != null || f.max != null, id = esc(e.id), tot = (p ? 1 : 0) + MK.reduce(function (t, k) { return t + (f[k] || []).length; }, 0);
    return '<div class="flt"><div class="row">' + (avail(e.ids, pr).length ? '<button type="button" class="fc' + (tot ? " on" : "") + '" data-fs="all" data-e="' + id + '">' + (tot ? "✓ " : "") + '<svg viewBox="0 0 512 512" width="14" height="14" aria-hidden="true"><path d="M32 144h448M112 256h288M208 368h96" fill="none" stroke="currentColor" stroke-width="32" stroke-linecap="round"/></svg>Filters' + (tot ? " · " + tot : "") + '</button>' : "") + (r[1] > r[0] ? '<button type="button" class="fc' + (p ? " on" : "") + '" data-fs="price" data-e="' + id + '">' + (p ? "✓ " : "") + 'Price</button>' : "") +
      MK.map(function (k) { var m = (f[k] || []).length; return opts(k, e.ids).length < MF[k].min ? "" : '<button type="button" class="fc' + (m ? " on" : "") + '" data-fs="' + k + '" data-e="' + id + '">' + (m ? "✓ " : "") + MF[k].name + (m ? " · " + m : "") + '</button>'; }).join("") + '</div></div>' +
      (empty(f) ? "" : '<div class="ap">' + (p ? '<button type="button" data-rmf="price" data-e="' + id + '">' + (f.min == null ? "Under " + money(f.max) : f.max == null ? "Over " + money(f.min) : money(f.min) + " – " + money(f.max)) + ' ✕</button>' : "") + MK.map(function (k) { return (f[k] || []).map(function (v) { return '<button type="button" data-rmf="' + k + '" data-v="' + esc(v) + '" data-e="' + id + '">' + (k === "size" ? "Size " : "") + esc(lab(k, v)) + ' ✕</button>'; }).join(""); }).join("") + '</div>') +
      (n == null ? "" : '<div class="cnt2">' + n + (n === 1 ? " piece" : " pieces") + '</div>');
  }
  function grid(e, vis, first) {
    var lim = st.more[e.id] || first;
    if (!vis.length) return '<div class="none">No pieces match.<br><button type="button" data-clr="' + esc(e.id) + '">Clear filters</button></div>';
    return '<div class="fgrid">' + vis.slice(0, lim).map(stile).join("") + '</div>' + (vis.length > lim ? '<button type="button" class="seeall" data-more="' + esc(e.id) + '" data-n="' + (lim + PAGE) + '">See more ' + esc(e.name.toLowerCase()) + '</button>' : "");
  }
  function vis(e) { return e.ids.filter(function (id) { return pass(id, st.f[e.id]); }); }
  function renderPhone() {
    var P = $("#page"), y = P.scrollTop, rows = [].map.call(P.querySelectorAll(".row,.cl-ch"), function (r) { return r.scrollLeft; }), E = entries();
    var hd = '<header class="f-hd">' + I.burger + '<img src="' + LOGO + '" alt=""><div><b>The Crafts Archive</b><small>A store by Satish</small></div>' + I.cart + '</header>';
    $(".swlabel b").textContent = "thecraftsarchive.com" + (st.cp ? "/" + st.cp.code.toLowerCase() : "");
    if (!E.length || !st.pg) { P.innerHTML = hd + '<div class="nolp"><b>' + (st.pg ? "No pieces yet" : "No landing page yet") + '</b><span>' + (!st.cp ? "The creator makes a coupon first." : !st.pg ? "The creator taps Create landing page on the coupon." : "The page opens once the creator chooses at least one piece.") + '</span><button type="button" data-sample>Show a sample page</button></div>'; return; }
    var c = st.cp, till = c.end ? "till " + dm(c.end) : "";
    var hero = '<section class="hero' + (st.hero === "short" ? " short" : "") + '" style="' + hue() + '"><div class="ln"></div><div class="dots"></div>' + (ARTS[hueOf(st.pg.color)[1]] || "") + '<div class="in"><div class="eb">' + c.code + ' · ' + c.percent + '% OFF</div><h2 class="fest">' + esc(st.pg.title || "Satish's Picks") + '</h2>' + (st.pg.sub ? '<p>' + esc(st.pg.sub) + '</p>' : "") + '<div class="of"><b class="fest">' + c.percent + '% off</b>' + till + '</div><div class="cd"><b>' + c.code + '</b><span>Auto-applied at checkout' + (st.hero === "short" && till ? '<br>' + till.charAt(0).toUpperCase() + till.slice(1) : "") + '</span></div></div></section>';
    var body = "", e, v;
    if ("bc".indexOf(st.lay) < 0) {
      var cs = ORDER.filter(function (c) { return typesOf(c, st.chosen).length; }); if (cs.indexOf(st.cat) < 0) st.cat = cs[0];
      var ts = typesOf(st.cat, st.chosen).map(function (k) { return { id: k, name: k.split("|")[1] || NAME[st.cat], ids: st.chosen[k] }; });
      e = ts.filter(function (t) { return t.id === st.type; })[0] || ts[0]; v = vis(e);
      var tabs = '<div class="cl-ch" role="tablist" aria-label="Category">' + cs.map(function (c) { return '<button type="button" role="tab" data-cat="' + c + '" aria-selected="' + (c === st.cat) + '">' + NAME[c] + '</button>'; }).join("") + '</div>', many = ts.length > 1;
      var names = many ? '<div class="row tn" role="group" aria-label="Types">' + ts.map(function (t) { return '<button type="button" data-type="' + esc(t.id) + '" aria-pressed="' + (t === e) + '">' + esc(t.name) + '</button>'; }).join("") + '</div>' : "";
      var list = '<div class="stick">' + chips(e, v.length) + '</div>' + grid(e, v, PAGE), S = '<section class="sec" style="padding-top:16px">';
      if (st.lay === "d") body = S + tabs.replace("cl-ch", "cl-ch ul") + names + list + '</section>';
      else if (st.lay === "e") body = S + '<div class="row cp" role="tablist" aria-label="Category">' + cs.map(function (c) { return '<button type="button" role="tab" data-cat="' + c + '" aria-selected="' + (c === st.cat) + '"><i>' + pic(st.chosen[typesOf(c, st.chosen)[0]]) + '</i><b>' + NAME[c] + '</b></button>'; }).join("") + '</div>' + names + list + '</section>';
      else if (st.lay === "f") body = S + '<div class="catbar">' + tabs + '</div>' + (many ? '<div class="side"><div class="rail">' + pics(ts, e.id, "type") + '</div><div class="sm2">' + list + '</div></div>' : '<div class="solo">' + list + '</div>') + '</section>';
      else if (st.lay === "g" && many && st.open !== e.id) body = S + tabs + ts.map(function (t) { var l = t.ids.length, nm = esc(t.name.toLowerCase()); return '<div class="sct"><div class="top"><h3 class="fest">' + esc(t.name) + '</h3></div><div class="fgrid">' + t.ids.slice(0, 4).map(stile).join("") + '</div>' + (l > 4 ? '<button type="button" class="seeall" data-open="' + esc(t.id) + '">Show all ' + l + ' ' + nm + '</button>' : "") + '</div>'; }).join("") + '</section>';
      else if (st.lay === "g") body = S + tabs + (many ? '<div class="bkrow"><button type="button" data-open="">‹ All ' + esc(NAME[st.cat]) + '</button><h3 class="fest">' + esc(e.name) + '</h3></div>' : "") + list + '</section>';
      else body = S + tabs + (many ? pics(ts, e.id, "type") : "") + list + '</section>';
    } else if (st.lay === "b") {
      e = E.filter(function (t) { return t.id === st.type; })[0] || E[0]; v = vis(e);
      body = '<section class="sec" style="padding-top:18px">' + pics(E, e.id, "type") + '<div class="stick">' + chips(e, v.length) + '</div>' + grid(e, v, PAGE) + '</section>';
    } else {
      body = '<section class="sec" style="padding-top:4px"><div class="stick line"><div class="cl-ch" aria-label="Jump to">' + E.map(function (t) { return '<button type="button" data-jump="' + esc(t.id) + '">' + esc(t.name) + '</button>'; }).join("") + '</div></div>' + E.map(function (t) { var w = vis(t); return '<div class="sct" data-sct="' + esc(t.id) + '"><div class="top"><h3 class="fest">' + esc(t.name) + '</h3></div>' + chips(t, w.length) + grid(t, w, PAGE) + '</div>'; }).join("") + '</section>';
    }
    P.innerHTML = hd + hero + body + looksHtml() + picksHtml() + postsHtml() + (st.end === "on" ? '<section class="clos" style="' + hue() + '"><div class="dots"></div><h3 class="fest" style="font-size:30px">Shop more from The Crafts Archive</h3><div>Shop the full catalog →</div></section>' : '<div style="height:40px"></div>');
    P.scrollTop = y; [].forEach.call(P.querySelectorAll(".row,.cl-ch"), function (r, i) { r.scrollLeft = rows[i] || 0; });
    if (st.lay === "c") mark();
  }
  // Below the pieces: like the festival page, but only from the pieces on THIS page. A new visit shows the next ones.
  // Looks = [main, pairs]: sample tags, as the admin's "Complete the look" on a product.
  var LOOKS = [["b1", ["j2", "j3"]], ["yB", ["yC", "r1"]], ["o1", ["j3", "r3"]], ["gA", ["gC"]], ["g7", ["e3", "k8"]], ["b3", ["bA", "k5"]]];
  // Articles with sample tags: a tag is a type (Sarees) or a whole category (Jewelry). Newest first.
  var POSTS = [
    { t: "How a Dharmavaram silk saree is woven", c: "Craft", m: 4, img: "o3", tags: ["Sarees"] },
    { t: "Caring for German silver jewelry", c: "Care", m: 3, img: "j2", tags: ["Jewelry"] },
    { t: "How a cotton dhurrie is made", c: "Craft", m: 5, img: "d5", tags: ["Home Decor"] },
    { t: "Five ways to wear an ikat kurti", c: "Styling", m: 3, img: "g5", tags: ["Kurti Tops", "Kurti Sets"] },
    { t: "How to wash and store a cotton saree", c: "Care", m: 4, img: "gA", tags: ["Sarees"] }];
  function turn(l, n) { if (l.length <= n) return l; var i = st.visit * n % l.length; return l.concat(l).slice(i, i + n); }
  function onPage() { var ks = [].concat.apply([], ORDER.map(function (c) { return typesOf(c, st.chosen); })), out = [], i = 0, more = true; while (more) { more = false; ks.forEach(function (k) { if (st.chosen[k][i]) { out.push(st.chosen[k][i]); more = true; } }); i++; } return out; }
  function looksHtml() {
    var on = onPage(), l = turn(LOOKS.map(function (x) { return [x[0], x[1].filter(function (p) { return on.indexOf(p) >= 0; })]; }).filter(function (x) { return on.indexOf(x[0]) >= 0 && x[1].length; }), 2);
    function t(id, big) { var x = ITEMS[id]; return '<div' + (big ? ' class="big"' : "") + '><img loading="lazy" src="' + src(x.img, big ? 400 : 200) + '" alt=""' + (x.mid ? ' style="object-position:center"' : "") + '>' + esc(x.name) + '</div>'; }
    return l.length ? '<section class="sec soft" id="s-looks"><h3 class="fest">Complete the look</h3><div class="sb">Paired by Satish. One tap, a whole outfit.</div>' + l.map(function (x) { var a = [x[0]].concat(x[1]); return '<div class="look' + (x[1].length === 1 ? " one" : "") + '">' + t(x[0], 1) + x[1].map(function (p) { return t(p); }).join("") + '<div class="tot"><span>' + a.length + ' pieces · ' + st.cp.percent + '% off<b>' + money(a.reduce(function (n, p) { return n + shopPrice(ITEMS[p]); }, 0)) + '</b></span><span>Shop the look</span></div></div>'; }).join("") + '</section>' : "";
  }
  function picksHtml() { var l = turn(onPage(), 5); return l.length < 3 ? "" : '<section class="sec" id="s-picks"><h3 class="fest">Satish\'s top picks</h3><div class="sb">Five pieces from this page</div><div class="frow" style="--nb:' + hueOf(st.pg.color)[1] + ';--na:' + hueOf(st.pg.color)[2] + '">'.replace("Five", l.length < 5 ? l.length : "Five") + l.map(function (id, i) { return tile(id, i + 1); }).join("") + '</div></section>'; }
  function postsHtml() {
    var tags = []; Object.keys(st.chosen).forEach(function (k) { if (st.chosen[k].length) { var p = k.split("|"); tags.push(p[1], NAME[p[0]]); } });
    var l = POSTS.filter(function (a) { return a.tags.some(function (t) { return tags.indexOf(t) >= 0; }); }).slice(0, 3);
    return l.length ? '<section class="sec" id="s-posts"><h3 class="fest">From the journal</h3><div class="sb">Short reads from Satish\'s journal</div>' + l.map(function (a) { return '<div class="post"><div class="pi"><img loading="lazy" src="' + src(ITEMS[a.img].img, 600) + '" alt=""' + (ITEMS[a.img].mid ? ' style="object-position:center"' : "") + '><span>' + a.c + '</span></div><div class="pt"><b class="fest">' + esc(a.t) + '</b><small>Read · ' + a.m + ' min →</small></div></div>'; }).join("") + '</section>' : "";
  }
  function toTop() { var P = $("#page"), y = P.scrollTop + P.querySelector(".sec").getBoundingClientRect().top - P.getBoundingClientRect().top; if (P.scrollTop > y) P.scrollTop = y; }
  function mark() { var P = $("#page"), on = null; [].forEach.call(P.querySelectorAll(".sct"), function (s) { if (on === null || s.getBoundingClientRect().top - P.getBoundingClientRect().top < 140) on = s.dataset.sct; }); [].forEach.call(P.querySelectorAll("[data-jump]"), function (b) { var y = b.dataset.jump === on; if (y && b.getAttribute("aria-selected") !== "true") b.parentNode.scrollLeft = b.offsetLeft - b.parentNode.offsetLeft - 16; b.setAttribute("aria-selected", y); }); }
  $("#page").addEventListener("scroll", function () { if (st.lay === "c") mark(); });
  function entry(id) { return entries().filter(function (e) { return e.id === id; })[0] || { id: id, name: "", ids: st.chosen[id] || [] }; }
  function sheetHtml(s, ids, pr) {
    var r = range(ids, pr), all = s.k === "all", T = all ? "Filters" : s.k === "price" ? "Price" : MF[s.k].pick, n = ids.filter(function (id) { return pass(id, s.f, pr); }).length;
    function part(k) {
      if (k === "price") return '<h4>Price (₹' + r[0] + ' – ₹' + r[1] + ')</h4><div class="mm"><label>Min<input type="number" inputmode="numeric" id="fmin" placeholder="' + r[0] + '" value="' + (s.f.min == null ? "" : s.f.min) + '"></label><label>Max<input type="number" inputmode="numeric" id="fmax" placeholder="' + r[1] + '" value="' + (s.f.max == null ? "" : s.f.max) + '"></label></div>';
      return (all ? '<h4>' + MF[k].pick + '</h4>' : "") + '<div class="sz">' + opts(k, ids).map(function (z) { var on = (s.f[k] || []).indexOf(z) >= 0; return '<button type="button" class="' + (k === "colour" ? "swt" : "fc") + (on ? " on" : "") + '" data-k="' + k + '" data-z="' + esc(z) + '" aria-pressed="' + on + '">' + (k === "colour" ? '<i style="background:' + SWATCH[z] + '"></i>' : on ? "✓ " : "") + esc(lab(k, z)) + '</button>'; }).join("") + '</div>';
    }
    return '<div class="scrim" data-x="shut"></div><div class="sheet fs" role="dialog" aria-modal="true" aria-label="' + T + '"><div class="bar"></div><div class="hd"><h3>' + T + '</h3><button type="button" data-x="clear">' + (all ? "Clear all" : "Clear") + '</button></div><div class="fbody">' + (all ? avail(ids, pr) : [s.k]).map(part).join("") + '</div>' +
      '<button type="button" class="go" data-x="ok">Show ' + n + (n === 1 ? " piece" : " pieces") + '</button></div>';
  }
  function renderSheet() {
    var S = $("#psheet"), s = st.sheet; if (!s) { S.innerHTML = ""; return; }
    var old = S.querySelector(".fbody"), y = old ? old.scrollTop : 0;
    S.innerHTML = sheetHtml(s, entry(s.e).ids);
    S.querySelector(".fbody").scrollTop = y;
  }
  function setZ(s, d) { var l = s.f[d.k] = s.f[d.k] || [], i = l.indexOf(d.z); if (i < 0) l.push(d.z); else l.splice(i, 1); }
  function clearF(s) { if (s.k === "all") s.f = {}; else if (s.k === "price") s.f.min = s.f.max = null; else s.f[s.k] = []; }
  function dropF(f, d) { if (d.rmf === "price") f.min = f.max = null; else f[d.rmf].splice(f[d.rmf].indexOf(d.v), 1); }
  $("#psheet").addEventListener("input", function (ev) { var v = ev.target.value === "" ? null : Number(ev.target.value); st.sheet.f[ev.target.id === "fmin" ? "min" : "max"] = v; var n = entry(st.sheet.e).ids.filter(function (id) { return pass(id, st.sheet.f); }).length; $("#psheet .go").textContent = "Show " + n + (n === 1 ? " piece" : " pieces"); });
  $("#psheet").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-x],[data-z]"); if (!b) return; var s = st.sheet;
    if (b.dataset.z) { setZ(s, b.dataset); renderSheet(); return; }
    if (b.dataset.x === "clear") { clearF(s); renderSheet(); return; }
    if (b.dataset.x === "ok") { st.f[s.e] = s.f; delete st.more[s.e]; }
    st.sheet = null; renderSheet(); renderPhone();
  });
  $("#page").addEventListener("click", function (ev) {
    var b = ev.target.closest("button"); if (!b) return; var d = b.dataset;
    if (d.sample != null) { fill(true); return; }
    if (d.cat) { st.cat = d.cat; st.type = st.open = null; renderPhone(); if (st.lay === "f") toTop(); $(".row") && ($(".row").scrollLeft = 0); }
    else if (d.type) { st.type = d.type; renderPhone(); if (st.lay === "f") toTop(); }
    else if (d.open != null) { st.open = st.type = d.open || null; renderPhone(); toTop(); }
    else if (d.jump) { var t = [].filter.call(document.querySelectorAll(".sct"), function (x) { return x.dataset.sct === d.jump; })[0]; $("#page").scrollTop += t.getBoundingClientRect().top - $("#page").getBoundingClientRect().top - 48; }
    else if (d.more) { st.more[d.more] = +d.n; renderPhone(); }
    else if (d.clr) { delete st.f[d.clr]; renderPhone(); }
    else if (d.fs) { st.sheet = { k: d.fs, e: d.e, f: clone(st.f[d.e] || {}) }; renderSheet(); }
    else if (d.rmf) { dropF(st.f[d.e], d); renderPhone(); }
  });

  // ── Partner app ──
  function head(t, b) { return '<div class="th"><button type="button" class="bk" ' + (b || 'tabindex="-1"') + ' aria-label="Back">' + I.back + '</button><h2>' + t + '</h2></div>'; }
  function count(o, c) { return Object.keys(o).reduce(function (n, k) { return n + (!c || k.split("|")[0] === c ? o[k].length : 0); }, 0); }
  function sw(on, k, label, off) { return '<button type="button" class="swb" role="switch" aria-checked="' + !!on + '" aria-label="' + label + '" data-sw="' + k + '"' + (off ? " disabled" : "") + '></button>'; }
  function coupons() {
    var c = st.cp, n = count(st.chosen), out = head("Discounts & Coupons") + '<div class="cw"><div class="cbox"><div class="r"><span class="up">Store-wide discount</span><span class="lk">Set one up →</span></div><div class="sm" style="font-size:14px;color:#6B7280">No store-wide discount active — set 5% or 10% off on the Store Discounts screen.</div></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;font-size:14px;font-weight:500"><span>Your coupons</span><button type="button" class="mk" style="border:0" data-act="new">+ Create coupon</button></div>';
    if (!c) return out + '<div class="nocp">No coupons yet. Reward loyal shoppers with a festival or seasonal coupon — capped at 10% so your margin stays healthy.</div></div>';
    var sch = c.start > TODAY, lp = "";
    if (c.who === "ALL") lp = !st.pg ? '<div class="ln"><div class="waya"><button type="button" data-act="mk"' + (c.display ? "" : " disabled") + '>Create landing page</button></div><div class="sm" style="font-size:11px;color:#9CA3AF">' + (c.display ? "A page for this offer, with your pieces by category. Share one link." : "Turn on “Show on my storefront” first") + '</div></div>'
      : '<div class="ln"><div class="r"><span style="width:8px;height:8px;border-radius:50%;background:' + (n && !sch ? "#16A34A" : "#F59E0B") + '"></span><span style="font-size:12px;font-weight:500">' + (!n ? "Choose pieces to open your page" : sch ? "Landing page goes live " + c.start : "Landing page is live") + '</span><span class="sm" style="margin:0 0 0 auto">' + (n ? n + (n === 1 ? " piece" : " pieces") : "") + '</span></div>' +
        '<div class="waya two-a"><button type="button" data-act="mk">Edit details</button><button type="button" data-act="ask">' + (n ? "Edit pieces" : "Choose pieces") + '</button></div></div>';
    return out + '<div class="cbox"><div class="r"><span class="code">' + c.code + '</span><span class="off">' + c.percent + '% OFF</span><span class="stt"' + (sch ? ' style="background:#EEF2FF;color:#4F46E5"' : "") + '>' + (sch ? "scheduled" : "live") + '</span></div><div class="sm">' + (c.who === "ALL" ? "" : (c.who === "REPEAT" ? "Repeat" : "First-time") + " · ") + c.start + ' → ' + (c.end || "No end date") + ' · Once per customer</div>' +
      '<div class="r" style="margin-top:8px"><span style="font-size:12px;font-weight:500;color:#B45309">Pause</span>' + (c.who === "REPEAT" ? "" : '<span style="margin-left:auto;font-size:12px;color:#668091">' + (c.who === "ALL" ? (c.display ? "On my store" : "Hidden") : c.display ? "Added automatically" : "Code only") + '</span>' + sw(c.display, "cp", "Show " + c.code + " on my storefront")) + '</div>' + lp +
      '<div class="ln"><span style="font-size:12px;font-weight:500;color:#DC3F3F">Delete</span></div></div></div>';
  }
  function okForm() { var f = st.form; return /^[A-Z0-9]{3,12}$/.test(f.code) && f.channel === "custom" && !!f.start && (f.noEnd || f.end >= f.start && f.end >= TODAY); }
  function badDates() { var f = st.form; return !f.noEnd && f.start && f.end && (f.end < f.start || f.end < TODAY); }
  function createForm() {
    var f = st.form, who = [["ALL", "All customers", "Every customer can use it."], ["FIRST_TIME", "First-time", "Only for a customer's first order from your store. It can be used along with one All customers coupon."], ["REPEAT", "Repeat", "Only for customers who have ordered from your store before. They type the code in the cart, so share it with them."]];
    function tabs(l, on, k) { return '<div class="tg" role="radiogroup">' + l.map(function (x) { return '<button type="button" role="radio" aria-checked="' + (x[0] === on) + '" data-' + k + '="' + x[0] + '">' + x[1] + '</button>'; }).join("") + '</div>'; }
    return head("Discounts & Coupons", 'data-act="list"') + '<div class="cw cf" id="cform">' +
      '<div><b>How much off?</b><div class="pct"><button type="button" data-pc="-1" aria-label="Less">−</button><span>' + f.percent + '<small>%</small></span><button type="button" data-pc="1" aria-label="More">+</button></div><div class="tip">Coupons max out at 10% — this keeps your margin healthy.</div><small>On a ₹320 saree at 25% margin, a ' + f.percent + '% coupon leaves you ≈' + (25 - f.percent) + '% margin.</small></div>' +
      '<div><b>Coupon code</b><input class="inp mono" id="ccode" maxlength="12" placeholder="WINTER10" autocomplete="off" aria-label="Coupon code" value="' + f.code + '"><small>3–12 letters or numbers.</small></div>' +
      '<div><b>Who is it for?</b>' + tabs(who, f.who, "who") + '<small>' + who.filter(function (w) { return w[0] === f.who; })[0][2] + (f.who === "ALL" ? "" : " No landing page for this type.") + '</small></div>' +
      '<div><b>When does it run?</b>' + (f.who === "ALL" ? tabs([["festival", "Festival"], ["custom", "Custom dates"]], f.channel, "ch") : '<div class="r2"><span>No end date</span>' + sw(f.noEnd, "noend", "No end date") + '</div>') +
        (f.channel === "festival" ? '<div class="tip" style="margin-top:10px">A festival coupon gets the festival page, not this one. Pick Custom dates to try this demo.</div>' : '<div class="dt"><label>Starts<input class="inp" type="date" id="cs" min="' + TODAY + '" value="' + f.start + '"></label>' + (f.noEnd ? "" : '<label>Ends<input class="inp" type="date" id="ce" min="' + TODAY + '" value="' + f.end + '"></label>') + '</div>') +
        '<small class="err" id="derr"' + (badDates() ? "" : " hidden") + '>End date must be on/after the start date and not in the past.</small></div>' +
      '<div class="gb">Usage: <b>Once per customer</b>.</div>' +
      (f.who === "REPEAT" ? "" : '<div class="bx"><div><b>' + (f.who === "ALL" ? "Show on my storefront" : "Add automatically in cart") + '</b><small>' + (!f.display ? "Hidden from shoppers. The code still works if you share it with someone." : f.who === "ALL" ? "Shoppers see this code on your store and it applies automatically." : "First-time customers get it in their cart without typing the code.") + '</small></div>' + sw(f.display, "form", "Show this coupon on the storefront") + '</div>') +
      '<button type="button" class="pbtn wide" id="cgo" data-act="create"' + (okForm() ? "" : " disabled") + '>Create coupon</button></div>';
  }
  function pageSheet() {
    var f = st.pf, h = hueOf(f.color);
    return sheet(st.pg ? "Page details" : "Create landing page", '<p style="margin:0;font-size:13px;font-weight:400;color:#545A70">Leave the title empty to use the grey suggestion.</p>' +
      '<label class="fld"><span>Title</span><input id="pt" maxlength="40" placeholder="Satish\'s Picks" value="' + esc(f.title) + '"><small class="cnt" id="ptc">' + f.title.length + '/40</small></label>' +
      '<label class="fld"><span>Subtitle (optional)</span><input id="ps" maxlength="80" placeholder="For example: Warm weaves for winter weddings" value="' + esc(f.sub) + '"><small class="cnt" id="psc">' + f.sub.length + '/80</small></label>' +
      '<div class="fld"><span class="hul">Banner colour <b class="hun">' + h[0] + '</b><small class="swp">Swipe for more →</small></span><div class="hues" role="radiogroup" aria-label="Banner colour">' + HUES.map(function (x) { return '<button type="button" class="hu" role="radio" data-hue="' + x[1] + '" aria-checked="' + (x === h) + '" aria-label="' + x[0] + '" style="--bg:' + x[1] + ';--acc:' + x[2] + '"><i></i><b>' + st.cp.percent + '%</b><small>' + x[0] + '</small></button>'; }).join("") + '</div></div>' +
      '<div class="fld ro"><span>Page link</span><b>thecraftsarchive.com/' + st.cp.code.toLowerCase() + '</b></div><button type="button" class="pbtn" style="flex:none" data-act="mkok">' + (st.pg ? "Save details" : "Next: choose pieces") + '</button>');
  }
  function sheet(t, body) { return '<div class="scrim" data-act="shut"></div><div class="sheet" role="dialog" aria-modal="true" aria-label="' + t + '"><div class="bar"></div><div class="hd"><h3>' + t + '</h3></div>' + body + '</div>'; }
  function askSheet() {
    return sheet("Choose a category", '<div class="lst">' + ORDER.map(function (c) { var n = count(st.chosen, c); return '<button type="button" class="op" data-part="' + c + '"><span class="thumb" style="flex:none">' + photo(ITEMS[POOL[typesOf(c, POOL)[0]][0]], 120) + '</span><span><b>' + NAME[c] + '</b><small>' + (n ? n + " chosen" : "None chosen") + '</small></span>' + I.go + '</button>'; }).join("") + '</div><button type="button" class="pbtn" data-act="shut">Done</button>');
  }
  function leaveSheet() { return sheet("Save your changes?", '<p style="margin:0;font-size:14px;font-weight:400;color:#545A70">The pieces you changed are not saved yet.</p><div class="two-b"><button type="button" class="pbtn ol" style="flex:1" data-act="drop">Don\'t save</button><button type="button" class="pbtn" data-act="keep">Save</button></div>'); }
  // Leaving the pieces screen: unsaved changes are asked about first, never dropped silently.
  function leave(to) { if (st.mode === "edit" && dirty()) { st.leave = to; renderPartner(); } else go(to); }
  function saveNow() { st.chosen = norm(clone(st.d)); st.cat = st.part; st.type = st.draft.length ? ("bc".indexOf(st.lay) >= 0 && (FLAT[st.part] || st.part === "pre") ? st.part : st.key) : null; renderPhone(); }
  function acard(id, i) {
    var x = ITEMS[id];
    return '<div class="card' + (x.mid ? " mid" : "") + '" data-id="' + id + '"><div class="im" style="position:relative">' + photo(x, 340) + '</div><span class="num">' + (i + 1) + '</span><button type="button" class="grip" aria-label="Move ' + esc(x.name) + ', place ' + (i + 1) + '. Use the arrow keys.">' + DOTS + '</button><button type="button" class="rmx" style="color:#2C2C2C" data-rm="' + id + '" aria-label="Remove ' + esc(x.name) + '">' + I.x + '</button><div class="bd"><div class="n">' + esc(x.name) + '</div><div class="p">' + money(x.mrp) + '</div></div></div>';
  }
  // Search while choosing: every typed word must be in the name, type, colour or fabric.
  function found(ids) { var w = (st.find || "").toLowerCase().split(/\s+/).filter(Boolean); return ids.filter(function (id) { var x = ITEMS[id], t = [x.name, x.cat, [].concat(x.fam || []).map(cap).join(" "), x.fab || ""].join(" ").toLowerCase(); return w.every(function (z) { return t.indexOf(z) >= 0; }); }); }
  function findBox(all) { var n = all ? "all your pieces" : (st.key.split("|")[1] || NAME[st.part]).toLowerCase(); return '<div class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="find" type="text" autocomplete="off" placeholder="Search ' + esc(n) + '" aria-label="Search ' + esc(n) + '" value="' + esc(st.find || "") + '"><button type="button" data-act="nofind" aria-label="Clear search"' + (st.find ? "" : " hidden") + '>' + I.x + '</button></div>'; }
  function noHit() { return '<div class="zero"><b>No pieces found</b><span>Try another name, type, colour or fabric.</span></div>'; }
  function pickFilters() { return '<div class="cflt">' + chips({ id: st.key, ids: POOL[st.key] }, null, st.cf, mrpOf) + '</div>'; }
  function searching() { return !!(st.find || "").trim(); }
  // No search: the open type. Searching: the whole store, the open type first, each type under its name.
  function pickList() { var ks = [st.key]; if (searching()) ORDER.forEach(function (c) { typesOf(c, POOL).forEach(function (k) { if (k !== st.key) ks.push(k); }); }); return found([].concat.apply([], ks.map(function (k) { return POOL[k]; }))).filter(function (id) { return pass(id, st.cf, mrpOf); }); }
  function typeName(k) { var p = k.split("|"); return p[1] ? p[1] + (p[0] === "pre" ? " · Pre-order" : "") : NAME[p[0]]; }
  function pickGrid() {
    var l = pickList(), S = searching(), last = null, left = l.length - st.pn;
    if (!l.length) return empty(st.cf) ? noHit() : '<div class="zero"><b>No pieces found</b><button type="button" class="addtop" data-clr="1">Clear filters</button></div>';
    return '<div class="pgrid">' + l.slice(0, st.pn).map(function (id) { var k = keyOf(ITEMS[id]), h = S && k !== last ? '<h4 class="grp">' + esc(typeName(k)) + '<span>' + l.filter(function (z) { return keyOf(ITEMS[z]) === k; }).length + '</span></h4>' : ""; last = k; return h + pcard(id); }).join("") + '</div><div class="pgn"><span>Showing ' + Math.min(st.pn, l.length) + ' of ' + l.length + '</span>' + (left > 0 ? '<button type="button" data-act="pmore">Show ' + Math.min(PAGE, left) + ' more</button>' : "") + '</div>';
  }
  function addRows() { var l = found(POOL[st.key].filter(function (id) { return st.draft.indexOf(id) < 0; })); return l.length ? l.map(function (id) { var x = ITEMS[id]; return '<button type="button" class="op" data-add="' + id + '" aria-pressed="' + (st.adding.indexOf(id) >= 0) + '"><span class="thumb" style="flex:none">' + photo(x, 160) + '</span><span><b>' + esc(x.name) + '</b><small>' + money(x.mrp) + '</small></span><i class="cbx"></i></button>'; }).join("") : noHit(); }
  function pcard(id) {
    var x = ITEMS[id], i = (st.d[keyOf(x)] || []).indexOf(id);
    return '<button type="button" class="card pickc' + (x.mid ? " mid" : "") + '" data-tog="' + id + '" aria-pressed="' + (i >= 0) + '"><div class="im">' + photo(x, 340) + '<span class="tk">' + (i >= 0 ? i + 1 : "") + '</span></div><div class="bd"><div class="n">' + esc(x.name) + '</div><div class="p">' + money(x.mrp) + '</div></div></button>';
  }
  function dirty() { return JSON.stringify(norm(st.d)) !== JSON.stringify(norm(st.chosen)); }
  function norm(o) { var r = {}; Object.keys(o).sort().forEach(function (k) { if (o[k].length) r[k] = o[k]; }); return r; }
  function sorts() { return '<div class="qs one" role="group" aria-label="Sort">' + QUICK.map(function (s) { return '<button type="button" class="l-chip" data-q="' + s[0] + '" aria-pressed="' + (st.quick === s[0]) + '">' + s[1] + '</button>'; }).join("") + '</div>'; }
  function edit() {
    var ks = typesOf(st.part, POOL), n = st.draft.length, tot = count(st.d), arr = n > 0 && (st.flow === "2" || st.view === "order"), g;
    var h = head(NAME[st.part], 'data-act="back"') + (ks.length > 1 ? '<div class="ty" role="group" aria-label="Types">' + ks.map(function (k) { var m = (st.d[k] || []).length; return '<button type="button" data-key="' + esc(k) + '" aria-pressed="' + (k === st.key) + '">' + esc(k.split("|")[1]) + (m ? " · " + m : "") + '</button>'; }).join("") + '</div>' : "");
    if (st.flow === "1") {
      h += '<div class="seg"><button type="button" data-view="pick" aria-pressed="' + !arr + '">Choose</button><button type="button" data-view="order" aria-pressed="' + arr + '"' + (n ? "" : " disabled") + '>Arrange' + (n ? " · " + n : "") + '</button></div>';
      g = arr ? sorts() + '<div class="pscroll arr" id="pscroll"><div class="pgrid">' + st.draft.map(acard).join("") + '</div></div>'
        : findBox(true) + pickFilters() + '<p class="line1">Select pieces for your landing page<b>' + (count(st.d) || "None") + ' selected</b></p><div class="pscroll" id="pscroll">' + pickGrid() + '</div>';
    } else {
      g = n ? '<div class="tools"><button type="button" class="addtop" data-act="add"' + (n === POOL[st.key].length ? " disabled" : "") + '>' + I.plus + 'Add pieces</button></div>' + sorts() + '<div class="pscroll arr" id="pscroll"><div class="pgrid">' + st.draft.map(acard).join("") + '</div></div>'
        : '<div class="pscroll" id="pscroll"><div class="zero"><b>No pieces chosen yet</b><button type="button" class="addtop" data-act="add">' + I.plus + 'Add pieces</button></div></div>';
    }
    return h + g + '<div class="pbar"><button type="button" class="pbtn ol" data-act="back">' + (dirty() ? "Cancel" : "Back") + '</button><button type="button" class="pbtn" data-act="save"' + (dirty() ? "" : " disabled") + '>Save' + (tot ? " · " + tot : "") + '</button></div>';
  }
  function addSheet() {
    var k = st.adding.length;
    return sheet("Add " + (st.key.split("|")[1] || NAME[st.part]).toLowerCase(), findBox() + '<div class="lst">' + addRows() + '</div><button type="button" class="pbtn" data-act="addok"' + (k ? "" : " disabled") + '>' + (k ? "Add " + k + (k === 1 ? " piece" : " pieces") : "Select pieces") + '</button>');
  }
  function renderPartner() {
    var P = $("#partner"), keep = function (s) { var e = $(s); return e ? [e.scrollTop, e.scrollLeft] : [0, 0]; }, a = keep("#pscroll"), t = keep("#partner .ty"), l = keep("#partner .lst"), q = keep("#partner .qs"), cf = keep("#cform"), hu = keep("#partner .hues"), fr = keep("#partner .flt .row"), fb = keep("#partner .fbody");
    P.innerHTML = (st.mode === "edit" ? edit() : st.mode === "new" ? createForm() : coupons()) + (st.mode === "mk" ? pageSheet() : st.mode === "ask" ? askSheet() : st.leave ? leaveSheet() : st.adding ? addSheet() : st.cs ? sheetHtml(st.cs, POOL[st.key], mrpOf) : "") + '<div class="snack" id="snack" role="status"></div>';
    [["#pscroll", a], ["#partner .ty", t], ["#partner .lst", l], ["#partner .qs", q], ["#cform", cf], ["#partner .hues", hu], ["#partner .flt .row", fr], ["#partner .fbody", fb]].forEach(function (z) { var e = $(z[0]); if (e) { e.scrollTop = z[1][0]; e.scrollLeft = z[1][1]; } });
    $$("#tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.mode === ({ "new": "home", ask: "edit" }[st.mode] || st.mode)); });
  }
  var snackT;
  function snack(m) { var s = $("#snack"); s.innerHTML = '<div><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor"/><path d="M7.5 12.5l3 3 6-6.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + m + '</span></div>'; s.className = "snack on"; clearTimeout(snackT); snackT = setTimeout(function () { s.classList.remove("on"); }, 4000); }
  function openType(k) { st.key = k; st.draft = st.d[k] = st.d[k] || []; st.quick = null; st.find = ""; st.pn = PAGE; st.cf = {}; st.cs = null; if (!st.draft.length) st.view = "pick"; }
  function open(c) { st.part = c; st.mode = "edit"; st.d = clone(st.chosen); st.view = "pick"; openType(typesOf(c, POOL)[0]); renderPartner(); $("#pscroll").scrollTop = 0; panel(); }
  function go(m) { st.mode = m; st.adding = null; st.leave = st.cs = null; if (m === "mk") st.pf = clone({ title: "", sub: "", color: HUES[0][1] }), st.pg && (st.pf = clone(st.pg)); renderPartner(); panel(); }
  $("#partner").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-act],[data-pc],[data-who],[data-ch],[data-sw],[data-hue],[data-part],[data-key],[data-view],[data-tog],[data-rm],[data-q],[data-add],[data-fs],[data-x],[data-z],[data-rmf],[data-clr]"); if (!b || b.disabled) return; var d = b.dataset, i;
    if (d.fs) { st.cs = { k: d.fs, f: clone(st.cf) }; renderPartner(); return; }
    if (d.z) { setZ(st.cs, d); renderPartner(); return; }
    if (d.x === "clear") { clearF(st.cs); renderPartner(); return; }
    if (d.x) { if (d.x === "ok") { st.cf = st.cs.f; st.pn = PAGE; } st.cs = null; renderPartner(); if (d.x === "ok") $("#pscroll").scrollTop = 0; return; }
    if (d.rmf) { dropF(st.cf, d); st.pn = PAGE; renderPartner(); return; }
    if (d.clr) { st.cf = {}; renderPartner(); return; }
    if (d.pc) { st.form.percent = Math.max(1, Math.min(10, st.form.percent + +d.pc)); renderPartner(); return; }
    if (d.who) { var all = d.who === "ALL"; st.form.who = d.who; st.form.channel = "custom"; st.form.noEnd = !all; if (!all && !st.form.start) st.form.start = TODAY; renderPartner(); return; }
    if (d.ch) { st.form.channel = d.ch; renderPartner(); return; }
    if (d.sw) { if (d.sw === "noend") st.form.noEnd = !st.form.noEnd; else { var o = d.sw === "cp" ? st.cp : st.form; o.display = !o.display; } renderPartner(); return; }
    if (d.hue) { st.pf.color = d.hue; renderPartner(); return; }
    if (d.act === "new") { st.form = newForm(); go("new"); $("#cform").scrollTop = 0; return; }
    if (d.act === "list") { go("home"); return; }
    if (d.act === "create") { var f = st.form; setCoupon({ code: f.code, percent: f.percent, who: f.who, start: f.start, end: f.noEnd ? "" : f.end, display: f.display }); st.pg = null; st.chosen = {}; st.f = {}; st.more = {}; st.own = true; renderPhone(); go("home"); snack("Coupon " + f.code + " created"); return; }
    if (d.act === "mk") { go("mk"); return; }
    if (d.act === "mkok") { var first = !st.pg; st.pg = { title: caps(st.pf.title.trim()), sub: st.pf.sub.trim(), color: st.pf.color }; st.own = true; renderPhone(); $("#page").scrollTop = 0; go(first ? "ask" : "home"); if (!first) snack("Details saved."); return; }
    if (d.part) return open(d.part);
    if (d.key) { openType(d.key); renderPartner(); $("#pscroll").scrollTop = 0; return; }
    if (d.view) { st.view = d.view; renderPartner(); $("#pscroll").scrollTop = 0; return; }
    if (d.tog) { var tk = keyOf(ITEMS[d.tog]), tl = st.d[tk] = st.d[tk] || []; i = tl.indexOf(d.tog); if (i < 0) tl.push(d.tog); else tl.splice(i, 1); renderPartner(); return; }
    if (d.rm) { st.draft.splice(st.draft.indexOf(d.rm), 1); if (!st.draft.length) st.view = "pick"; renderPartner(); return; }
    if (d.q) { var s = QUICK.filter(function (x) { return x[0] === d.q; })[0]; st.quick = s[0]; st.draft.sort(function (x, y) { return s[2](ITEMS[x], ITEMS[y]); }); renderPartner(); return; }
    if (d.add) { i = st.adding.indexOf(d.add); if (i < 0) st.adding.push(d.add); else st.adding.splice(i, 1); renderPartner(); return; }
    if (d.act === "ask") go("ask");
    if (d.act === "home") go("home");
    if (d.act === "back") leave("ask");
    if (d.act === "drop") go(st.leave);
    if (d.act === "keep") { var to = st.leave; saveNow(); go(to); snack("Saved. Shoppers see it now."); }
    if (d.act === "shut") { if (st.leave) { st.leave = null; renderPartner(); } else if (st.adding) { st.adding = null; renderPartner(); } else go("home"); }
    if (d.act === "pmore") { st.pn += PAGE; renderPartner(); return; }
    if (d.act === "nofind") { st.find = ""; st.pn = PAGE; renderPartner(); $("#find").focus(); return; }
    if (d.act === "add") { st.find = ""; st.adding = []; renderPartner(); }
    if (d.act === "addok") { st.adding.forEach(function (id) { st.draft.push(id); }); st.adding = null; st.quick = null; renderPartner(); }
    if (d.act === "save") { saveNow(); renderPartner(); snack("Saved. Shoppers see it now."); }
  });
  $("#partner").addEventListener("input", function (ev) {
    var t = ev.target, v = t.value;
    if (t.id === "fmin" || t.id === "fmax") { st.cs.f[t.id === "fmin" ? "min" : "max"] = v === "" ? null : Number(v); var m = POOL[st.key].filter(function (id) { return pass(id, st.cs.f, mrpOf); }).length; $("#partner .go").textContent = "Show " + m + (m === 1 ? " piece" : " pieces"); return; }
    if (t.id === "find") { st.find = v; st.pn = PAGE; t.nextElementSibling.hidden = !v; var box = $(st.adding ? "#partner .lst" : "#pscroll"); box.innerHTML = st.adding ? addRows() : pickGrid(); box.scrollTop = 0; return; }
    if (t.id === "pt" || t.id === "ps") { if (t.id === "pt" && !ev.isComposing && caps(v) !== v) { var at = t.selectionStart; v = t.value = caps(v); t.setSelectionRange(at, at); } st.pf[t.id === "pt" ? "title" : "sub"] = v; $("#" + t.id + "c").textContent = v.length + (t.id === "pt" ? "/40" : "/80"); return; }
    if (t.id === "ccode") { t.value = st.form.code = v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12); }
    else if (t.id === "cs") st.form.start = v; else if (t.id === "ce") st.form.end = v; else return;
    $("#cgo").disabled = !okForm(); $("#derr").hidden = !badDates();
  });
  function doSwap(a, b) { var i = st.draft.indexOf(a), j = st.draft.indexOf(b); if (i < 0 || j < 0) return; st.draft[i] = b; st.draft[j] = a; st.quick = null; renderPartner(); [a, b].forEach(function (id) { $('#pscroll [data-id="' + id + '"]').classList.add("flash"); }); }

  // ── Panel ──
  function panel() {
    $$("[data-opt]").forEach(function (g) { [].forEach.call(g.children, function (b) { var on = st[g.dataset.opt] === b.dataset.v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); }); });
    var q = "?lay=" + st.lay + "&flow=" + st.flow + "&hero=" + st.hero + "&end=" + st.end + (st.cp && !st.own ? "&sample" : "") + (st.own || st.mode === "home" || st.mode === "new" ? "" : "&mode=" + st.mode + "&part=" + st.part);
    $("#link").value = location.href.split("?")[0].split("#")[0] + q;
    try { history.replaceState(null, "", q + (document.body.classList.contains("hidepanel") ? "&hidepanel" : "")); } catch (e) {}
  }
  function fill(on) { setCoupon(on ? clone(DEMO) : null); st.pg = on ? { title: "Winter Picks", sub: "", color: HUES[0][1] } : null; st.own = false; st.chosen = on ? clone(SAMPLE) : {}; st.f = {}; st.more = {}; st.cat = st.type = st.sheet = null; renderSheet(); $("#page").scrollTop = 0; renderPhone(); go("home"); }
  $$("[data-opt]").forEach(function (g) { g.addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; var o = g.dataset.opt; st[o] = b.dataset.v; st.adding = null; if (o === "lay") { st.type = st.sheet = st.open = null; st.f = {}; st.more = {}; renderSheet(); $("#page").scrollTop = 0; } renderPhone(); if (o === "flow") { st.view = "pick"; renderPartner(); } panel(); }); });
  $("#again").onclick = function () { st.visit++; $("#page").scrollTop = 0; renderPhone(); };
  $("#sample").onclick = function () { fill(true); }; $("#fresh").onclick = function () { fill(false); };
  $("#tabs").addEventListener("click", function (ev) { var b = ev.target.closest("button"); if (!b) return; var m = b.dataset.mode; if (m !== "home" && !st.cp) { go("home"); snack("Create a coupon first"); return; } if (m !== "home" && st.cp.who !== "ALL") { go("home"); snack("This coupon has no landing page"); return; } if (m === "edit" && !st.pg) { go("mk"); snack("Create the page first"); return; } if (m === "edit") { if (st.mode !== "edit") open(st.part); } else leave(m); });
  $("#copy").onclick = function () { $("#link").select(); try { navigator.clipboard.writeText($("#link").value).then(function () { $("#copy").textContent = "Copied"; setTimeout(function () { $("#copy").textContent = "Copy"; }, 1500); }, function () {}); } catch (e) {} };
  addEventListener("keydown", function (ev) { if (ev.key !== "Escape") return; if (st.mode === "mk") { go("home"); return; } if (st.sheet) { st.sheet = null; renderSheet(); } else if (st.leave) { st.leave = null; renderPartner(); } else if (st.cs) { st.cs = null; renderPartner(); } else if (st.adding) { st.adding = null; renderPartner(); } else if (st.mode === "edit") leave("ask"); else if (st.mode === "ask") go("home"); });
