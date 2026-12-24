from playwright.sync_api import sync_playwright
from test_browser_util import launch_browser, standalone_html

with sync_playwright() as p:
    b = launch_browser(p)
    page = b.new_page(viewport={'width': 390, 'height': 844})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(standalone_html())
    page.locator('#installApp').click()
    assert page.locator('#installHelp').is_visible()
    page.locator('#installHelp button').click()
    for sample in ['yoga', 'english', 'story', 'research']:
        page.locator('#helpApp').click()
        page.locator('#sampleType').select_option(sample)
        page.locator('#sampleAdd').click()
        page.locator('[data-tab=chapters]').click()
        assert page.locator('#content').inner_text().strip()
        assert page.evaluate('() => document.documentElement.scrollWidth <= innerWidth')
    assert page.locator('#projects button').count() == 4
    assert not errors, errors
    b.close()
    print('PASS: four sample projects, installation help, 390px editor layout')
