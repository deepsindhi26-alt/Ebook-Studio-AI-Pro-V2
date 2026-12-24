import unittest,os,json
from unittest.mock import patch,MagicMock
import server
class Tests(unittest.TestCase):
 def test_adapters(self):
  for provider,payload in [('openai',{'choices':[{'message':{'content':'योग'},'finish_reason':'stop'}],'usage':{'prompt_tokens':10,'completion_tokens':20}}),('gemini',{'candidates':[{'content':{'parts':[{'text':'योग'}]},'finishReason':'STOP'}],'usageMetadata':{'promptTokenCount':10,'candidatesTokenCount':15,'thoughtsTokenCount':5}})]:
   with patch.dict(os.environ,{'OPENAI_API_KEY':'fake','GEMINI_API_KEY':'fake'}),patch('server.urllib.request.build_opener') as op:
    op.return_value.open.return_value.__enter__.return_value.read.return_value=json.dumps(payload).encode(); result=server.generate({'provider':provider,'model':'test','prompt':'योग','max':100});self.assertEqual(result['text'],'योग');self.assertEqual(result['output'],20); req=op.return_value.open.call_args.args[0];self.assertTrue(req.full_url.startswith('https://'));self.assertNotIn('fake',req.full_url)
 def test_invalid(self):
  with self.assertRaises(ValueError):server.generate({'provider':'openai','model':'../bad','prompt':'x','max':100})
  with self.assertRaises(ValueError):server.generate({'provider':'gemini','model':'models/../bad','prompt':'x','max':100})
 def test_gemini_models_prefix(self):
  payload={'candidates':[{'content':{'parts':[{'text':'ok'}]},'finishReason':'STOP'}],'usageMetadata':{'promptTokenCount':5,'candidatesTokenCount':5}}
  with patch.dict(os.environ,{'GEMINI_API_KEY':'fake'}),patch('server.urllib.request.build_opener') as op:
   op.return_value.open.return_value.__enter__.return_value.read.return_value=json.dumps(payload).encode()
   res=server.generate({'provider':'gemini','model':'models/gemini-2.5-flash','prompt':'hi','max':50})
   self.assertEqual(res['text'],'ok')
   req=op.return_value.open.call_args.args[0]
   self.assertIn('/models/gemini-2.5-flash:generateContent',req.full_url)
if __name__=='__main__':unittest.main()
