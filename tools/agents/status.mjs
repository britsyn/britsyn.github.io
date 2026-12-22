import fs from 'node:fs';
const reg = JSON.parse(fs.readFileSync('agents/registry.json','utf8'));
const rt = JSON.parse(fs.readFileSync('agents/runtime.json','utf8'));
const worker = new Map();
for (const c of rt.calls) for (const r of c.roles) worker.set(r, c);
const leadRoles = new Set(['001','002','003','004','005']);
const rows = reg.agents.map(a => {
  const id = a.agent_id;
  const c = worker.get(id);
  const roleStatus = c ? c.status : (leadRoles.has(id) ? 'lead-active' : (rt.queue.includes(id) ? 'queued' : 'pending'));
  return { id, name: a.name, team: a.team_name, worker: c ? c.name : (leadRoles.has(id) ? 'lead' : '—'), status: roleStatus,
    deliverable: c ? c.deliverable : a.deliverable, progress: c ? (c.status === 'completed' ? 'delivered' : 'executing') : (leadRoles.has(id) ? 'lead integration' : (rt.queue.includes(id) ? 'in next wave' : 'not yet assigned to a subagent')),
    ref: c?.result_ref || '' };
});
const counts = {};
for (const r of rows) counts[r.status] = (counts[r.status] || 0) + 1;
const activeCalls = rt.calls.filter(c => c.status === 'running');
let md = '# AGENT_STATUS — live execution dashboard\n\n';
md += 'Updated: ' + rt.updated_at + '\n\n';
md += '## Orchestration facts\n\n';
md += '- Harness-reported subagent concurrency limit: **' + rt.harness_subagent_limit + '** (live `list_agents` result).\n';
md += '- Active subagents now: **' + activeCalls.length + '** (' + activeCalls.map(c=>c.name).join(', ') + ').\n';
md += '- Actual subagent calls launched: **' + rt.calls.length + '**; completed: **' + rt.calls.filter(c=>c.status==='completed').length + '**.\n';
md += '- Nested subagents: **' + rt.nested_subagents + '**.\n';
md += '- 100-role registry: `agents/registry.json`; task ledger: `TASKS.json`.\n';
md += '- This dashboard separates actual worker execution from the 100-role accountability roster.\n\n';
md += '## Coverage summary\n\n' + Object.entries(counts).map(([k,v]) => '- ' + k + ': ' + v).join('\n') + '\n\n';
md += '## Actual subagent calls\n\n| # | Worker | Roles | Status | Deliverable |\n|---:|---|---|---|---|\n';
for (const c of rt.calls) md += '| ' + c.seq + ' | ' + c.name + ' | ' + c.roles.join(', ') + ' | ' + c.status + ' | ' + c.deliverable + ' |\n';
md += '\n## Queue (scoped, next actual subagent calls)\n\n' + rt.queue.map(id => { const a=reg.agents.find(x=>x.agent_id===id); return '- ' + id + ' ' + a.name; }).join('\n') + '\n\n';
md += '## All 100 assignments\n\n| ID | Specialist role | Team | Worker | Status | Progress | Deliverable |\n|---|---|---|---|---|---|---|\n';
for (const r of rows) md += '| ' + r.id + ' | ' + r.name.replaceAll('|','\\|') + ' | ' + r.team + ' | ' + r.worker + ' | ' + r.status + ' | ' + r.progress + ' | ' + r.deliverable.replaceAll('|','\\|') + ' |\n';
fs.writeFileSync('AGENT_STATUS.md', md);
console.log('status written', JSON.stringify(counts));
