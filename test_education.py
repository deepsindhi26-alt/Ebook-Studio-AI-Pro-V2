from pathlib import Path
from playwright.sync_api import sync_playwright
from docx import Document
import io
from extract import extract
root=Path(__file__).parent
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.evaluate("Object.defineProperty(window,'localStorage',{value:{getItem:()=>null,setItem:()=>{}}})");page.set_content((root.parent/'Ebook_Studio_AI_Pro_V2.html').read_text());page.locator('#edOpen').click();page.locator('#edSample').click();page.locator('#edPromptBtn').click();assert 'STRICT' in page.locator('#edPrompt').input_value();page.locator('#edValidate').click();assert 'Marks and exact' in page.locator('#edStatus').inner_text(),page.locator('#edStatus').inner_text();page.locator('#edMarks').fill('6');page.locator('#edValidate').click();assert 'expected 6' in page.locator('#edStatus').inner_text();page.locator('#edMarks').fill('5');
 with page.expect_download() as d:page.locator('#edWord').click()
 doc=Document(d.value.path());assert any('What happens' in p.text for p in doc.paragraphs);assert not any('It evaporates' in p.text for p in doc.paragraphs)
 page.locator('#edAnswers').check()
 with page.expect_download() as d:page.locator('#edHTML').click()
 assert 'It evaporates' in Path(d.value.path()).read_text();page.locator('#edClose').click();page.locator('#helpApp').click();page.locator('#guideOpen').click();assert page.locator('#guideList button').count()==12;assert not errors,errors;b.close()
 d=Document();d.add_paragraph('Chapter source test');f=io.BytesIO();d.save(f);assert 'Chapter source test' in extract(f.getvalue(),'chapter.docx');print('PASS: mobile education UI, strict prompt, marks mismatch, actual DOCX and answer HTML downloads, old help and DOCX extraction')
