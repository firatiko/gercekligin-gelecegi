"""Tarayıcı duman testi: derlenmiş tek HTML dosyasını başsız Chromium'da açar.

Kullanım:
    pip install playwright && python -m playwright install chromium
    python3 test/ui_smoke.py [dosya.html]        # varsayılan: dist/triptofan-super-isima.html

İsteğe bağlı: CHROME=/yol/chrome (Playwright'ın kendi Chromium'u yerine), SHOTS=klasör (ekran görüntüleri).
Denetler: yolculuğun 6 seviyesi açılıyor; dimerde fiziğin hesabı çalışıyor; laboratuvar sonuç üretiyor;
uyarım tamamen söndüğünde göstergede NaN yok; dönüş düğmesi yalnızca tr/en ile görünüyor; sayfa hatası yok.
"""
import asyncio
import os
import sys
from pathlib import Path

from playwright.async_api import async_playwright

HTML = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'dist' / 'triptofan-super-isima.html'
URL = HTML.as_uri()
SHOTS = os.environ.get('SHOTS')
fails = []


def check(cond, msg):
    print(('  ok   ' if cond else '  HATA ') + msg)
    if not cond:
        fails.append(msg)


async def wait_until(pg, js, timeout=60000):
    await pg.wait_for_function(js, timeout=timeout, polling=250)


async def main():
    async with async_playwright() as p:
        kw = {'args': ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']}
        if os.environ.get('CHROME'):
            kw['executable_path'] = os.environ['CHROME']
        b = await p.chromium.launch(**kw)
        errs = []

        async def page(url, **opts):
            pg = await b.new_page(viewport={'width': 1366, 'height': 820}, locale='tr-TR', **opts)
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(url)
            return pg

        print('Yolculuk')
        pg = await page(URL + '?debug')
        await wait_until(pg, '() => window.__journey && window.__journey.level() === 0 && !window.__journey.busy()')
        for i in range(6):
            await pg.evaluate(f'() => window.__journey.show({i})')
            await wait_until(pg, f'() => window.__journey.level() === {i}')
            await pg.wait_for_timeout(1200)
            title = await pg.inner_text('.jc-head h2')
            check(bool(title.strip()), f'seviye {i}: {title.strip()}')
            if SHOTS:
                await pg.screenshot(path=os.path.join(SHOTS, f'seviye{i}.png'))
        # Dimer: 8 triptofanın gerçek hesabı, uyarım bir süre sonra yayılmış olmalı
        await pg.wait_for_function('() => { const I = window.__journey.inst(); return I && I.trpPos && I.trpPos.length === 8; }')
        await pg.wait_for_timeout(6000)
        check(await pg.evaluate("() => !!document.querySelector('#jcExtra canvas')"), 'dimer grafikleri çiziliyor')
        await pg.click('#btnJLab')
        await pg.wait_for_timeout(800)
        check(not await pg.evaluate('() => window.__journey.isOpen()'), 'laboratuvara geçiş')
        await pg.close()

        print('Laboratuvar')
        pg = await page(URL + '#lab')
        await wait_until(pg, "() => document.querySelectorAll('#pane-claims .claim').length >= 6", 90000)
        check(True, 'iddia kartları oluştu')
        await pg.check('input[name=exc][value=bright]')
        await pg.wait_for_timeout(500)
        await pg.select_option('#selMode', 'log')
        await pg.evaluate("() => { const r = document.getElementById('rngTime'); r.value = r.max; r.dispatchEvent(new Event('input', { bubbles: true })); }")
        await pg.wait_for_timeout(1500)
        hud = await pg.inner_text('#hud')
        check('NaN' not in hud, 'uyarım söndüğünde göstergede NaN yok')
        await pg.click('#btnLang')
        await pg.wait_for_timeout(400)
        check('Tryptophan' in await pg.inner_text('header'), 'İngilizceye geçiş')
        await pg.close()

        print('Platforma dönüş bağlantısı')
        pg = await page(URL + '?back=tr#lab')
        await pg.wait_for_timeout(1500)
        href = await pg.get_attribute('#btnBackPlatform', 'href')
        check(await pg.is_visible('#btnBackPlatform') and href.endswith('index.html'), f'back=tr → {href}')
        await pg.close()
        pg = await page(URL + '?back=/%5Cexample.com#lab')
        await pg.wait_for_timeout(1500)
        check(not await pg.is_visible('#btnBackPlatform'), 'yabancı dönüş adresi reddedildi')
        await pg.close()

        check(not errs, f'sayfa hatası yok {errs[:3] if errs else ""}')
        await b.close()
    print('BAŞARILI' if not fails else f'{len(fails)} HATA')
    sys.exit(1 if fails else 0)


asyncio.run(main())
