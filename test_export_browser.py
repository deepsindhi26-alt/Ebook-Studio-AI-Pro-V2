from pathlib import Path
from playwright.sync_api import sync_playwright
import tempfile, zipfile, xml.etree.ElementTree as ET
from test_browser_util import launch_browser, standalone_html

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    b = launch_browser(p)
    page = b.new_page(accept_downloads=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_content(standalone_html())
    page.locator('#new').click()
    page.locator('#newTitle').fill('योग परीक्षण')
    page.locator('button[value=create]').click()
    page.locator('[data-tab=chapters]').click()
    page.locator('#chapterName').fill('परिचय')
    page.locator('#addChapter').click()
    page.locator('#content').fill('योग का नियमित अभ्यास करें।')
    page.locator('[data-tab=export]').click()
    page.locator('#ex_description').fill('परीक्षण विवरण')
    page.locator('#ex_preview').click()
    assert 'योग' in page.frame_locator('#ex_frame').locator('body').inner_text()
    for fmt in ['epub', 'docx', 'html']:
        with page.expect_download() as dl:
            page.locator(f'[data-export={fmt}]').click()
        f = Path(tmp) / ('book.' + fmt)
        dl.value.save_as(f)
        if fmt != 'html':
            with zipfile.ZipFile(f) as z:
                assert z.testzip() is None
                for name in z.namelist():
                    if name.endswith(('.xml', '.xhtml', '.opf', '.rels')):
                        ET.fromstring(z.read(name))
                if fmt == 'epub':
                    assert z.namelist()[0] == 'mimetype' and z.read('mimetype') == b'application/epub+zip' and z.infolist()[0].compress_type == 0
                if fmt == 'docx':
                    assert 'योग का नियमित' in z.read('word/document.xml').decode('utf-8')
                    assert 'docProps/core.xml' in z.namelist()
        else:
            assert 'योग का नियमित' in f.read_text(encoding='utf-8')
    assert not errors, errors
    b.close()
    print('Export browser checks passed: Hindi preview, EPUB/DOCX/HTML downloads, ZIP CRC, XML parsing, core.xml, DOCX Hindi XML')
