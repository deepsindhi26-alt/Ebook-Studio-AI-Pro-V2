from pathlib import Path
from playwright.sync_api import sync_playwright
import zipfile, xml.etree.ElementTree as ET
from test_browser_util import launch_browser, standalone_html

with sync_playwright() as p:
    b = launch_browser(p)
    page = b.new_page(viewport={'width': 390, 'height': 844}, accept_downloads=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.evaluate("() => Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{}}})")
    page.set_content(standalone_html())
    page.locator('#edOpen').click()
    page.locator('#edSample').click()
    page.locator('#edPromptBtn').click()
    assert 'STRICT' in page.locator('#edPrompt').input_value()
    page.locator('#edValidate').click()
    assert 'Marks and exact' in page.locator('#edStatus').inner_text(), page.locator('#edStatus').inner_text()
    page.locator('#edMarks').fill('6')
    page.locator('#edValidate').click()
    assert 'expected 6' in page.locator('#edStatus').inner_text()
    page.locator('#edMarks').fill('5')
    with page.expect_download() as d:
        page.locator('#edWord').click()
    with zipfile.ZipFile(d.value.path()) as z:
        assert z.testzip() is None
        for name in z.namelist():
            if name.endswith(('.xml', '.rels')):
                ET.fromstring(z.read(name))
        doc_xml = z.read('word/document.xml').decode('utf-8')
        assert 'What happens' in doc_xml
        assert 'It evaporates' not in doc_xml
        assert '<w:pBdr><w:bottom' in doc_xml
        assert 'word/styles.xml' in z.namelist()
    page.locator('#edAnswers').check()
    with page.expect_download() as d:
        page.locator('#edHTML').click()
    assert 'It evaporates.' in Path(d.value.path()).read_text(encoding='utf-8')
    page.locator('#edClose').click()
    page.locator('#helpApp').click()
    page.locator('#guideOpen').click()
    assert page.locator('#guideList button').count() == 13
    assert not errors, errors
    b.close()
    print('PASS: mobile education UI, strict prompt, marks mismatch, DOCX answer lines & styles, answer HTML download, 13-lesson guide')
