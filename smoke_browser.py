from playwright.sync_api import sync_playwright
from test_browser_util import launch_browser, standalone_html

with sync_playwright() as p:
    browser = launch_browser(p)
    page = browser.new_page(viewport={'width': 800, 'height': 1000})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(standalone_html())
    page.locator('#new').click(timeout=6000)
    page.locator('#newTitle').fill('योग परीक्षण')
    page.locator('button[value=create]').click()
    page.locator('[data-tab=chapters]').click()
    page.locator('#chapterName').fill('परिचय')
    page.locator('#addChapter').click()
    page.locator('#content').fill('योग का नियमित अभ्यास करें।')
    page.locator('#cstatus').select_option('Approved')
    page.locator('[data-tab=quality]').click()
    assert '0 blockers' in page.locator('#q_stats').inner_text()
    page.locator('#q_generate').click()
    assert 'योग' in page.locator('#q_prompt').input_value()
    for box in page.locator('#q_checks input').all():
        box.check()
    page.on('dialog', lambda d: d.accept())
    page.locator('#q_approve').click()
    assert 'Approved by user' in page.locator('#q_state').inner_text()
    with page.expect_download() as d:
        page.locator('#q_export').click()
    assert d.value.suggested_filename == 'editorial-review.txt'
    page.locator('[data-tab=chapters]').click()
    page.locator('#content').fill('नया पाठ')
    page.locator('[data-tab=quality]').click()
    assert '0%' in page.locator('#q_stats').inner_text()
    assert page.locator('#q_approve').is_disabled()
    assert not errors, errors
    browser.close()
    print('Chromium smoke passed: creation, editor, local scan, prompt, checklist, approval, report, invalidation')
