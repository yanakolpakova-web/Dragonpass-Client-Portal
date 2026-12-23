"""Build the before/after page.

    python3 migration/build-compare.py <after-dir> "<what changed in this pass>"

Reads both screenshot sets, measures each pair, and writes migration/compare.html.
A screen counts as changed above NOISE, which is set from the control run in D27:
the same code shot twice differs on about five screens by up to a few hundred
pixels, so anything under that says nothing.
"""
import subprocess, sys, os, json, tempfile

NOISE = 2000
W, H, BPP = 2880, 1800, 3
NAMES = {
 '01-analytics-overview':'Analytics','02-orders':'Orders','03-benefits-usage':'Benefits Usage',
 '04-benefit-activation':'Benefit Activation','05-settings-general':'Settings · General',
 '06-settings-plan':'Settings · Plan','07-settings-team':'Settings · Team',
 '08-settings-roles':'Settings · Roles','09-settings-channels':'Settings · Channels',
 '10-settings-modules':'Settings · Product Modules','11-settings-developers':'Settings · Developers',
 '12-settings-exports':'Settings · Exports','13-dev-docs':'Dev Docs','14-dashboard-builder':'Конструктор дашборда',
 '15-rail-collapsed':'Рейка згорнута','16-account-menu':'Меню акаунта','17-topbar-scope-menu':'Меню проєктів',
 '18-dashboard-actions-menu':'Меню дашборда','19-daterange-open':'Вибір періоду',
 '20-export-options-modal':'Пейволл — Export із меню','21-test-mode':'Тестовий режим',
 '22-orders-detail-panel':'Orders — панель замовлення','23-orders-filter-open':'Orders — фільтр відкрито',
 '24-team-invite-modal':'Запрошення в команду','25-paywall-modal':'Пейволл — із картки',
}

def decode(p, out):
    subprocess.run(['sips','-s','format','tiff','-s','formatOptions','none',p,'--out',out],
                   capture_output=True, check=True)
    return open(out,'rb').read()

def measure(a_dir, b_dir):
    tmp = tempfile.mkdtemp(); ta, tb = tmp+'/a.tiff', tmp+'/b.tiff'
    out = {}
    for n in sorted(os.listdir(a_dir)):
        if not n.endswith('.png'): continue
        a, b = decode(os.path.join(a_dir,n), ta), decode(os.path.join(b_dir,n), tb)
        if a == b:
            out[n] = {'count': 0, 'box': None}; continue
        off = len(a) - W*H*BPP
        xs, ys, cnt = [], [], 0
        for y in range(H):
            s = off + y*W*BPP
            ra, rb = a[s:s+W*BPP], b[s:s+W*BPP]
            if ra == rb: continue
            for x in range(W):
                if ra[x*BPP:x*BPP+BPP] != rb[x*BPP:x*BPP+BPP]:
                    cnt += 1; xs.append(x); ys.append(y)
        out[n] = {'count': cnt, 'box': [min(xs),min(ys),max(xs),max(ys)] if xs else None}
    return out

def build(after_dir, headline, diffs):
    rel = os.path.relpath(after_dir, 'migration')
    cards = []
    for k in sorted(diffs):
        stem, v = k[:-4], diffs[k]
        changed = v['count'] > NOISE
        box = ''
        if changed and v['box']:
            x0,y0,x1,y1 = v['box']
            w, h = (x1-x0)/W*100, (y1-y0)/H*100
            if w*h/100 <= 35:   # a box round the whole frame says nothing
                box = (f'<div class="box" style="left:{x0/W*100:.2f}%;top:{y0/H*100:.2f}%;'
                       f'width:{w:.2f}%;height:{h:.2f}%"></div>')
        tag = ('<span class="t t-ch">змінилось</span>' if changed
               else '<span class="t t-ok">без змін</span>')
        note = headline if changed else 'Нічого не змінилось. Різниця нижча за власний шум знімальника.'
        cards.append(f'''
<section class="card" data-changed="{str(changed).lower()}">
  <header><h2>{NAMES.get(stem, stem)}</h2>{tag}
    <span class="meta">{v['count']:,} пікселів із 5 184 000</span></header>
  <p class="note">{note}</p>
  <div class="cmp">
    <img class="after" src="{rel}/{k}" alt="після">
    <div class="clip"><img src="before/{k}" alt="до"></div>
    {box}<div class="handle"></div>
    <span class="lbl lbl-l">до Ant</span><span class="lbl lbl-r">зараз</span>
  </div>
</section>''')
    n_ch = sum(1 for v in diffs.values() if v['count'] > NOISE)
    tpl = open('migration/compare-template.html').read()
    open('migration/compare.html','w').write(
        tpl.replace('{{CARDS}}', ''.join(cards)).replace('{{N_CHANGED}}', str(n_ch)))
    print(f'compare.html: {len(diffs)} screens, {n_ch} changed')

if __name__ == '__main__':
    after = sys.argv[1]
    headline = sys.argv[2]
    build(after, headline, measure('migration/baseline/before', after))
