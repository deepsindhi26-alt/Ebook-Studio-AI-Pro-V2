from playwright.sync_api import sync_playwright
from test_browser_util import launch_browser, standalone_html

with sync_playwright() as p:
    b = launch_browser(p)
    page = b.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    html = standalone_html()
    page.set_content(html)
    page.evaluate("() => {window.mockCalls=[]; window.fetch=async (url,opts)=>{mockCalls.push(JSON.parse(opts.body));return {ok:true,status:200,json:async()=>({text:'योग का परिचय',input:100,output:20,finish:'stop'})}};}");
    page.locator('#new').click()
    page.locator('#newTitle').fill('योग')
    page.locator('button[value=create]').click()
    page.locator('[data-tab=ai]').click()
    page.locator('#ai_prompt').fill('योग पर लिखें')
    page.locator('#ai_model').fill('test-model')
    page.locator('#ai_ri').fill('1')
    page.locator('#ai_ro').fill('2')
    page.locator('#ai_estimate').click()
    assert 'estimated USD' in page.locator('#ai_status').inner_text()
    page.locator('#ai_run').click()
    assert page.evaluate("() => mockCalls.length") == 0
    page.locator('#ai_mode').select_option('hybrid')
    page.locator('#ai_cache').check()
    page.locator('#ai_run').click()
    page.wait_for_function("() => document.querySelector('#ai_result').value.includes('योग')")
    page.locator('#ai_run').click()
    assert page.evaluate("() => mockCalls.length") == 1
    assert 'cache hit' in page.locator('#ai_status').inner_text()
    page.locator('#ai_transfer').click()
    assert page.locator('#w_result').input_value() == 'योग का परिचय'
    assert not errors, errors
    b.close()
    print('Mocked API browser workflow passed')
