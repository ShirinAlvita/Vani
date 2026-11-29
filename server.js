/* Vani API: dependency-free development server. In production replace MemoryStore with Supabase RLS-backed queries. */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { randomUUID } = require('node:crypto');
const ROOT = __dirname;
// Dependency-free local .env support. Production hosts inject environment variables directly.
const localEnv = path.join(ROOT, '.env');
if (fs.existsSync(localEnv)) for (const line of fs.readFileSync(localEnv, 'utf8').split(/\r?\n/)) {
  const match = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*)\s*$/);
  if (match && process.env[match[1]] === undefined) process.env[match[1]] = match[2].replace(/^['"]|['"]$/g, '');
}
const PORT = Number(process.env.PORT || 3000);
const stores = new Map();
function dataFor(userId) { if (!stores.has(userId)) stores.set(userId, { reminders: [], messages: [], history: [] }); return stores.get(userId); }
function send(res, status, body, type = 'application/json') { res.writeHead(status, { 'content-type': `${type}; charset=utf-8`, 'cache-control': 'no-store', 'x-content-type-options':'nosniff' }); res.end(type.includes('json') ? JSON.stringify(body) : body); }
function json(req) { return new Promise((resolve, reject) => { let text=''; req.on('data', c => { text += c; if(text.length > 1_000_000) reject(new Error('Payload too large')); }); req.on('end', () => { try { resolve(text ? JSON.parse(text) : {}); } catch { reject(new Error('Invalid JSON')); } }); }); }
function safeUser(req) { return String(req.headers['x-vani-user'] || 'demo-user').replace(/[^a-zA-Z0-9_-]/g,'').slice(0, 80) || 'demo-user'; }
function clean(v, max=500) { return typeof v === 'string' ? v.trim().slice(0,max) : ''; }
function infer(text, history=[]) {
  const t = text.toLowerCase(); const result = { language: /[\u0C00-\u0C7F]/.test(text) ? 'Telugu' : /[\u0900-\u097F]/.test(text) ? 'Hindi' : /[\u0B80-\u0BFF]/.test(text) ? 'Tamil' : /[\u0C80-\u0CFF]/.test(text) ? 'Kannada' : /[\u0980-\u09FF]/.test(text) ? 'Bengali' : 'English', intent:'conversation', missing:[], action:null };
  if (/(remind|reminder|remind చెయ్యి|याद दिला|நினைவூட்டு|ರಿಮೈಂಡ್|মনে কর)/i.test(text)) { result.intent='create_reminder'; result.action='Create reminder'; if(!/(today|tomorrow|tonight|\b\d{1,2}(:\d{2})?\s*(am|pm)?\b|రేపు|कल|நாளை|ನಾಳೆ|আগামীকাল)/i.test(text)) result.missing.push('date'); if(!/(at\s+\d|\b\d{1,2}(:\d{2})?\s*(am|pm)\b|morning|evening|సమయం|बजे|மணி|ಗಂಟೆಗೆ|টা)/i.test(text)) result.missing.push('time'); }
  else if (/(send|message|tell my|draft|మెసేజ్|संदेश|செய்தி|ಸಂದೇಶ|বার্তা)/i.test(text)) { result.intent='draft_message'; result.action='Draft message'; if(!/(to |my group|professor|mom|dad|[A-Z][a-z]+)/.test(text)) result.missing.push('recipient'); }
  else if (/(upi|whatsapp|courier|link|job offer|scam|phish|fraud|స్కామ్|धोखा)/i.test(text)) { result.intent='security_check'; result.action='Analyze security risk'; }
  else if (/(timetable|first class|schedule)/i.test(text)) { result.intent='plan_day'; result.action='Plan timetable follow-up'; }
  if (/(30 minutes earlier|30 min earlier|earlier)/i.test(text) && history.some(x => x.intent==='create_reminder')) { result.intent='modify_reminder'; result.action='Move existing reminder earlier'; }
  return result;
}
function security(text) { const checks=[]; if(/upi|pay|payment|collect request|qr/i.test(text)) checks.push('Do not approve or pay a UPI collect request unless you independently verified the person and reason.'); if(/link|http|courier|delivery/i.test(text)) checks.push('Avoid opening the link; check delivery status from the courier’s official app or site.'); if(/job|offer|fee|deposit/i.test(text)) checks.push('A job asking for fees, deposits, OTPs, or bank credentials is a strong warning sign.'); if(/urgent|immediately|account.*block/i.test(text)) checks.push('Urgency and threats are common impersonation tactics.'); return checks.length ? checks : ['I cannot verify that this is safe. Check the sender through an independent official channel and never share an OTP, UPI PIN, or card details.']; }
async function handle(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`); const user=safeUser(req); const store=dataFor(user);
  if (url.pathname === '/api/health') return send(res,200,{ok:true, integrations:{sarvam:!!process.env.SARVAM_API_KEY, supabase:!!process.env.SUPABASE_URL, wispr:!!process.env.WISPR_FLOW_MCP_URL}, storage:'development-memory'});
  if (url.pathname === '/api/interpret' && req.method==='POST') { const body=await json(req); const text=clean(body.text); if(!text) return send(res,400,{error:'Please provide text to understand.'}); const i=infer(text,store.history); store.history.unshift({id:randomUUID(), text, intent:i.intent, createdAt:new Date().toISOString()}); return send(res,200,{...i, security: i.intent==='security_check'?security(text):undefined}); }
  if (url.pathname === '/api/reminders') { if(req.method==='GET') return send(res,200,store.reminders); const b=await json(req); const title=clean(b.title,140), when=clean(b.when,80); if(!title||!when) return send(res,400,{error:'A reminder needs a title and time.'}); const r={id:randomUUID(),title,when,recurring:clean(b.recurring,40)||'Once',status:'scheduled',createdAt:new Date().toISOString()}; store.reminders.unshift(r); return send(res,201,r); }
  if (/^\/api\/reminders\/[\w-]+$/.test(url.pathname) && req.method==='PATCH') { const id=url.pathname.split('/').pop(), b=await json(req), r=store.reminders.find(x=>x.id===id); if(!r)return send(res,404,{error:'Reminder not found'}); if(clean(b.when,80))r.when=clean(b.when,80); if(clean(b.title,140))r.title=clean(b.title,140); return send(res,200,r); }
  if (url.pathname === '/api/messages' && req.method==='POST') { const b=await json(req), recipient=clean(b.recipient,80), draft=clean(b.draft,1200); if(!recipient||!draft)return send(res,400,{error:'Recipient and message are required.'}); const m={id:randomUUID(),recipient,draft,status:'draft',createdAt:new Date().toISOString()}; store.messages.unshift(m); return send(res,201,m); }
  if (url.pathname === '/api/history') return send(res,200,store.history.slice(0,30));
  const file = url.pathname==='/' ? 'index.html' : url.pathname.slice(1); const full=path.resolve(ROOT,'public',file); if(!full.startsWith(path.resolve(ROOT,'public')) || !fs.existsSync(full) || fs.statSync(full).isDirectory())return send(res,404,{error:'Not found'}); const ext=path.extname(full); return send(res,200,fs.readFileSync(full),({'.html':'text/html','.css':'text/css','.js':'application/javascript','.svg':'image/svg+xml'})[ext]||'application/octet-stream');
}
function createServer() { return http.createServer((req,res)=>handle(req,res).catch(e=>send(res,e.message==='Payload too large'?413:400,{error:e.message}))); }
if (require.main === module) createServer().listen(PORT,()=>console.log(`Vani running at http://localhost:${PORT}`));
module.exports = { createServer, infer, security };
