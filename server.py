"""Local-only API adapter. No dependencies; keys are process environment variables."""
import os,json,re,urllib.request,urllib.error
from urllib.parse import unquote
from extract import extract
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
ROOT=Path(__file__).resolve().parent
PORT=8765
ALLOWED_HOSTS={f'127.0.0.1:{PORT}',f'localhost:{PORT}'}
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None

def generate(d):
    provider,model,prompt,maxout=(d[k] for k in ('provider','model','prompt','max'))
    if provider=='gemini' and isinstance(model,str) and model.startswith('models/'):
        model=model[7:]
    if provider not in ('openai','gemini') or not isinstance(model,str) or not re.fullmatch(r'[\w.\-]{1,100}',model,re.ASCII) or not isinstance(prompt,str) or not prompt.strip() or len(prompt)>200000 or type(maxout)!=int or not 1<=maxout<=32768: raise ValueError('Invalid request')
    key=os.environ.get('OPENAI_API_KEY' if provider=='openai' else 'GEMINI_API_KEY')
    if not key: raise ValueError('Provider API key not configured on server')
    if provider=='openai':
        url='https://api.openai.com/v1/chat/completions'; headers={'Authorization':'Bearer '+key}; body={'model':model,'messages':[{'role':'user','content':prompt}],'max_completion_tokens':maxout}
    else:
        url=f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent';headers={'x-goog-api-key':key};body={'contents':[{'parts':[{'text':prompt}]}],'generationConfig':{'maxOutputTokens':maxout}}
    req=urllib.request.Request(url,data=json.dumps(body).encode(),headers={**headers,'Content-Type':'application/json'})
    with urllib.request.build_opener(NoRedirect()).open(req,timeout=120) as r: a=json.loads(r.read(16*1024*1024))
    if provider=='openai':
        c=a['choices'][0];u=a.get('usage',{});return {'text':c['message']['content'],'input':u.get('prompt_tokens'),'output':u.get('completion_tokens'),'finish':c.get('finish_reason')}
    c=a['candidates'][0];u=a.get('usageMetadata',{});o=u.get('candidatesTokenCount');return {'text':'\n'.join(x.get('text','') for x in c.get('content',{}).get('parts',[]) if not x.get('thought')),'input':u.get('promptTokenCount'),'output':o+u.get('thoughtsTokenCount',0) if isinstance(o,int) else None,'finish':c.get('finishReason')}
class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):super().__init__(*args,directory=str(ROOT),**kwargs)
    def end_headers(self):
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','DENY')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-src 'self' data: blob: about:; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'")
        super().end_headers()
    def allowed(self):return self.headers.get('Host') in ALLOWED_HOSTS
    def same_origin(self):
        host=self.headers.get('Host')
        return self.allowed() and self.headers.get('Origin')==f'http://{host}'
    def content_type_base(self):
        return self.headers.get('Content-Type','').split(';')[0].strip().lower()
    def do_HEAD(self):
        if not self.allowed():self.send_error(403);return
        if self.path.split('?')[0] not in self.public_paths():self.send_error(404);return
        super().do_HEAD()
    def public_paths(self):
        return {'/','/index.html','/manifest.webmanifest','/icon-192.png','/icon-512.png','/sw.js','/style.css',*['/'+x.name for x in ROOT.glob('*.js') if not x.name.startswith('test_')]}
    def do_GET(self):
        if not self.allowed():self.send_error(403);return
        if self.path.split('?')[0] not in self.public_paths():self.send_error(404);return
        super().do_GET()
    def reply(self,status,d):
        b=json.dumps(d).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_POST(self):
        if self.path=='/api/extract':
            if not self.same_origin() or self.headers.get('X-Ebook-Request')!='1' or self.content_type_base()!='application/octet-stream':self.reply(403,{'error':'Local same-origin only'});return
            try:
                n=int(self.headers.get('Content-Length','0'))
                if not 0<n<=15*1024*1024:raise ValueError('Invalid file size')
                self.reply(200,{'text':extract(self.rfile.read(n),unquote(self.headers.get('X-File-Name','')),self.headers.get('X-OCR-Lang','eng'))})
            except ImportError:self.reply(400,{'error':'Install pypdf and python-docx on local server'})
            except ValueError as e:self.reply(400,{'error':str(e)[:300]})
            except Exception:self.reply(400,{'error':'Extraction failed; check file and dependencies'})
            return
        if not self.same_origin() or self.path!='/api/generate' or self.headers.get('X-Ebook-Request')!='1' or self.content_type_base()!='application/json':self.reply(403,{'error':'Local same-origin requests only'});return
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<=2000000:raise ValueError('Invalid request size')
            try: payload=json.loads(self.rfile.read(n))
            except json.JSONDecodeError: raise ValueError('Invalid JSON request body')
            self.reply(200,generate(payload))
        except urllib.error.HTTPError as e:self.reply(502,{'error':f'Provider HTTP {e.code}; check key, model and billing. No automatic retry.'})
        except ValueError as e:self.reply(400,{'error':str(e)[:200]})
        except Exception:self.reply(502,{'error':'Provider or connection error. Check billing before retry.'})
    def log_message(self,*args):pass
if __name__=='__main__':
    print(f'Open http://127.0.0.1:{PORT}/ in browser. Local computer only.')
    ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
