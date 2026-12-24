from pathlib import Path
from playwright.sync_api import sync_playwright
from test_browser_util import launch_browser, standalone_html

with sync_playwright() as p:
    b = launch_browser(p)
    page = b.new_page(viewport={'width': 390, 'height': 844}, accept_downloads=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(standalone_html())
    page.locator('#helpApp').click()
    page.locator('#guideOpen').click()
    assert page.locator('#guideList button').count() == 13
    page.locator('#guideDone').click()
    assert '1 / 13' in page.locator('#guideProgress').inner_text()
    page.locator('#guideSearch').fill('कवर')
    assert 0 < page.locator('#guideList button').count() < 13
    page.locator('#guideSearch').fill('')
    page.locator('#guideNext').click()
    assert 'नई किताब' in page.locator('#guideLesson').inner_text()
    assert page.locator('#guideGo').is_disabled()
    with page.expect_download() as d:
        page.locator('#guideDownload').click()
    assert 'User_Guide' in d.value.suggested_filename
    assert 'शिक्षा और प्रश्नपत्र स्टूडियो' in Path(d.value.path()).read_text(encoding='utf-8')
    page.locator('#guideClose').click()
    page.locator('#helpApp').click()
    page.locator('#sampleType').select_option('english')
    page.locator('#sampleAdd').click()
    page.locator('#helpApp').click()
    page.locator('#guideOpen').click()
    assert page.locator('#guideGo').is_enabled()
    page.locator('#guideGo').click()
    assert page.locator('#details').is_visible()
    assert not errors, errors
    b.close()
    print('PASS: 13 lessons, search, completion, navigation, download and sample module link at 390px')
