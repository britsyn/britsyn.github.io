# Agent 002 — Agent Orchestration and Task Distribution

**Verdict:** Registry and task-ledger structure PASS. `agents/runtime.json` is stale against the live `list_agents` roster and must not be treated as the authority for launch or worker status.

- Role: 002, Team 01 — Leadership and Architecture
- Probe snapshot: 2026-12-22T11:48:10Z (two consecutive `list_agents({})` calls, about 11:46Z and 11:48:10Z, returned identical data)
- Inputs read: `AGENTS.md`, `agents/registry.json`, `agents/runtime.json`, `TASKS.json`, `tools/agents/status.mjs`, `AGENT_STATUS.md`
- This audit wrote only this report; no code, registry, task or runtime files were edited.

## 1. Orchestration capacity and subagent-tool availability

Exact capacity fields from the `list_agents({})` response:

```json
"running": 17,
"limit": 100
```

- The response has 21 agent rows: the root `lead` (status running) + 17 running subagents + 3 inactive workers (`bike`, `audio`, `atmosphere`). There are 18 rows with status `running`, but one is the root; the 17 non-root rows match the reported `running: 17` exactly.
- The 17 running subagents are: geodata, landmarks, orchestration-probe, overture-research, moscow-open-data, crs-tests, touch-controls, traffic, pedestrians, atmosphere-controller, street-furniture, street-labels, collision-tests, player-tests, camera-review, input-review, deployment-scout.
- Subagent tool availability: `tools.subagent` and `tools.subagent_fork` are **present as functions** in this session's toolset (also present: `list_agents`, `send_message`). I did not invoke them; no nested subagents were spawned.
- The runtime field `nested_subagents: "supported (shared toolset; probe running)"` is compatible with that availability and the running `orchestration-probe`, but support was not functionally exercised because spawning was out of scope.

## 2. Registry and task-ledger validation

| Check | Result |
|---|---|
| `registry.count` and `agents.length` | **PASS** — both 100 |
| Unique `agent_id` | **PASS** — 100 unique, `001`–`100`, no duplicates |
| Other unique keys | **PASS** — 100 unique `agent_number`, 100 unique `slug`, 100 unique `name` |
| Team sizes | **PASS** — 01:5, 02:12, 03:15, 04:12, 05:12, 06:8, 07:10, 08:12, 09:6, 10:8 (sum 100) |
| `AGENTS.md` team headings | **PASS** — same 10 counts, sum 100 |
| `TASKS.json` count | **PASS** — `count` 100, 100 entries, `BM-001`–`BM-100` |
| Task id uniqueness | **PASS** — 100 unique task ids |
| Task → registry coverage | **PASS** — 100 unique `agent_id`s, one task per registry role, no orphans; per-team task counts equal registry team sizes |
| Task ↔ registry fields | **PASS** — 0 mismatches for `agent_name`, `owned_files`, `acceptance_criteria` |
| Dependency ids | **PASS, vacuously** — all 100 `dependencies` arrays are empty (`[]`), so there are 0 dependency edges and therefore 0 unknown, self, or cyclic ids |

**Dependency finding:** there is no dependency graph to validate — the ledger has 0 edges. The acceptance criterion "valid dependency ids" is satisfied only vacuously. This is an evidence gap in the acceptance claim, not a schema error.

Task status distribution (informational): done 1, in_progress 25, planned 74.

## 3. `runtime.json` calls vs live `list_agents` workers

`runtime.json` is timestamped `updated_at: 2026-12-22T11:45:06.367Z` and lists 5 calls plus a 13-id queue.

### Still consistent

- `harness_subagent_limit: 100` matches the live `limit: 100`.
- All 5 runtime call names exist in `list_agents`: geodata, landmarks, bike, audio, atmosphere.
- `geodata` and `landmarks`: runtime `running` = live `running`.
- `lead` matches the live root agent name.

### Stale, missing or unverifiable

1. **15 live running workers are absent from `runtime.json` calls.** The ledger has only 5 workers; the live roster has 20 non-root workers (17 running, 3 inactive). Missing running names: orchestration-probe, overture-research, moscow-open-data, crs-tests, touch-controls, traffic, pedestrians, atmosphere-controller, street-furniture, street-labels, collision-tests, player-tests, camera-review, input-review, deployment-scout. Runtime implies 3 active calls (geodata, landmarks, atmosphere); live `list_agents` reports 17 running subagents.
2. **`atmosphere` is marked `running` in runtime but is `inactive` in live `list_agents`.** A different, running worker, `atmosphere-controller`, exists. This is a direct status contradiction.
3. **`bike` and `audio` are marked `completed` in runtime but show `inactive` in live `list_agents`.** `list_agents` exposes no completion status (only `running`/`inactive` were observed), so "completed" cannot be confirmed from it; treat those two as unverified.
4. **The 13-entry queue is stale as a description of "next" work.** Live workers map by name/description to most queued ids: 002→orchestration-probe, 007→overture-research, 008→moscow-open-data, 009→crs-tests, 050→street-furniture, 055→street-labels, 070→touch-controls, 071→traffic, 072→pedestrians, 092→atmosphere-controller, 094→collision-tests, 099→deployment-scout. These pairings are inferred (list_agents has no role field), and 095 has no apparent live worker. The queue remains present as if these roles were still waiting.
5. **Old capacity text conflicts with the live result.** `AGENTS.md:3` and the registry `note` both say max 8 concurrent subagents, while live `limit` is 100 and the runtime notes record the rise from 8 to 100. Those two documents are stale.

### Downstream impact

`tools/agents/status.mjs:5` builds its worker map only from `runtime.calls`; line 17 counts active calls the same way. `AGENT_STATUS.md` (generated at 11:45:06Z) consequently says "Active subagents now: **3** (geodata, landmarks, atmosphere)" (line 8) against 17 live running subagents, and its counts omit all 15 unrecorded workers. The dashboard will be stale until `runtime.json` is reconciled; no fix was applied by this audit.

### Reconciliation needed

Add the 15 missing worker records/statuses and the new roles to `runtime.json`, clear launched ids from `queue`, correct `atmosphere` status, and update the max-8 notes. Until then, live `list_agents` is the operative capacity and worker-status source.
