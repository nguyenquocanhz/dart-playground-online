import React, {useCallback, useEffect, useRef, useState} from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import Editor from '@monaco-editor/react'
import { Play, Hammer, Bug, Eraser, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AnalyzeResult {
  issues?: Array<{ message: string; kind?: string; line?: number; charStart?: number; length?: number }>
}

interface CompileResult { [key: string]: any }

const DEFAULT_CODE = `// Dart Playground — say hi to the console
void main() {
  print('Xin chào từ Dart!');
  final list = [1,2,3];
  print('Sum = ' + list.reduce((a,b)=>a+b).toString());
}`.trim();

function useLocalStorage(key: string, initial: string) {
  const [val, setVal] = useState<string>(() => localStorage.getItem(key) ?? initial)
  useEffect(()=>{ localStorage.setItem(key, val) }, [key, val])
  return [val, setVal] as const
}

export default function App() {
  const [code, setCode] = useLocalStorage('dart-playground:code', DEFAULT_CODE)
  const [apiBase, setApiBase] = useLocalStorage('dart-playground:api', 'https://dart-services.appspot.com/api/dartservices/v2')
  const [activeTab, setActiveTab] = useState('console')
  const [busy, setBusy] = useState(false)
  const [consoleLines, setConsoleLines] = useState<string[]>([])
  const [analyze, setAnalyze] = useState<AnalyzeResult | null>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)

  const appendConsole = useCallback((line: string) => setConsoleLines(prev => [...prev, line]), [])
  const clearConsole = useCallback(() => setConsoleLines([]), [])

  const runInIframe = useCallback((jsCode: string) => {
    const html = `<!doctype html>
<html><head><meta charset=\"utf-8\"><title>Dart Runner</title></head>
<body>
<script>
  const parentOrigin = '*';
  const forward = (type, args) => { parent.postMessage({__dartRunner:true, type, args}, parentOrigin); };
  ['log','error','warn','info'].forEach(k=>{
    const o = console[k].bind(console);
    console[k] = (...a)=>{ forward(k, a.map(x=>typeof x==='object'? JSON.stringify(x): String(x))); o(...a); };
  });
</script>
<script>${jsCode}\n//# sourceURL=dart_compiled.js</script>
</body></html>`
    if (!iframeRef.current) return
    iframeRef.current.srcdoc = html
  }, [])

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (e.data && e.data.__dartRunner) appendConsole(e.data.args.join(' '))
    }
    window.addEventListener('message', onMsg)
    return () => window.removeEventListener('message', onMsg)
  }, [appendConsole])

  const callApi = useCallback(async (path: string, payload: any) => {
    const url = apiBase.replace(/\/$/, '') + '/' + path.replace(/^\//, '')
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
    if (!res.ok) throw new Error('HTTP ' + res.status)
    return res.json()
  }, [apiBase])

  const onFormat = useCallback(async () => {
    setBusy(true)
    try {
      const json = await callApi('format', { source: code })
      if (json.newString) setCode(json.newString)
      else if (json.newString == null && json.formatted) setCode(json.formatted)
    } catch (e: any) {
      appendConsole('Format lỗi: ' + e.message)
    } finally { setBusy(false) }
  }, [callApi, code, setCode, appendConsole])

  const onAnalyze = useCallback(async () => {
    setBusy(true)
    try {
      const result: AnalyzeResult = await callApi('analyze', { source: code })
      setAnalyze(result)
      setActiveTab('analysis')
    } catch (e: any) {
      appendConsole('Analyze lỗi: ' + e.message)
    } finally { setBusy(false) }
  }, [callApi, code, appendConsole])

  const onRun = useCallback(async () => {
    clearConsole()
    setBusy(true)
    setActiveTab('preview')
    try {
      let compiled: CompileResult | null = null
      try { compiled = await callApi('compileDDC', { source: code }) }
      catch (_) { compiled = await callApi('compile', { source: code }) }
      const js: string = (compiled as any).result || (compiled as any).js || ''
      if (!js) throw new Error('Compile không trả về mã JS')
      runInIframe(js)
    } catch (e: any) {
      appendConsole('Run lỗi: ' + e.message)
      setActiveTab('console')
    } finally { setBusy(false) }
  }, [callApi, code, runInIframe, clearConsole, appendConsole])

  const disabled = busy

  return (
    <div className="min-h-screen w-full bg-neutral-50 dark:bg-neutral-900 p-4 md:p-6">
      <div className="mx-auto max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Dart Playground</CardTitle>
            <div className="flex items-center gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary" size="icon" title="Settings"><Settings className="h-4 w-4"/></Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Cấu hình Backend</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-2">
                    <label className="text-sm">DART_SERVICES_URL</label>
                    <Input value={apiBase} onChange={e=>setApiBase(e.target.value)} placeholder="https://your-domain/api/dartservices/v2" />
                    <p className="text-xs text-muted-foreground">Mặc định dùng backend công khai dart-services. Tự host để ổn định & tránh giới hạn CORS.</p>
                  </div>
                </DialogContent>
              </Dialog>
              <Button variant="outline" size="icon" onClick={()=>setCode(DEFAULT_CODE)} title="Reset"><Eraser className="h-4 w-4"/></Button>
              <Button size="sm" onClick={onFormat} disabled={disabled} title="Format"><Hammer className={cn('h-4 w-4 mr-1', disabled && 'opacity-50')} />Format</Button>
              <Button size="sm" onClick={onAnalyze} disabled={disabled} title="Analyze"><Bug className={cn('h-4 w-4 mr-1', disabled && 'opacity-50')} />Analyze</Button>
              <Button size="sm" onClick={onRun} disabled={disabled} title="Run"><Play className={cn('h-4 w-4 mr-1', disabled && 'opacity-50')} />Run</Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Editor
              height="60vh"
              defaultLanguage="dart"
              value={code}
              theme="vs-dark"
              onChange={(v)=> setCode(v ?? '')}
              options={{ fontLigatures: true, fontSize: 14, minimap: { enabled: true }, wordWrap: 'on' }}
            />
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Kết quả</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList>
                <TabsTrigger value="console">Console</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="analysis">Analysis</TabsTrigger>
              </TabsList>

              <TabsContent value="console">
                <div className="h-[52vh] overflow-auto rounded-lg bg-neutral-900 text-neutral-100 p-3 font-mono text-sm">
                  {consoleLines.length === 0 ? (
                    <div className="opacity-60">Nhấn <b>Run</b> để chạy chương trình và xem log.</div>
                  ) : (
                    consoleLines.map((ln, i) => (
                      <div key={i} className="whitespace-pre-wrap">{ln}</div>
                    ))
                  )}
                </div>
              </TabsContent>

              <TabsContent value="preview">
                <div className="h-[52vh] border rounded-lg overflow-hidden bg-white dark:bg-neutral-800">
                  <iframe ref={iframeRef} title="Dart Preview" className="w-full h-full" sandbox="allow-scripts allow-same-origin"></iframe>
                </div>
              </TabsContent>

              <TabsContent value="analysis">
                <div className="h-[52vh] overflow-auto rounded-lg border p-3 bg-neutral-50 dark:bg-neutral-900">
                  {!analyze || !analyze.issues?.length ? (
                    <div className="text-sm opacity-70">Chưa có kết quả. Bấm <b>Analyze</b> để xem cảnh báo/lỗi.</div>
                  ) : (
                    <ul className="space-y-2">
                      {analyze.issues!.map((it, idx) => (
                        <li key={idx} className="text-sm">
                          <span className={cn('px-2 py-[2px] rounded mr-2', it.kind?.toLowerCase().includes('error') ? 'bg-red-600 text-white' : 'bg-amber-500 text-black')}>
                            {it.kind || 'issue'}
                          </span>
                          <span className="opacity-80">{it.message}</span>
                          {typeof it.line === 'number' && <span className="opacity-60"> (line {it.line})</span>}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        Tip: Nếu gặp lỗi CORS hay 5xx khi Run/Analyze, tự host <code>dart_services</code> và đổi URL trong Settings.
      </p>
    </div>
  )
}
