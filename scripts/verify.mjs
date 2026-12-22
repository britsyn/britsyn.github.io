import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const root = process.cwd();
function read(p){ return JSON.parse(fs.readFileSync(path.join(root,p),'utf8')); }
function fail(msg){ console.error('FAIL:', msg); process.exit(1); }

const registry = read('agents/registry.json');
if (registry.count !== 100 || registry.agents.length !== 100) fail('registry must contain exactly 100 agents');
const ids = new Set(registry.agents.map(a => a.agent_id));
if (ids.size !== 100) fail('agent ids are not unique');
for (let i = 1; i <= 100; i++) if (!ids.has(String(i).padStart(3,'0'))) fail('missing agent '+i);
const teamCounts = {}; for (const a of registry.agents) teamCounts[a.team_code] = (teamCounts[a.team_code]||0)+1;
const expected = { '01':5,'02':12,'03':15,'04':12,'05':12,'06':8,'07':10,'08':12,'09':6,'10':8 };
for (const [k,v] of Object.entries(expected)) if (teamCounts[k] !== v) fail('team '+k+' size '+teamCounts[k]+' != '+v);
const tasks = read('TASKS.json');
if (tasks.count !== 100 || tasks.tasks.length !== 100) fail('task ledger must have 100 tasks');
for (const t of tasks.tasks) for (const key of ['agent_id','task_id','status','dependencies','owned_files','acceptance_criteria','test_results','blockers','integration_status']) if (!(key in t)) fail('task missing '+key);
const manifest = read('public/world/manifest.json');
if (manifest.tiles.length !== 1404) fail('manifest tile count !== 1404');
if (!fs.existsSync(path.join(root,'public/world/tiles/0_0.json'))) fail('missing central tile');
const validation = read('data/processed/validation.json'); if (!validation.ok) fail('world validation not ok');
for (const file of ['index.html','README.md','CHECKPOINT.md','AGENT_STATUS.md','docs/ACCEPTANCE.md','DATA_SOURCES.md']) if (!fs.existsSync(path.join(root,file))) fail('missing '+file);

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
for (const script of ['typecheck','test','build']) { console.log('\n› npm run '+script); execFileSync(npm, ['run', script], { stdio:'inherit', cwd: root }); }
const html = fs.readFileSync(path.join(root,'dist/index.html'),'utf8');
for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)) { const f = path.join(root,'dist', m[1]); if (!fs.existsSync(f)) fail('missing built asset '+m[1]); }
if (!fs.existsSync(path.join(root,'dist/world/manifest.json'))) fail('dist missing world manifest');
console.log('\nVERIFY PASS: registry 100 · tasks 100 · 1404 tiles · validation ok · typecheck · tests · build assets');
