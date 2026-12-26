  var U = new URLSearchParams(location.search);
  document.body.classList.toggle("hidepanel", U.has("hidepanel"));
  [["lay", "abcdefg"], ["flow", "12"]].forEach(function (o) { var v = U.get(o[0]); if (v && v.length === 1 && o[1].indexOf(v) >= 0) st[o[0]] = v; });
  if (U.get("hero") === "short") st.hero = "short"; if (U.get("end") === "off") st.end = "off";
  if (U.has("sample")) fill(true);
  if (NAME[U.get("part")]) st.part = U.get("part");
  var M = st.cp && U.get("mode"); renderPhone(); if (M === "edit") open(st.part); else go(M === "ask" || M === "mk" ? M : "home");
})();
