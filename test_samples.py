from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content((Path(__file__).parent.parent/'Ebook_Studio_AI_Pro_Phase11.html').read_text());page.locator('#installApp').click();assert page.locator('#installHelp').is_visible();page.locator('#installHelp button').click()
 for sample in ['yoga','english','story','research']:
  page.locator('#helpApp').click();page.locator('#sampleType').select_option(sample);page.locator('#sampleAdd').click();page.locator('[data-tab=chapters]').click();assert page.locator('#content').inner_text().strip();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
 assert page.locator('#projects button').count()==4;assert not errors,errors;b.close();print('PASS: four sample projects, installation help, 390px editor layout')
