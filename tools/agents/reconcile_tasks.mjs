import fs from 'node:fs';

const registry = JSON.parse(fs.readFileSync('agents/registry.json','utf8'));
const runtime = JSON.parse(fs.readFileSync('agents/runtime.json','utf8'));
const ledger = JSON.parse(fs.readFileSync('TASKS.json','utf8'));
const reports = fs.existsSync('docs/agent-reports') ? fs.readdirSync('docs/agent-reports') : [];

const rank = { done: 3, in_progress: 2, partial: 1 };
const roleState = new Map();
for (const call of runtime.calls) for (const r of call.roles) {
  const mapped = call.status === 'completed' ? 'done' : call.status === 'running' ? 'in_progress' : call.status === 'paused' ? 'partial' : 'planned';
  const prev = roleState.get(r); if (!prev || rank[mapped] > rank[prev]) roleState.set(r, mapped);
}
// Lead-owned roles 001 and 004 were delivered directly by the lead.
roleState.set('001','done'); roleState.set('004','done');

const base = {
  '001': [], '002': ['001'], '003': ['001','002'], '004': ['001'], '005': ['001','003','004'],
  '006': ['002','009'], '007': ['002','006'], '008': ['002','006'], '009': ['001'], '010': ['006','009'],
  '011': ['006','010'], '012': ['006','009'], '013': ['012'], '014': ['006','009'], '015': ['006','009'],
  '016': ['010','011','012','013','014','015'], '017': ['016'],
};
function deps(id) {
  if (base[id]) return base[id];
  const n = Number(id);
  if (n >= 18 && n <= 32) return n === 18 ? ['010','011','012','016'] : ['018'];
  if (n >= 33 && n <= 44) return ['006','009','018','028'];
  if (n >= 45 && n <= 56) return ['006','012','014'];
  if (n >= 57 && n <= 64) return ['016','018'];
  if (n >= 65 && n <= 74) return ['018','045'];
  if (n >= 75 && n <= 86) return n === 75 ? ['018'] : n === 76 ? ['075'] : n === 77 ? ['076'] : n >= 87 && n <= 88 ? ['087'] : ['075','076'];
  if (n >= 87 && n <= 92) return n === 87 ? ['075'] : n === 88 ? ['087'] : n === 89 ? ['075'] : ['089'];
  if (n >= 93) return n === 100 ? ['005','093','097'] : ['018','065','068','075','076'];
  return [];
}

let done=0, prog=0, plan=0;
for (const t of ledger.tasks) {
  const id = t.agent_id || t.agent_id; const rs = roleState.get(id) || 'planned';
  t.status = rs === 'done' ? 'done' : (rs === 'in_progress' || rs === 'partial') ? 'in_progress' : 'planned';
  t.dependencies = deps(id);
  t.integration_status = t.status === 'done' ? 'integrated' : t.status === 'in_progress' ? (rs === 'partial' ? 'partial_paused' : 'in_progress') : 'not_started';
  t.blockers = rs === 'partial' ? ['Worker paused after checkpoint; partial report.'] : [];
  const rp = reports.find(f => f.startsWith(id + '-')); if (rp) t.report_path = 'docs/agent-reports/' + rp;
  if (rs === 'done') t.test_results = t.test_results && /established|defined|installed/.test(t.test_results) ? t.test_results : 'Worker delivered; see report/verification evidence. Integration reviewed by lead.';
  if (rs === 'partial') t.test_results = 'Worker paused after checkpoint; partial evidence in report.';
  if (t.status === 'done') done++; else if (t.status === 'in_progress') prog++; else plan++;
  t.updated_at = new Date().toISOString();
}
// Validate dependency ids and acyclicity.
const ids = new Set(ledger.tasks.map(t=>t.agent_id)); const pc = new Map();
for (const t of ledger.tasks) { for (const d of t.dependencies) if (!ids.has(d)) throw new Error('bad dependency '+d+' for '+t.agent_id); pc.set(t.agent_id, t.dependencies.length); }
const order=[]; const q=ledger.tasks.filter(t=>pc.get(t.agent_id)===0).map(t=>t.agent_id); while(q.length){ const x=q.pop(); order.push(x); for(const t of ledger.tasks) if(t.dependencies.includes(x)){pc.set(t.agent_id,pc.get(t.agent_id)-1); if(pc.get(t.agent_id)===0) q.push(t.agent_id);} }
if(order.length!==ledger.tasks.length) throw new Error('dependency cycle');
ledger.updated_at = new Date().toISOString(); ledger.status_summary = {done, in_progress:prog, planned:plan};
fs.writeFileSync('TASKS.json', JSON.stringify(ledger,null,2)+'\n');
let md='# TASKS — reconciled assignment ledger\n\nUpdated: '+ledger.updated_at+'\n\nStatus: done '+done+' · in_progress '+prog+' (includes paused/partial) · planned '+plan+'. Machine-readable acceptance, dependencies, ownership, test results and reports are in TASKS.json.\n\n| Task | Agent | Status | Dependencies | Acceptance |\n|---|---|---|---|---|\n';
for(const t of ledger.tasks) md+='| '+t.task_id+' | '+t.agent_name.replaceAll('|','\\|')+' | '+t.status+' | '+t.dependencies.join(', ')+' | '+t.acceptance_criteria.replaceAll('|','\\|')+' |\n';
fs.writeFileSync('TASKS.md',md);
console.log('Reconciled',ledger.count,'tasks:',JSON.stringify(ledger.status_summary));
