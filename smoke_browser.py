from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':800,'height':1000}); errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content((Path(__file__).parent.parent/'Ebook_Studio_AI_Pro_Phase11.html').read_text())
    page.locator('#new').click(timeout=6000);page.locator('#newTitle').fill('योग परीक्षण');page.locator('button[value=create]').click()
    page.locator('[data-tab=chapters]').click();page.locator('#chapterName').fill('परिचय');page.locator('#addChapter').click();page.locator('#content').fill('योग का नियमित अभ्यास करें।');page.locator('#cstatus').select_option('Approved')
    page.locator('[data-tab=quality]').click();assert '0 blockers' in page.locator('#q_stats').inner_text();page.locator('#q_generate').click();assert 'योग' in page.locator('#q_prompt').input_value()
    for box in page.locator('#q_checks input').all(): box.check()
    page.on('dialog',lambda d:d.accept());page.locator('#q_approve').click();assert 'Approved by user' in page.locator('#q_state').inner_text()
    with page.expect_download() as d: page.locator('#q_export').click()
    assert d.value.suggested_filename=='editorial-review.txt'
    page.locator('[data-tab=chapters]').click();page.locator('#content').fill('नया पाठ');page.locator('[data-tab=quality]').click();assert '0%' in page.locator('#q_stats').inner_text();assert page.locator('#q_approve').is_disabled();assert not errors,errors
    browser.close();print('Chromium smoke passed: creation, editor, local scan, prompt, checklist, approval, report, invalidation')
