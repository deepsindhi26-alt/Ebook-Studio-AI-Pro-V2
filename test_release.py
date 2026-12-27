from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, sys, time, urllib.request
from test_browser_util import launch_browser

root = Path(__file__).parent
server = subprocess.Popen([sys.executable, str(root / 'server.py')], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    for _ in range(30):
        try:
            urllib.request.urlopen('http://127.0.0.1:8765/', timeout=1).close()
            break
        except OSError:
            time.sleep(0.2)
    else:
        raise RuntimeError('Local server unavailable')
    with sync_playwright() as p:
        b = launch_browser(p)
        ctx = b.new_context(viewport={'width': 768, 'height': 1024})
        page = ctx.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:8765/')
        page.wait_for_function("() => document.querySelector('#storage').textContent==='IndexedDB'")
        page.locator('#helpApp').click()
        page.locator('#sampleAdd').click()
        page.wait_for_function("() => document.querySelector('#saveState').textContent.includes('Saved locally')")
        page.reload()
        page.wait_for_function("() => document.querySelector('#projects').textContent.includes('Sample')")
        page.locator('#projects button').first.click()
        page.locator('[data-tab=chapters]').click()
        assert 'योग' in page.locator('#content').inner_text()
        page.wait_for_function('() => navigator.serviceWorker && navigator.serviceWorker.controller !== null', timeout=15000)
        ctx.set_offline(True)
        page.reload()
        page.wait_for_function("() => document.querySelector('#projects').textContent.includes('Sample')")
        ctx.set_offline(False)
        page.set_viewport_size({'width': 390, 'height': 844})
        assert page.evaluate('() => document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        b.close()
        print('PASS: localhost, IndexedDB persistence, sample, service worker offline reload, narrow viewport')
finally:
    server.terminate()
    server.wait(timeout=5)
