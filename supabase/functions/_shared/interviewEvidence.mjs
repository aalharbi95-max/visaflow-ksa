// The role marker is written by our recorder, not inferred by an AI evaluator.
const roleLine = /^\s*(Candidate|AI Interviewer|Interviewer|Assistant|User):\s*(.*)$/i;
export function captureCandidateTurns(turns) {
  return (Array.isArray(turns) ? turns : []).filter(t => typeof t === "string" && t.trim()).flatMap(t => t.trim().split(/\r?\n/).map(line => "Candidate: " + line)).join("\n");
}
export function candidateEvidence(value, { live = false } = {}) {
  const text = typeof value === "string" ? value.trim() : "";
  if (!text) return "";
  const lines = text.split(/\r?\n/);
  const labeled = lines.some(line => roleLine.test(line));
  // Historical live fallback may contain a model-authored summary rather than actual speech.
  if (!labeled) return live ? "" : text;
  let candidate = false;
  const output = [];
  for (const line of lines) {
    const match = line.match(roleLine);
    if (match) {
      candidate = match[1].toLowerCase() === "candidate";
      if (candidate && match[2].trim()) output.push(match[2].trim());
    } else if (candidate && line.trim()) output.push(line.trim());
  }
  return output.join("\n").trim();
}
const norm = s => String(s ?? "").replace(/\s+/g," ").trim();
export function verifiedExcerpts(values, transcript) {
  const source = norm(transcript);
  return (Array.isArray(values) ? values : []).filter(v => typeof v === "string").map(v => norm(v).replace(/^["“”‘’']|["“”‘’']$/g,"").trim()).filter(v => v && source.includes(v));
}
export function scoreWeight(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 10;
}
export function weightedAnswerScore(rows) {
  let num = 0, den = 0;
  for (const r of rows) {
    const s = r.score;
    if (typeof s !== "number" || !Number.isFinite(s) || s < 0 || s > 100) continue;
    const w = scoreWeight(r.weight);
    num += s*w; den += w;
  }
  return den ? Math.round(num/den*10)/10 : null;
}
