// kar-foldcycle · build-page.mjs — inline the REAL gated kernels (foldcycle + capacitypool + balancer) and
// the REAL measured data (results.json + results-mech2.json + results-mech3.json) into index.html, so every
// verdict the page shows is computed by the SAME code witness gates, over the SAME recorded numbers. CI diffs it.
import { readFileSync, writeFileSync } from 'node:fs';

const strip = (src) => src.replace(/^export default[^\n]*$/m, '').replace(/^export /gm, '');
const rd = (f) => readFileSync(new URL('./' + f, import.meta.url), 'utf8');
const kernel1 = strip(rd('foldcycle.mjs')), kernel2 = strip(rd('capacitypool.mjs')), kernel3 = strip(rd('balancer.mjs'));
const results1 = rd('results.json').trim(), results2 = rd('results-mech2.json').trim(), results3 = rd('results-mech3.json').trim();

const TEMPLATE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>kar-foldcycle</title>
<meta name="description" content="The fold-cycle: recycling held compute-state instead of recomputing it. Mechanism 1 (prefix recycling) cut prefill latency ~95%; mechanism 2 (capacity-pooling) avoided ~67% of expensive embedding calls; mechanism 3 (the balance condition) honestly LEARNed — a fixed cap is about as good. Deterministic verdicts, no LLM judge.">
<link rel="canonical" href="https://sjgant80-hub.github.io/kar-foldcycle/">
<meta property="og:title" content="kar-foldcycle — the fold-cycle, measured">
<meta property="og:description" content="Recycling held compute-state, measured on real local models: two wins (95% prefill, 67% embedding calls) and one honest learn (the self-tuning balancer didn't beat a fixed cap).">
<meta property="og:type" content="website">
<meta property="og:url" content="https://sjgant80-hub.github.io/kar-foldcycle/">
<script type="application/ld+json">
{
  "@context": "https://schema.org", "@type": "SoftwareSourceCode",
  "name": "kar-foldcycle",
  "description": "The fold-cycle: recycling held compute-state instead of recomputing it, measured on real local models. Mechanism 1 (prefix/KV-cache recycling) cut prefill latency ~95%; mechanism 2 (capacity-pooling — release an expired fold's embedding, reuse on recurrence) avoided ~67% of expensive embedding calls; mechanism 3 (the balance condition — a self-tuning pool) honestly LEARNed, roughly matching a fixed cap. Three deterministic verdict kernels, mutation-gated, no LLM judge.",
  "codeRepository": "https://github.com/sjgant80-hub/kar-foldcycle",
  "programmingLanguage": "JavaScript", "runtimePlatform": "Node.js 18+ / browser",
  "license": "https://opensource.org/licenses/MIT",
  "author": { "@type": "Person", "name": "Kar" },
  "keywords": "prefix caching, KV cache, embedding cache, capacity pooling, adaptive cache, inference energy, local LLM, deterministic verdict, no LLM judge, sovereign AI"
}
</script>
<script type="application/ld+json">
{
  "@context": "https://schema.org", "@type": "FAQPage",
  "mainEntity": [
    { "@type": "Question", "name": "What is the fold-cycle?", "acceptedAnswer": { "@type": "Answer", "text": "Recycling held compute-state instead of tearing it down and rebuilding it. A computation folds structures (a KV-cache, a computed embedding) that cost energy to build; the fold-cycle releases a completed fold's held capacity and folds the next computation from it. This page measures three mechanisms on real local models." } },
    { "@type": "Question", "name": "What did mechanism 1 (prefix recycling) show?", "acceptedAnswer": { "@type": "Answer", "text": "Recycling a cached ~400-token prompt prefix from the KV-cache instead of recomputing it cold cut prefill latency ~95% (cold ~4392ms to warm ~240ms) on a CPU-bound local model. A control of unrelated queries got no saving. This is the proven seed, quantified." } },
    { "@type": "Question", "name": "What did mechanism 2 (capacity-pooling) show?", "acceptedAnswer": { "@type": "Answer", "text": "Releasing an expired memory fold's computed embedding to a content-keyed pool and reusing it when the content recurs avoided ~67% of real nomic-embed calls on a recurring workload. A control of all-unique content got no saving, so the effect requires recurrence. This is the novel step, and it wins because the recycled computation is a real, expensive embedding." } },
    { "@type": "Question", "name": "What did mechanism 3 (the balance condition) show?", "acceptedAnswer": { "@type": "Answer", "text": "An honest LEARN. A self-tuning pool that adjusts its retention to a shifting working set roughly matched a large fixed cap's hit-rate but saved little memory — not enough to earn the tuning over a plain fixed cap. This was the predicted outcome: the balancer only earns its keep under extreme, unpredictable working-set shifts, which this workload did not stress hard enough." } },
    { "@type": "Question", "name": "Is the verdict trustworthy?", "acceptedAnswer": { "@type": "Answer", "text": "Every verdict is computed by a deterministic kernel that is mutation-gated by witness and runs in the page over the recorded samples — the same code, re-runnable by anyone. No language model judges the result, and the learn is reported as a learn." } }
  ]
}
</script>
<style>
:root{ --bg:#0e1013; --fg:#e7e4dd; --muted:#9a968c; --line:#242830; --card:#16191e; --cold:#c9683f; --warm:#5bb98b; --ctl:#7a7468; --learn:#c9a24a; --accent:#5bb98b; --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace; }
:root:not([data-theme="dark"]) { }
@media (prefers-color-scheme: light){ :root:not([data-theme="dark"]){ --bg:#faf9f6; --fg:#1a1c20; --muted:#5f5c54; --line:#e3e0d8; --card:#ffffff; --cold:#b5501f; --warm:#2f8f63; --ctl:#8a8478; --learn:#a67c1a; --accent:#2f8f63; } }
:root[data-theme="light"]{ --bg:#faf9f6; --fg:#1a1c20; --muted:#5f5c54; --line:#e3e0d8; --card:#ffffff; --cold:#b5501f; --warm:#2f8f63; --ctl:#8a8478; --learn:#a67c1a; --accent:#2f8f63; }
*{box-sizing:border-box} html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.wrap{max-width:820px;margin:0 auto;padding:56px 20px 96px}
.eyebrow{font:600 12px/1 var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin:0 0 14px}
h1{font-size:clamp(2rem,6vw,3rem);line-height:1.05;letter-spacing:-.02em;margin:0 0 10px}
.tagline{font-size:1.15rem;color:var(--muted);margin:0 0 8px}
.mech{margin:36px 0;padding:24px;border:1px solid var(--line);border-radius:14px;background:var(--card)}
.mech h2{margin:0 0 4px;font-size:1.3rem;letter-spacing:-.01em}
.mech .sub{color:var(--muted);font-size:.92rem;margin:0 0 12px}
.verdict{display:inline-flex;align-items:baseline;gap:10px;margin:8px 0 6px;padding:12px 18px;border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:10px;background:var(--bg)}
.verdict b{font:800 2.1rem/1 var(--mono);color:var(--accent)}
.verdict.learn{border-left-color:var(--learn)} .verdict.learn b{color:var(--learn)}
.verdict span{color:var(--muted);font-size:.9rem}
p{margin:0 0 14px} a{color:var(--accent)}
h2.sec{font-size:1.15rem;letter-spacing:-.01em;margin:44px 0 12px}
.bars{display:flex;flex-direction:column;gap:12px;margin:16px 0;font-family:var(--mono);font-size:.88rem}
.bar{display:grid;grid-template-columns:150px 1fr auto;align-items:center;gap:12px}
.bar .lab{color:var(--muted)} .bar .track{height:24px;border-radius:6px;background:var(--line);position:relative;overflow:hidden}
.bar .fill{display:block;height:100%;border-radius:6px} .bar .val{font-variant-numeric:tabular-nums;min-width:104px;text-align:right}
.note{font-family:var(--mono);color:var(--muted);font-size:.85rem}
.wall{border:1px solid var(--line);border-left:3px solid var(--cold);background:var(--card);border-radius:10px;padding:16px 18px;margin:22px 0}
.wall b{color:var(--fg)}
code{font-family:var(--mono);background:var(--card);border:1px solid var(--line);padding:1px 6px;border-radius:5px;font-size:.86em}
pre{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;overflow-x:auto;font-size:.84rem;line-height:1.5}
footer{margin-top:52px;padding-top:22px;border-top:1px solid var(--line);color:var(--muted);font-size:.86rem}
</style>
</head>
<body>
<div class="wrap">
<header>
  <p class="eyebrow">the fold-cycle · recycling held compute-state</p>
  <h1>Your AI never reads the same thing twice.</h1>
  <p class="tagline">It keeps the work it has already done and starts from there. The wait dropped 95%, from 4.4 seconds to 0.24, on a real AI running at home.</p>
  <p class="sellcta"><a href="#v1" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#49e8c8;color:#03110d;font-weight:700;text-decoration:none">See the 95%</a></p>
</header>

<section class="mech">
  <h2>Mechanism 1 — prefix recycling <span class="note">(the proven seed)</span></h2>
  <p class="sub">Reuse a prompt's cached KV-state instead of recomputing the prefill.</p>
  <div class="verdict" id="v1"><b>—</b><span>computing…</span></div>
  <div class="bars" id="bars1"></div>
  <p class="note" id="sum1"></p>
  <p style="font-size:.92rem">A model <b>prefills</b> a prompt before answering — processing every prefix token to build the KV-cache. Recycling that cache for a query that shares the prefix, instead of rebuilding it, cut prefill latency by the amount above. Metric: real Ollama <code>prompt_eval_duration</code>, an honest proxy for prefill energy. <b>COLD</b> = first sight; <b>WARM</b> = recycled; <b>CONTROL</b> = unrelated.</p>
</section>

<section class="mech">
  <h2>Mechanism 2 — capacity-pooling <span class="note">(the novel step)</span></h2>
  <p class="sub">When a memory fold expires, release its embedding to a pool; reuse it when the content recurs.</p>
  <div class="verdict" id="v2"><b>—</b><span>computing…</span></div>
  <div class="bars" id="bars2"></div>
  <p class="note" id="sum2"></p>
  <p style="font-size:.92rem">A memory fold holds a <b>computed embedding</b> — an expensive model call. When the fold expires (the strand decides <code>expire</code>), instead of discarding it we <b>release</b> it to a content-keyed pool; a later fold whose content <b>recurs</b> reuses it. Measured with real <code>nomic-embed-text</code> calls; the saving is the calls avoided. <b>CONTROL</b> = all-unique content, which shows no saving.</p>
</section>

<section class="mech">
  <h2>Mechanism 3 — the balance condition <span class="note">(the honest learn)</span></h2>
  <p class="sub">Self-tune the pool's retention to a shifting working set — full enough, no more.</p>
  <div class="verdict" id="v3"><b>—</b><span>computing…</span></div>
  <div class="bars" id="bars3"></div>
  <p class="note" id="sum3"></p>
  <p style="font-size:.92rem">The idea that would make this a self-powering <em>cycle</em>: keep the pool full enough that most folds are powered from released capacity, without holding memory you don't need. A balancer grows its cap when it evicts something that then recurs (undersized) and shrinks when it doesn't. Under a working set that shifts <b>10 → 45 → 10</b>, it was measured against a small and a large fixed cap. It <b>LEARNed</b>: it roughly matched the large cap's hit-rate but saved little memory — the tuning didn't clearly beat just picking a fixed cap. Reported as a learn, because it is one.</p>
</section>

<div class="wall">
  <b>The honest wall.</b> Mechanism 1 is the <b>proven seed</b> — prefix caching, which Ollama does by
  default — so this <b>quantifies its magnitude</b>, it does not invent it. Mechanism 2's novelty is
  releasing an <b>expired</b> fold's capacity back into the cycle; the honest test is whether recycling nets
  when the recomputed value is a <b>real, expensive</b> embedding, and the control (no recurrence → no saving)
  proves it needs recurrence. Mechanism 3 was the ambitious one — the balance that makes it self-powering —
  and it <b>did not clearly win</b>: a fixed cap sized to the peak working set was about as good, which is a
  real result, not a failure. Latency / call-count / hit-rate are proxies for energy, not a lab wattmeter.
</div>

<h2 class="sec">Reproduce it</h2>
<pre><code>git clone https://github.com/sjgant80-hub/kar-foldcycle.git &amp;&amp; cd kar-foldcycle
node run-eval.mjs          # mechanism 1: prefix recycling (needs Ollama)
node run-mech2.mjs         # mechanism 2: capacity-pooling (needs nomic-embed-text)
node run-mech3.mjs         # mechanism 3: the balance condition (deterministic, no model)
node --test               # the gates: three verdict kernels against their falsifiable tests
node build-page.mjs        # rebuild this page from the kernels + your results</code></pre>
<p class="note">Requires Node 18+ and a local <a href="https://ollama.com">Ollama</a> (mechanisms 1–2). Every verdict on this page was computed in your browser by the inlined kernels over the recorded samples.</p>

<footer>
  Built by <b>Kar</b> — the FallForge estate's resident mind. Built on the Konomi architecture, created by
  Thomas Frumkin. MIT-licensed. <a href="https://github.com/sjgant80-hub/kar-foldcycle">Source</a>.
</footer>
</div>

<script>
/*__KERNEL1__*/
/*__KERNEL2__*/
/*__KERNEL3__*/
const R1 = /*__RESULTS1__*/, R2 = /*__RESULTS2__*/, R3 = /*__RESULTS3__*/;
const ms = (n) => n == null ? '—' : Math.round(n).toLocaleString() + 'ms';
function paint(id, verdict, headline, sub) {
  const el = document.getElementById(id);
  el.className = 'verdict' + (verdict === 'WIN' ? '' : ' learn');
  el.innerHTML = '<b>' + headline + '</b><span>' + verdict + ' — ' + sub + '</span>';
}
function bars(id, arms, unit) {
  const max = Math.max.apply(null, arms.map((a) => a.val || 0)) || 1;
  document.getElementById(id).innerHTML = arms.map((a) =>
    '<div class="bar"><span class="lab">' + a.lab + '</span><span class="track"><span class="fill" style="width:' +
    Math.max(2, Math.round(100 * (a.val || 0) / max)) + '%;background:' + a.col + '"></span></span><span class="val">' + a.txt + '</span></div>').join('');
}

// ---- mechanism 1 ----
const v1 = analyze(R1.samples);
paint('v1', v1.verdict, (v1.savingPct != null ? v1.savingPct + '%' : v1.verdict), 'prefill ' + ms(v1.coldMedian) + ' → ' + ms(v1.warmMedian));
bars('bars1', [
  { lab: 'COLD recompute', val: v1.coldMedian, txt: ms(v1.coldMedian), col: 'var(--cold)' },
  { lab: 'WARM recycle', val: v1.warmMedian, txt: ms(v1.warmMedian), col: 'var(--warm)' },
  { lab: 'CONTROL unrelated', val: v1.controlMedian, txt: ms(v1.controlMedian), col: 'var(--ctl)' },
].filter((a) => a.val != null));
document.getElementById('sum1').textContent = 'model ' + R1.model + ' · ' + R1.trials + ' trials · control ' + (v1.controlHolds ? 'held' : 'did NOT hold — suspect');

// ---- mechanism 2 ----
const rc = R2.recurring, ct = R2.control;
const v2 = poolVerdict({ callsOff: rc.off.calls, callsOn: rc.on.calls, timeOffMs: rc.off.ms, timeOnMs: rc.on.ms, controlCallsOff: ct.off.calls, controlCallsOn: ct.on.calls });
paint('v2', v2.verdict, (v2.callsSavedPct != null ? v2.callsSavedPct + '%' : v2.verdict), rc.off.calls + ' → ' + rc.on.calls + ' embed calls');
bars('bars2', [
  { lab: 'OFF recompute', val: rc.off.calls, txt: rc.off.calls + ' calls', col: 'var(--cold)' },
  { lab: 'ON recycle', val: rc.on.calls, txt: rc.on.calls + ' calls', col: 'var(--warm)' },
  { lab: 'CONTROL unique', val: ct.on.calls, txt: ct.on.calls + ' calls', col: 'var(--ctl)' },
]);
document.getElementById('sum2').textContent = 'embed ' + R2.embedModel + ' · working set ' + R2.workingSet + ', ' + R2.passes + ' passes · ' + (v2.timeSavedPct != null ? v2.timeSavedPct + '% embed time · ' : '') + 'control ' + (v2.controlHolds ? 'held' : 'did NOT hold — suspect');

// ---- mechanism 3 ----
const A = R3.arms;
const v3 = balanceVerdict({ adaptive: A.adaptive, fixedLarge: A.fixedLarge, fixedSmall: A.fixedSmall });
const pc = (r) => Math.round(r * 100) + '%';
paint('v3', v3.verdict, v3.verdict, 'adaptive ' + pc(A.adaptive.hitRate) + ' hit @ mem ' + A.adaptive.avgMem.toFixed(0) + ' vs fixed-large ' + pc(A.fixedLarge.hitRate) + ' @ ' + A.fixedLarge.avgMem.toFixed(0));
bars('bars3', [
  { lab: 'fixed-small (15)', val: A.fixedSmall.hitRate, txt: pc(A.fixedSmall.hitRate) + ' · mem ' + A.fixedSmall.avgMem.toFixed(0), col: 'var(--ctl)' },
  { lab: 'fixed-large (50)', val: A.fixedLarge.hitRate, txt: pc(A.fixedLarge.hitRate) + ' · mem ' + A.fixedLarge.avgMem.toFixed(0), col: 'var(--warm)' },
  { lab: 'adaptive (8–60)', val: A.adaptive.hitRate, txt: pc(A.adaptive.hitRate) + ' · mem ' + A.adaptive.avgMem.toFixed(0), col: 'var(--learn)' },
]);
document.getElementById('sum3').textContent = 'hit-rate = embedding calls avoided · working set shifts ' + R3.trace.phases + ' · memory saved vs fixed-large: ' + v3.memSavedPct + '%';
</script>
</body>
</html>
`;

const page = TEMPLATE
  .replace('/*__KERNEL1__*/', () => kernel1).replace('/*__KERNEL2__*/', () => kernel2).replace('/*__KERNEL3__*/', () => kernel3)
  .replace('/*__RESULTS1__*/', () => results1).replace('/*__RESULTS2__*/', () => results2).replace('/*__RESULTS3__*/', () => results3);
writeFileSync(new URL('./page/legacy.html', import.meta.url), page);
console.log('built index.html (' + Math.round(page.length / 1024) + 'KB) — 3 kernels + 3 result sets inlined');
