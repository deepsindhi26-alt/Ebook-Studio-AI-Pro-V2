from pathlib import Path
p=Path(__file__).parent
s=(p/'index.html').read_text().replace('<link rel="manifest" href="manifest.webmanifest">','').replace('<link rel="stylesheet" href="style.css">','<style>'+ (p/'style.css').read_text()+'</style>').replace('<script src="research.js"></script>','<script>'+ (p/'research.js').read_text()+'</script>').replace('<script src="studio.js"></script>','<script>'+ (p/'studio.js').read_text()+'</script>').replace('<script src="model.js"></script>','<script>'+ (p/'model.js').read_text()+'</script>').replace('<script src="app.js"></script>','<script>'+ (p/'app.js').read_text()+'</script>')
for name in ['writing.js','writer-ui.js','visual.js','visual-ui.js','layout.js','layout-ui.js','quality.js','quality-ui.js','export.js','export-ui.js','ai.js','ai-ui.js','release.js','guide-data.js','guide-ui.js','education.js','education-ui.js','wizard-ui.js']:
 s=s.replace(f'<script src="{name}"></script>', '<script>'+ (p/name).read_text()+'</script>')
(p.parent/'Ebook_Studio_AI_Pro_V2.html').write_text(s)
