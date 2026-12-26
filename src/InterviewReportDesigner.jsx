import React, { useMemo, useRef, useState } from "react";
import { buildInterviewReport, reportTemplates } from "./interviewReport.mjs";
import meem from "./interview-report-meem.png";
import tbc from "./interview-report-tbc.png";
import ls from "./interview-report-landsterling.png";
const labels={tbc:"TBC / Land Sterling / MEEM",meem:"MEEM",standard:"Company / project"};
const css = `
 .vf-report {font: 12px/1.45 Arial,sans-serif;color:#132d42;background:white;text-align:left;direction:ltr}
 .vf-report *{box-sizing:border-box}
 .vf-page{padding:24px 28px;background:white;min-height:0;border-top:5px solid var(--brand);overflow-wrap:anywhere}
 .vf-report header{display:flex;justify-content:space-between;gap:12px;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:20px;font-size:10px;font-weight:800}
 .vf-brands{display:flex;align-items:center;gap:16px;flex-wrap:wrap;min-width:0}
 .vf-brands img{max-height:36px;max-width:150px;object-fit:contain}.vf-brands .ls{background:#142a41;padding:7px}
 .vf-report h1{font-size:25px;letter-spacing:-.5px;margin:0 0 5px;line-height:1.18;color:#142a41}
 .vf-report h2{font-size:15px;margin:20px 0 8px;color:#142a41}.vf-report h3{margin:7px 0;font-size:13px}
 .vf-badge{display:inline-block;background:#e2f1f1;color:var(--brand);font-size:10px;font-weight:800;padding:5px 8px;margin-top:8px}
 .vf-info,.vf-metrics,.vf-notes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:15px 0}
 .vf-info{background:#eef3f7;border-radius:6px;padding:14px}.vf-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}
 .vf-report small{display:block;color:#506579;font-weight:700;font-size:9px;text-transform:uppercase;letter-spacing:.3px}
 .vf-metric{padding:12px;border:1px solid #dce7ed;border-radius:6px}.vf-metric b{display:block;font-size:23px;line-height:1.2;color:var(--brand)}
 .vf-bar-row{display:grid;grid-template-columns:40% 1fr 42px;gap:9px;align-items:center;margin:8px 0;font-size:11px}
 .vf-bar{background:#edf2f5;border-radius:9px;height:10px;overflow:hidden}.vf-bar span{display:block;height:100%;background:var(--brand);border-radius:9px}
 .vf-note{background:#eef8f7;padding:12px;border-radius:7px}.vf-note.gap{background:#fff5e2}.vf-report ul{padding-left:17px;margin:7px 0}
 .vf-recommend{border-radius:6px;background:#142a41;color:white;padding:14px;margin-top:12px}.vf-recommend small{color:#b9d9d8}
 .vf-question{border:1px solid #dfe8ee;border-left:5px solid var(--brand);padding:12px;border-radius:6px;margin:10px 0;break-inside:avoid}
 .vf-qtop{display:flex;justify-content:space-between;gap:10px;color:var(--brand);font-weight:800;font-size:11px}
 .vf-field{display:grid;grid-template-columns:96px 1fr;gap:9px;margin-top:6px;font-size:11px}.vf-field strong{font-size:9px;text-transform:uppercase}
 .vf-report footer{border-top:1px solid #dce7ed;margin-top:18px;padding-top:8px;font-size:9px;color:#506579}
 @page{size:A4;margin:11mm}
 @media print{body{margin:0;background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact}.vf-page{padding:8px 0 0;border-top:5px solid var(--brand)}.vf-page+.vf-page{border-top:1px solid #dce7ed}.vf-question{break-inside:auto}.vf-qtop,.vf-question h3{break-after:avoid}.vf-field{break-inside:avoid}.vf-report footer{break-inside:avoid}.vf-report header{margin-bottom:14px}.vf-report h2{margin-top:14px}}
`;
const imageUrl=s=>new URL(s,window.location.href).href;
function Brands({template,customLogo}){return <div className="vf-brands">
  {template!=="standard"&&<img src={imageUrl(meem)} alt="MEEM"/>}
  {template==="tbc"&&<><img className="ls" src={imageUrl(ls)} alt="Land Sterling"/><img src={imageUrl(tbc)} alt="TBC"/></>}
  {template==="standard"&&customLogo&&<img src={customLogo} alt="Company logo"/>}
</div>}
function Head({template,subtitle,customLogo}){return <header><Brands template={template} customLogo={customLogo}/><span>INTERVIEW INTELLIGENCE / {subtitle}</span></header>}
function Foot(){return <footer>VisaFlow KSA · AI assessment based on recorded interview responses. This report is advisory, not a final employment decision.</footer>}
function Field({label,children}){return <div className="vf-field"><strong>{label}</strong><span>{children||"Not available"}</span></div>}
const fmt=(v)=>v==null?"Not assessed":`${Math.round(v*10)/10}%`;
function Report({data,template,brand,sections,heading,showEvidence,customLogo}) {
  // Natural print pagination: no fixed number of cards or forced blank pages.
  const live=/live|realtime|conversational/i.test(data.mode);
  return <article className="vf-report" style={{"--brand":brand}}>
    <section className="vf-page">
      <Head template={template} customLogo={customLogo} subtitle="EXECUTIVE SUMMARY"/>
      <h1>{heading}</h1><div>{data.role||"Interview"} · {data.project||data.campaign}</div>
      <span className="vf-badge">{live?"AI LIVE INTERVIEW":"AI INTERVIEW"}</span>
      <div className="vf-info"><div><small>Candidate</small><b>{data.name}</b></div><div><small>Interview date</small><b>{data.completed?new Date(data.completed).toLocaleString("en-GB",{timeZone:"Asia/Riyadh"}):"Not available"}</b></div><div><small>Session reference</small>{data.reference}</div><div><small>Language / mode</small>{[data.language,data.mode].filter(Boolean).join(" / ")||"Not available"}</div></div>
      <h2>Interview completion &amp; score</h2>
      <div className="vf-metrics"><div className="vf-metric"><b>{fmt(data.score)}</b><small>Stored overall score</small></div><div className="vf-metric"><b>{data.duration||"—"}</b><small>Session duration</small></div><div className="vf-metric"><b>{data.assessed} / {data.expected??"?"}</b><small>Questions assessed</small></div></div>
      <div><small>Score basis</small>{data.scoreBasis} · Unweighted mean of assessed answers: {fmt(data.meanScore)}. Scores are advisory.</div>
      {data.expected!==null&&data.assessed<data.expected&&<div>Coverage incomplete: {data.expected-data.assessed} questions have no score supported by candidate evidence. Human review required.</div>}
      {sections.includes("competency")&&data.competencies.length>0&&<><h2>Competency performance</h2><small>Mean of saved scored answers per competency</small>{data.competencies.map(c=><div className="vf-bar-row" key={c.label}><span>{c.label} ({c.count})</span><div className="vf-bar"><span style={{width:fmt(c.score)}}/></div><b>{fmt(c.score)}</b></div>)}</>}
      {sections.includes("summary")&&<><h2>Executive assessment</h2><p>{data.summary||"AI summary not available."}</p><div className="vf-notes"><div className="vf-note"><small>Strengths</small><ul>{(data.strengths.length?data.strengths:["No saved strengths."]).map((s,i)=><li key={i}>{s}</li>)}</ul></div><div className="vf-note gap"><small>Development priorities</small><ul>{(data.concerns.length?data.concerns:["No saved concerns."]).map((s,i)=><li key={i}>{s}</li>)}</ul></div></div></>}
      {sections.includes("recommendation")&&<div className="vf-recommend"><small>AI recommendation · advisory only</small><h3>{data.recommendation||"Not available"}</h3><div>{data.reasoning}</div></div>}
      <Foot/>
    </section>
    {sections.includes("questions")&&<section className="vf-page">
      <Head template={template} customLogo={customLogo} subtitle="QUESTION & ANSWER REVIEW"/><h1>Question-level assessment</h1><div>{data.name} · {data.role}</div>
      {data.rows.map((r,i)=><div className="vf-question" key={r.id||i}><div className="vf-qtop"><span>Q{String(r.order??"?").padStart(2,"0")} · {r.competency}</span><span>{fmt(r.score)}{r.weight!=null? ` · Weight ${r.weight}`:""}</span></div><h3>{r.question}</h3>{r.time&&<small>Timecode {r.time}</small>}<Field label={r.summaryType}>{r.summary||"No transcript available; not assessed."}</Field>{showEvidence&&<Field label="Verified excerpt">{r.evidence||"No exact matching evidence excerpt saved."}</Field>}{r.assessment&&<Field label="AI feedback">{r.assessment}</Field>}<Field label="Score rationale">{r.rationale||(r.score==null?"Not assessed": "No saved rationale")}</Field></div>)}
      <Foot/>
    </section>}
  </article>
}
export default function InterviewReportDesigner({companyId,session,answers,campaign,campaignCandidate}) {
  const data=useMemo(()=>buildInterviewReport({companyId,session,answers,campaign,campaignCandidate}),[companyId,session,answers,campaign,campaignCandidate]);
  const options=reportTemplates(companyId,campaign);
  const prefKey=`visaflow:interview-report-template:v1:${companyId}:${campaign?.id}`;
  const [open,setOpen]=useState(false),[saved,setSaved]=useState(()=>{try{return JSON.parse(localStorage.getItem(prefKey)||"null")||{}}catch{return{}}});
  const template=options.includes(saved.template)?saved.template:options[0];
  const [notice,setNotice]=useState("");
  const customLogo=template==="standard" && typeof saved.customLogo==="string" && /^data:image\/(png|jpeg);base64,[a-z0-9+/=]+$/i.test(saved.customLogo) ? saved.customLogo : "";
  const printRef=useRef(null);
  const heading=typeof saved.heading==="string"&&saved.heading.trim()?saved.heading.slice(0,120):"Technical Interview Assessment";
  const brand=/^#[0-9a-f]{6}$/i.test(saved.brand||"")?saved.brand:"#087f80";
  const allSections=["competency","summary","recommendation","questions"];
  const sections=Array.isArray(saved.sections)?allSections.filter(s=>saved.sections.includes(s)):allSections;
  function update(next){const value={...saved,...next};setSaved(value);try{localStorage.setItem(prefKey,JSON.stringify(value))}catch{/* preference is session-only if storage unavailable */}}
  async function uploadLogo(event){
    const file=event.target.files?.[0];event.target.value="";
    if(!file)return;
    if(!["image/png","image/jpeg"].includes(file.type)||file.size>350000){setNotice("Choose a PNG or JPG image under 350 KB.");return}
    try {
      const bitmap=await createImageBitmap(file);
      const canvas=document.createElement("canvas");
      const ratio=Math.min(1,500/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.max(1,Math.round(bitmap.width*ratio));canvas.height=Math.max(1,Math.round(bitmap.height*ratio));
      canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
      const logo=canvas.toDataURL("image/png");
      if(logo.length>500000){setNotice("Logo image is too large. Select a smaller image.");return}
      update({customLogo:logo});setNotice("");
    } catch {setNotice("Unable to read that image. Choose a valid PNG or JPG.");}
  }
  function download(){
    if(!printRef.current)return;
    // Transfer only the already-rendered, authorized report, never HTML assembled from interview strings.
    const w=window.open("","_blank");
    if(!w){setNotice("Allow pop-ups, then try again.");return}
    w.opener=null; const doc=w.document;doc.title="VisaFlow interview report";
    const style=doc.createElement("style");style.textContent=css;doc.head.append(style);
    doc.body.append(doc.importNode(printRef.current.firstElementChild,true));
    Promise.all(Array.from(doc.images).map(img=>img.decode().catch(()=>null))).then(()=>{w.focus();w.print()});
  }
  if(!data)return null;
  return <div style={{margin:"16px 0",border:"1px solid #dce7ef",padding:14,borderRadius:10}}>
    <button className="light-btn" type="button" onClick={()=>setOpen(v=>!v)}>{open?"Close report designer":"Design / Export PDF report"}</button>
    {open&&<><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(185px,1fr))",gap:12,margin:"16px 0",alignItems:"end"}}>
      <label>Report template<select value={template} onChange={e=>update({template:e.target.value})}>{options.map(t=><option key={t} value={t}>{labels[t]}</option>)}</select></label>
      <label>Report title<input maxLength={120} value={heading} onChange={e=>update({heading:e.target.value})}/></label>
      <label>Accent color<input type="color" value={brand} onChange={e=>update({brand:e.target.value})}/></label>
      {template==="standard"&&<label>Company logo (optional)<input type="file" accept="image/png,image/jpeg" onChange={uploadLogo}/>{customLogo&&<button type="button" className="light-btn" onClick={()=>update({customLogo:""})}>Remove logo</button>}</label>}
      <button type="button" className="light-btn" onClick={download}>Print / Save as PDF</button>
    </div><div style={{display:"flex",flexWrap:"wrap",gap:14,marginBottom:10}}>{allSections.map(s=><label key={s}><input type="checkbox" checked={sections.includes(s)} onChange={e=>update({sections:e.target.checked?[...sections,s]:sections.filter(x=>x!==s)})}/> {s}</label>)}<label><input type="checkbox" checked={saved.showEvidence!==false} onChange={e=>update({showEvidence:e.target.checked})}/> verified evidence</label></div>
    <small>Layout preferences are saved in this browser for this campaign. The report uses the saved interview results; no new AI analysis is run. For PDF export, turn off browser Headers and footers in print settings.</small>
    {notice&&<p role="alert">{notice}</p>}
    <div style={{maxHeight:"75vh",overflow:"auto",background:"#eef3f5",padding:12,marginTop:12}}><style>{css}</style><div ref={printRef}><Report data={data} template={template} customLogo={customLogo} brand={brand} sections={sections} heading={heading} showEvidence={saved.showEvidence!==false}/></div></div></>}
  </div>
}
