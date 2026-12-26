# Builds index.html from the first demo's look and sample pieces plus the v2 parts. Run: python3 _build.py
import os,re
h=os.path.dirname(os.path.abspath(__file__)); o=os.path.join(h,'..','custom-landing')
rd=lambda p:open(p,encoding='utf-8').read()
page=rd(o+'/index.html'); css=page[page.index('<style>')+7:page.index('</style>')].replace('url("Marcellus','url("../custom-landing/Marcellus')
app=rd(o+'/_app.js')
def cut(a,b):
    i=app.index(a); return app[i:app.index(b,i)]
data=app[:app.index('  ITEMS.y9.later = true;')]+'  ITEMS.y9.later = true;\n  var OFF = 15;\n'
data=data.replace('return /^f_/.test(p) ? p :','return /^f_/.test(p) ? "../custom-landing/" + p :')
js=data+cut('  function shopPrice','  function famsOf')+cut('  function catOf','  // The creator picks which')+cut('  var QUICK','  var PICKS')+cut('  var HUES','  function theme(')+cut('  function svg(','  var KITES')+cut('  var TINT','  // ── Shopper phone')+cut('  function tile(','  // "Shop the palette"')+rd(h+'/_art.js')+rd(h+'/_more.js')+rd(h+'/_v2.js')+cut('  // ── Drag:','  var U = new')+rd(h+'/_tail.js')
open(h+'/index.html','w',encoding='utf-8').write('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>Custom Landing Page: New Design</title>\n<style>'+css+rd(h+'/_v2.css')+'</style>\n</head>\n<body>\n'+rd(h+'/_body.html')+'<script>\n'+js+'</script>\n</body>\n</html>\n')
open('/tmp/v2.js','w').write(js)
