"""Local document extraction; requires pypdf, python-docx, or tesseract as appropriate."""
import io,zipfile,subprocess,tempfile
from pathlib import Path

def extract(data,name,lang='eng'):
    ext=Path(name).suffix.lower()
    if len(data)>15*1024*1024: raise ValueError('File exceeds 15 MB')
    if ext=='.pdf':
        from pypdf import PdfReader
        reader=PdfReader(io.BytesIO(data))
        if len(reader.pages)>100: raise ValueError('Split PDF into at most 100 pages')
        pages=[p.extract_text() or '' for p in reader.pages]
        if not any(t.strip() for t in pages): raise ValueError('Scanned PDF: convert pages to images for OCR')
        text='\n'.join(f'[Page {i+1}]\n'+t for i,t in enumerate(pages))
    elif ext=='.docx':
        from docx import Document
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            if sum(i.file_size for i in z.infolist())>50*1024*1024: raise ValueError('Expanded DOCX too large')
        doc=Document(io.BytesIO(data));text='\n'.join(p.text for p in doc.paragraphs)+'\n'+'\n'.join(' | '.join(c.text for c in r.cells) for t in doc.tables for r in t.rows)
    elif ext in ('.png','.jpg','.jpeg','.webp'):
        if lang not in ('eng','hin','ben','eng+hin'): raise ValueError('Invalid OCR language')
        with tempfile.TemporaryDirectory() as d:
            f=Path(d)/('source'+ext);f.write_bytes(data)
            try: text=subprocess.run(['tesseract',str(f),'stdout','-l',lang],capture_output=True,check=True,timeout=60).stdout.decode('utf-8')
            except FileNotFoundError: raise ValueError('Install Tesseract and selected language pack')
            except subprocess.TimeoutExpired: raise ValueError('OCR timed out after 60 seconds; use a smaller image')
            except subprocess.CalledProcessError: raise ValueError('OCR failed; check image and installed language pack')
    else: raise ValueError('Unsupported file type')
    if len(text)>180000: raise ValueError('Extracted text too long; split source')
    return text
