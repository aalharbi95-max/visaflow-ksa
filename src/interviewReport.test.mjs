import {test} from "node:test";
import assert from "node:assert/strict";
import {buildInterviewReport,reportTemplates,validScore,MEEM_COMPANY_ID} from "./interviewReport.mjs";
const campaign={id:"C1",company_id:MEEM_COMPANY_ID,project_name:"TBC Contract 2",campaign_name:"FM Supervisor"};
const session={id:"S1",company_id:MEEM_COMPANY_ID,status:"Completed",analysis_status:"Completed",overall_score:9,total_questions:12,interaction_mode:"Live Conversational",interview_mode:"Voice",started_at:"2026-12-23T04:00:00Z",completed_at:"2026-12-23T04:10:00Z"};
const candidate={campaign_id:"C1",session_id:"S1"};
const answers=[{id:"A1",company_id:MEEM_COMPANY_ID,session_id:"S1",question_order:1,answer_status:"Analyzed",ai_score:0,answer_text:"I checked the site before approval.",evidence:["invented claim","checked the site"],competency:"Safety"},
{id:"A2",company_id:MEEM_COMPANY_ID,session_id:"S1",question_order:2,answer_status:"Skipped",ai_score:0,answer_text:""},
{id:"A3",company_id:"other",session_id:"S1",answer_status:"Analyzed",ai_score:100,answer_text:"foreign tenant"},
{id:"A4",company_id:MEEM_COMPANY_ID,session_id:"other",answer_status:"Analyzed",ai_score:100,answer_text:"other interview"}];
const args={companyId:MEEM_COMPANY_ID,campaign,session,answers,campaignCandidate:candidate};
test("brands limited to MEEM and actual TBC project",()=>{
 assert.deepEqual(reportTemplates(MEEM_COMPANY_ID,campaign),["tbc","meem"]);
 assert.deepEqual(reportTemplates(MEEM_COMPANY_ID,{project_name:"Hospital"}),["meem"]);
 assert.deepEqual(reportTemplates("other",campaign),["standard"]);
});
test("exact stored score and truthful coverage, missing marks are not zero",()=>{
 const r=buildInterviewReport(args);
 assert.equal(r.score,9);assert.equal(r.rows.length,2);assert.equal(r.assessed,1);assert.equal(r.expected,12);
 assert.equal(r.rows[0].score,0);assert.equal(r.rows[0].evidence,"checked the site");
 assert.equal(r.rows[1].score,null);assert.equal(r.duration,"10m 00s");
 assert.match(r.mode,/Live Conversational/);assert.equal(validScore(null),null);assert.equal(validScore(101),null);
});
test("deny mismatches and incomplete analysis",()=>{
 assert.equal(buildInterviewReport({...args,companyId:"other"}),null);
 assert.equal(buildInterviewReport({...args,campaignCandidate:{...candidate,campaign_id:"other"}}),null);
 assert.equal(buildInterviewReport({...args,session:{...session,analysis_status:"Pending"}}),null);
});
