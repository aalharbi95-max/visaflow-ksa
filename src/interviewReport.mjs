export const MEEM_COMPANY_ID = "038fdb37-5989-4233-b6bd-8c17af359548";
export function reportTemplates(companyId, campaign) {
  if (String(companyId) !== MEEM_COMPANY_ID) return ["standard"];
  const tbc = /(^|[^a-z0-9])TBC([^a-z0-9]|$)/i.test([campaign?.campaign_name, campaign?.project_name].filter(Boolean).join(" "));
  return tbc ? ["tbc", "meem"] : ["meem"];
}
const short = (v, max=450) => typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0,max) : "";
export function validScore(value) {
  if (value === null || value === undefined || value === "" || !["number","string"].includes(typeof value)) return null;
  const n=Number(value); return Number.isFinite(n) && n>=0 && n<=100 ? n : null;
}
function list(v) {return Array.isArray(v) ? v.filter(x=>typeof x==="string" && x.trim()).slice(0,5).map(x=>short(x,350)) : []}
function date(v){const n=Date.parse(v); return Number.isFinite(n)?n:null}
function clock(seconds){if(!Number.isFinite(seconds)||seconds<0)return null;const n=Math.floor(seconds);return `${Math.floor(n/60)}m ${String(n%60).padStart(2,"0")}s`}
export function buildInterviewReport({companyId, session, answers, campaign, campaignCandidate}) {
  if (!companyId || String(session?.company_id) !== String(companyId) || !session?.id ||
      String(campaign?.company_id) !== String(companyId) ||
      String(campaignCandidate?.campaign_id) !== String(campaign?.id) ||
      String(campaignCandidate?.session_id) !== String(session.id)) return null;
  if (session.status !== "Completed" || session.analysis_status !== "Completed") return null;
  const start=date(session.started_at), end=date(session.completed_at);
  const rows=(answers||[]).filter(a=>String(a.company_id)===String(companyId)&&String(a.session_id)===String(session.id))
    .sort((a,b)=>Number(a.question_order||0)-Number(b.question_order||0)).map(a=>{
      const transcript=short(a.answer_text,100000);
      // Never label a model-generated evidence note as a verbatim quotation. Preserve only verified text.
      const scored = a.answer_status === "Analyzed" && !!transcript;
      const score = scored ? validScore(a.ai_score) : null;
      const storedSummary=score!==null ? short(a.answer_summary,300) : "";
      const excerpt=transcript.length>220 ? transcript.slice(0,220).trimEnd()+"…" : transcript;
      const evidence=list(a.evidence).map(t=>t.replace(/^[“"']|[”"']$/g,"").trim()).find(t=>t&&transcript.includes(t))||"";
      const asked=date(a.asked_at);
      return {id:a.id,order:a.question_order,question:short(a.question_text_snapshot,600)||"Question unavailable",competency:short(a.competency||a.question_type,120)||"General",
        status:short(a.answer_status,40)||"Unknown",score,summary:storedSummary||excerpt,summaryType:storedSummary?"Answer summary":"Answer excerpt",
        evidence,assessment:score!==null?short(a.ai_feedback,350):"",rationale:score!==null?short(a.ai_reasoning,450):"",
        time: start!==null&&asked!==null ? clock((asked-start)/1000):null};
    });
  const competencies=Object.entries(rows.reduce((all,r)=>{if(r.score!==null)(all[r.competency]??=[]).push(r.score);return all},Object.create(null)))
    .map(([label,scores])=>({label,score:scores.reduce((a,b)=>a+b,0)/scores.length,count:scores.length}));
  return {name:short(session.candidate_name,180)||"Candidate",reference:short(String(session.id),80),role:short(session.profession||campaign.profession,180),
    campaign:short(campaign.campaign_name,200),project:short(campaign.project_name,180),language:short(session.language||campaign.language,80),
    mode:short([session.interaction_mode||campaign.interaction_mode,session.interview_mode||campaign.interview_mode].filter(Boolean).join(" / "),100),completed:session.completed_at, duration:start!==null&&end!==null?clock((end-start)/1000):null,
    score:validScore(session.overall_score),expected:Number.isInteger(Number(session.total_questions))&&Number(session.total_questions)>0?Number(session.total_questions):null,
    assessed:rows.filter(r=>r.score!==null).length,rows,competencies,
    summary:short(session.ai_summary,900),strengths:list(session.ai_strengths),concerns:list(session.ai_concerns),
    recommendation:short(session.ai_recommendation,180),reasoning:short(session.ai_reasoning,900)};
}
