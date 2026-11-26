/* ---------- DOCTOR ---------- */
const patName=()=>E(DB.patient.name);
VIEWS["doctor.inbox"]=()=>{
 const ls=DB.leads.filter(l=>l.doctor===S.doc).slice().reverse();
 return `${regCard()}<h2>Requests from patients</h2><p class="mu">Stage 0: patients who finished the assessment and asked for a call. Call them back and note how often the pattern is right.</p>
 ${ls.length?ls.map(l=>{const a=aById(l.assess);return `<div class="card"><h3>${patName()} · ${fd(l.when)} <span class="tag ${l.status==="new"?"a":"g"}">${l.status}</span></h3><p class="sm">Phone: <b>${E(l.phone)}</b></p>${a?sumHtml(a.sum):""}${l.status==="new"?`<button class="btn s" onclick="NC.markLead('${l.id}')">Mark as called</button>`:""}</div>`}).join(""):`<div class="card"><p class="mu">No requests yet. Switch to Patient, finish the assessment at Stage 0 and request a call.</p></div>`}`;
};
function markLead(id){DB.leads.find(l=>l.id===id).status="contacted";save();render()}
function flagsFor(ap){
 const ip=(DB.exams[ap.id]||{}).inp;let o=ip&&ip.status==="requested"?`<span class="tag w">In-person exam requested</span> `:"";
 if(ashRead(((DB.exams[ap.id]||{}).self||{}).ash).flags.length)o+=`<span class="tag w">Patient marked a warning sign</span> `;
 const r=DB.rx.find(x=>x.appt===ap.id);if(!r)return o;const lg=DB.follow.filter(f=>f.rx===r.id);
 if(lg.some(l=>l.side))o+=`<span class="tag w">Side effects reported</span> `;
 if(lg.length>=3&&lg[lg.length-1].hair>lg[0].hair)o+=`<span class="tag w">Shedding above baseline</span> `;
 return o;
}
VIEWS["doctor.appts"]=()=>{
 if(S.caseId)return caseSheet();
 const ls=DB.appts.filter(a=>a.doctor===S.doc).slice().reverse();
 return `<h2>Appointments</h2>${ls.length?ls.map(ap=>`<div class="card"><h3>${patName()} · ${E(ap.slot)} ${ap.review?`<span class="tag a">review</span> `:""}<span class="tag ${ap.status==="done"?"g":"a"}">${ap.status}</span></h3>${flagsFor(ap)}<p class="sm">Fee ${inr(ap.fee)}</p><button class="btn s" onclick="NC.openCase('${ap.id}')">${ap.status==="done"?"View case":"Open case sheet"}</button></div>`).join(""):`<div class="card"><p class="mu">No bookings yet. Switch to Patient and book this doctor.</p></div>`}`;
};
function openCase(id){S.caseId=id;S.draft={agree:"",pattern:"",err:"",other:"",tests:[],meds:[],treat:[],fdays:28,advice:"",exErr:""};render();scrollTo(0,0)}
function closeCase(){if($("ex_sys")){examRead();save()}S.caseId=null;render()}
function dr(k,v){S.draft[k]=v}
function pickAgree(v,el){S.draft.agree=v;S.draft.err="";[...el.parentNode.children].forEach(b=>b.classList.toggle("on",b===el));const e=$("agErr");if(e)e.remove()}
function testsFor(aid){
 const g=ALG[(AL.find(x=>x.id===aid)||{}).g];
 if(aid==="hair"||g==="Hair")return ["TSH","Ferritin","Haemoglobin","Vitamin B12","Vitamin D","Scalp check by a dermatologist"];
 const m={"Skin":["Complete blood count","TSH","Skin check by a dermatologist"],"Digestive":["Haemoglobin","Stool examination","Liver function tests","H. pylori test"],"Metabolic":["Fasting glucose","HbA1c","Lipid profile","TSH"],"Joints and muscles":["ESR and CRP","Uric acid","Vitamin D","X-ray of the affected area"],"Mental wellness":["TSH","Vitamin B12","Haemoglobin"],"Women's health":["Haemoglobin","TSH","Pelvic ultrasound","Prolactin"],"Lifestyle and preventive care":["Fasting glucose","Lipid profile","Complete blood count"]};
 return m[g]||["Complete blood count","TSH"];
}
window._testsFor=testsFor;
function drTest(t,on){const a=S.draft.tests;const i=a.indexOf(t);if(on&&i<0)a.push(t);if(!on&&i>=0)a.splice(i,1)}
function drAddMed(){
 const pid=$("mp").value,dose=$("md").value.trim(),q=parseInt($("mq").value,10)||1;
 if(!pid||!dose){toast("Choose a product and write the dose and duration");return}
 S.draft.meds.push({pid,dose,qty:q});render();
}
function drOtherTest(){const v=$("tother").value.trim();if(v&&!S.draft.tests.includes(v))S.draft.tests.push(v);render()}
function drDelMed(i){S.draft.meds.splice(i,1);render()}
function drAddTreat(){const n=$("tp").value,s=Math.min(14,Math.max(1,parseInt($("ts").value,10)||1));
 const ap=DB.appts.find(x=>x.id===S.caseId);if(ap&&catPreg(aById(ap.assess))&&PROC_INFO[n]&&PROC_INFO[n].sh){toast("Shodhana is not allowed when pregnancy or recent delivery is reported");return}
 S.draft.treat.push({name:n,sessions:s});render()}
function drDelTreat(i){S.draft.treat.splice(i,1);render()}
function caseSheet(){
 const ap=DB.appts.find(x=>x.id===S.caseId),a=aById(ap.assess),d=S.draft,done=ap.status==="done",aid=catAid(a),preg=catPreg(a);
 const back=`<button class="btn g s" onclick="NC.closeCase()">Back to appointments</button>`;
 if(done){const r=DB.rx.find(x=>x.appt===ap.id),c=DB.cases[ap.id]||{};return `${back}<h2>Case · ${patName()}</h2><div class="card"><h3>Patient summary</h3>${a?sumHtml(a.sum):""}</div>
 <div class="card"><h3>Your assessment</h3><p class="sm">Tool's pattern: <b>${c.agree==="yes"?"agreed":c.agree==="partly"?"partly agreed":"disagreed"}</b> · your pattern: <b>${E(c.pattern||"-")}</b></p>${examSummary(ap.id)}${r?`<p class="sm">Tests: ${E(r.tests.join(", ")||"none")}<br>Medicines: ${r.meds.map(m=>E(prod(m.pid).name)+" ("+E(m.dose)+")").join("; ")||"none"}<br>Treatment: ${r.treat.map(t=>E(t.name)+" × "+t.sessions).join("; ")||"none"}<br>Follow-up ${fd(r.follow)}</p>`:""}</div>`}
 const vp=DB.products.filter(p=>p.status==="approved"&&sup(p.sup).status==="verified");
 return `${back}<h2>Case sheet · ${patName()}</h2>
 <div class="card"><h3>1. Patient summary from the assessment</h3>${a?sumHtml(a.sum).replace("<details>","<details open>"):"<p>No assessment.</p>"}
 ${a&&a.sum.herbLock?`<div class="note sm"><b>Herb list was hidden from the patient</b>The tool hid herbs because of pregnancy, recent delivery, a medicine or thyroid disorder. Prescribe only after you have checked interactions.</div>`:""}</div>
 ${examCard(ap,a)}
 <div class="card"><h3>3. Your assessment (the tool does not diagnose)</h3>
 <p class="sm">Does the tool's pattern match your clinical judgement?</p>
 <div class="chips" id="agBox">${[["yes","Agree"],["partly","Partly"],["no","Disagree"]].map(x=>`<button class="${d.agree===x[0]?"on":""}" onclick="NC.pickAgree('${x[0]}',this)">${x[1]}</button>`).join("")}</div>
 ${d.err?`<p class="err" id="agErr">${E(d.err)}</p>`:""}<label class="sm">Your pattern<br><select onchange="NC.dr('pattern',this.value)"><option value="">Select</option>${["Vata","Pitta","Kapha","Vata-Pitta","Pitta-Kapha","Vata-Kapha","Needs tests first","Other"].map(x=>`<option ${d.pattern===x?"selected":""}>${x}</option>`).join("")}</select></label>
 <p class="sm" style="margin-top:8px">Tests advised</p><div>${testsFor(aid).concat(d.tests.filter(t=>!testsFor(aid).includes(t))).map(t=>`<label class="ck"><input type="checkbox" ${d.tests.includes(t)?"checked":""} onchange="NC.drTest('${t}',this.checked)"><span>${t}</span></label>`).join("")}<div class="fl" style="margin-top:6px"><input id="tother" placeholder="Another test" style="flex:1"><button class="btn g s" onclick="NC.drOtherTest()">Add test</button></div></div></div>
 ${S.stage>=2?fold("cs_med","4. Medicines (verified catalogue only)",`<p class="mu sm">You write the dose and duration. The tool never suggests a dose.</p>
 ${d.meds.length?`<table><tr><th>Product</th><th>Dose and duration</th><th>Qty</th><th></th></tr>${d.meds.map((m,i)=>`<tr><td>${E(prod(m.pid).name)}</td><td>${E(m.dose)}</td><td>${m.qty}</td><td><button class="btn g s" onclick="NC.drDelMed(${i})">Remove</button></td></tr>`).join("")}</table>`:""}
 <div class="fl"><select id="mp"><option value="">Product</option>${catOpts(vp,aid,p=>p.name+" · "+inr(p.price)+(p.hm?" (herbo-mineral)":""))}</select><input id="md" placeholder="Dose and duration" style="flex:1;min-width:150px"><label class="sm">Qty <input id="mq" type="number" min="1" value="1" style="width:70px"></label><button class="btn s" onclick="NC.drAddMed()">Add</button></div>`,true):`<div class="note sm"><b>Medicines</b>Locked until Stage 2.</div>`}
 ${S.stage>=3?fold("cs_treat","5. Clinic treatment (optional)",`${preg?`<div class="warn sm"><b>Pregnancy or recent delivery reported</b>Shodhana procedures (Vamana, Virechana, Basti, Nasya, Raktamokshana) are disabled in the list. The doctor decides what is safe.</div>`:""}${d.treat.length?`<ul class="sm">${d.treat.map((t,i)=>`<li>${E(t.name)} × ${t.sessions} <button class="btn g s" onclick="NC.drDelTreat(${i})">Remove</button></li>`).join("")}</ul>`:""}
 <div class="fl"><select id="tp">${procOpts(aid,preg)}</select><label class="sm">Sessions <input id="ts" type="number" min="1" max="14" value="3" style="width:70px"></label><button class="btn s" onclick="NC.drAddTreat()">Add</button></div>`,preg||d.treat.length>0):`<div class="note sm"><b>Clinic treatment</b>Locked until Stage 3.</div>`}
 ${fold("cs_advice","6. Advice and follow-up",`<textarea oninput="NC.dr('advice',this.value)" placeholder="Diet, lifestyle and care advice for the patient">${E(d.advice)}</textarea>
 <div class="fl"><label class="sm">Review after <select onchange="NC.dr('fdays',+this.value)">${[14,28,42,84].map(n=>`<option value="${n}" ${d.fdays===n?"selected":""}>${n} days</option>`).join("")}</select></label></div>`,d.advice.length>0)}
 <div class="rxbar"><button class="btn" style="width:100%" onclick="NC.issueRx()">Issue prescription and complete consult</button></div>`;
}
function issueRx(){
 const ap=DB.appts.find(x=>x.id===S.caseId),d=S.draft;
 if(!d.agree){d.err="Choose Agree, Partly or Disagree before you issue the prescription.";render();const b=$("agBox");if(b)b.scrollIntoView({block:"center",behavior:"smooth"});return}
 const xe=examIssueErr(ap);
 if(xe){d.exErr=xe;S.fold.cs_exam=true;save();render();const b=$("exCard");if(b)b.scrollIntoView({block:"center",behavior:"smooth"});return}
 const pa=aById(ap.assess);
 if(catPreg(pa)&&d.treat.some(t=>PROC_INFO[t.name]&&PROC_INFO[t.name].sh)){d.err="Remove the Shodhana treatment: pregnancy or recent delivery was reported.";render();return}
 if(d.meds.some(m=>{const p=prod(m.pid);return !p||p.status!=="approved"||sup(p.sup).status!=="verified"})){d.err="A medicine in the list is no longer approved. Remove it before issuing.";render();return}
 DB.cases[ap.id]={agree:d.agree,pattern:d.pattern};
 DB.rx.push({id:uid(),appt:ap.id,doctor:ap.doctor,when:new Date().toISOString(),tests:d.tests.slice(),meds:d.meds.slice(),treat:d.treat.slice(),advice:d.advice,follow:addDays(new Date(),d.fdays)});
 ap.status="done";S.caseId=null;save();toast("Prescription issued");render();
}
/* ---------- examination: modes, vitals, Ashtavidha, in-person routing ---------- */
const exm=id=>(DB.exams[id]=DB.exams[id]||{});
const EXF=[["nadi","Nadi (pulse)",1],["mutra","Mutra (urine)",0],["mala","Mala (stool)",0],["jihva","Jihva (tongue)",0],["shabda","Shabda (voice, speech)",0],["sparsha","Sparsha (touch, palpation)",1],["drik","Drik (eyes)",0],["akriti","Akriti (build, appearance)",0]];
const EXV=[["sys","BP upper (mmHg)"],["dia","BP lower (mmHg)"],["pul","Pulse (per min)"],["tmp","Temperature (°C)"],["wt","Weight (kg)"],["spo","SpO2 (%)"]];
function vitErr(v){
 const rg={sys:[60,260,"BP upper"],dia:[30,160,"BP lower"],pul:[30,220,"Pulse"],tmp:[30,45,"Temperature"],wt:[2,300,"Weight"],spo:[50,100,"SpO2"]};
 for(const k in rg){const x=String((v||{})[k]==null?"":v[k]).trim();if(x==="")continue;const n=Number(x);if(!isFinite(n)||n<rg[k][0]||n>rg[k][1])return rg[k][2]+" must be a number from "+rg[k][0]+" to "+rg[k][1]}
 if((String(v.sys||"").trim()==="")!==(String(v.dia||"").trim()===""))return "Enter both BP numbers, or leave both empty";
 if(String(v.sys||"").trim()&&Number(v.sys)<=Number(v.dia))return "BP upper must be higher than BP lower";
 return "";
}
const vitTxt=v=>{const o=[];if(v.sys&&v.dia)o.push("BP "+v.sys+"/"+v.dia);if(v.pul)o.push("pulse "+v.pul);if(v.tmp)o.push(v.tmp+" °C");if(v.wt)o.push(v.wt+" kg");if(v.spo)o.push("SpO2 "+v.spo+"%");return o.join(" · ")};
function examRead(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap||!$("ex_sys"))return null;
 const e=exm(ap.id).exam=exm(ap.id).exam||{},g=id=>$(id)?$(id).value.trim():"";
 e.v={};EXV.forEach(x=>{e.v[x[0]]=g("ex_"+x[0])});
 e.f={};EXF.forEach(x=>{e.f[x[0]]=g("ex_"+x[0])});e.f.other=g("ex_other");
 if(e.mode==="remote"){e.f.nadi="";e.f.sparsha=""}
 if($("ex_by"))e.by=g("ex_by");if($("ex_prk")){const z=g("ex_prk");e.prk=PRK_LABELS.indexOf(z)>=0?z:""}if($("ex_ack"))e.ack=$("ex_ack").checked;
 return e
}
const exHas=e=>!!e&&(Object.values(e.v||{}).some(x=>String(x).trim())||Object.values(e.f||{}).some(x=>String(x).trim()));
function examMode(m){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;
 const e=examRead()||(exm(ap.id).exam=exm(ap.id).exam||{});
 e.mode=m;if(m==="remote"){e.f=e.f||{};e.f.nadi="";e.f.sparsha=""}
 if(m==="assisted"&&!e.by){const ip=exm(ap.id).inp;if(ip&&ip.clinic&&cli(ip.clinic))e.by=cli(ip.clinic).name+(cli(ip.clinic).physician?", "+cli(ip.clinic).physician:"")}
 S.draft.exErr="";save();render()
}
function examFinish(ap,e){
 const ip=exm(ap.id).inp;
 if(ip&&ip.status==="requested"&&(e.mode==="person"||e.mode==="assisted")&&exHas(e)){ip.status="done";ip.done=new Date().toISOString()}
}
function examSave(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;
 const e=examRead();if(!e)return;
 const er=vitErr(e.v)||(e.mode==="assisted"&&!e.by?"Say who examined the patient (clinic and physician)":"");
 if(er){S.draft.exErr=er;save();render();return}
 S.draft.exErr="";examFinish(ap,e);save();toast("Examination saved");render()
}
function examIssueErr(ap){
 const e=examRead()||exm(ap.id).exam||{},X=exm(ap.id),a=aById(ap.assess);
 if(!e.mode)return "Record how you examined the patient: in person, assisted at a clinic, or remote video.";
 if(!exHas(e))return "Record at least one vital or one finding from your examination.";
 const er=vitErr(e.v);if(er)return er;
 if(e.mode==="assisted"&&!e.by)return "Say who examined the patient (clinic and physician).";
 examFinish(ap,e);
 if(X.inp&&X.inp.status==="requested")return "You asked for an in-person exam. Record the in-person or assisted findings, or withdraw the request, before issuing.";
 if(e.mode==="remote"&&a&&a.sum&&a.sum.red&&a.sum.red.length&&!e.ack)return "Warning signs were reported. Tick the box to confirm a video exam is enough, or ask for an in-person exam.";
 return ""
}
function examAsk(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;examRead();
 const t=($("ex_req")||{}).value.trim();
 if(t.length<3){toast("Write what you want the patient to show or capture");return}
 exm(ap.id).req={text:t.slice(0,300),when:new Date().toISOString()};save();toast("Request sent to the patient");render()
}
function reqInPerson(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;examRead();
 const t=($("ex_ir")||{}).value.trim();
 if(t.length<5){toast("Say why, in a few words. The patient will see it.");return}
 exm(ap.id).inp={reason:t.slice(0,300),when:new Date().toISOString(),status:"requested",clinic:""};save();toast("In-person exam requested");render()
}
function withdrawInPerson(){
 const ap=DB.appts.find(x=>x.id===S.caseId),X=ap&&exm(ap.id);if(!X||!X.inp)return;examRead();
 X.inp.status="withdrawn";save();toast("Request withdrawn");render()
}
function examUseSelf(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;const e=examRead()||(exm(ap.id).exam={}),sv=((exm(ap.id).self||{}).v)||{};
 e.v=e.v||{};EXV.forEach(x=>{if(!String(e.v[x[0]]||"").trim()&&sv[x[0]])e.v[x[0]]=sv[x[0]]});save();S.skipEx=true;render()
}
function examUsePrk(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;const e=examRead()||(exm(ap.id).exam={}),r=prkCalc((DB.patient.prk||{}).a);
 if(r.ready){e.prk=r.label;save();S.skipEx=true;render()}
}
function ashDoc(ap){
 const sf=(DB.exams[ap.id]||{}).self||{},r=ashRead(sf.ash);
 if(!r.n)return `<div class="note sm"><b>Body signs check (Ashtavidha):</b> the patient has not answered it.</div>`;
 const rows=ASH_F.filter(x=>r.by[x[0]]).map(x=>`<div class="sm" style="padding:2px 0"><b>${E(x[1].split(" (")[0])}:</b> ${r.by[x[0]].map(E).join("; ")}</div>`).join("");
 return `<div class="note sm"><b>Body signs check (entered by the patient, not verified)</b> · ${r.n} of ${r.total} answered
 ${r.flags.length?`<div class="warn sm" style="margin:6px 0"><b>Patient marked warning signs</b><br>${r.flags.map(x=>E(x.t)+" <span class='mu'>("+E(x.f)+")</span>").join("<br>")}</div>`:""}${rows}
 <button class="btn g s" style="margin-top:6px" onclick="NC.examUseAsh()">Copy into my findings</button></div>`
}
function examUseAsh(){
 const ap=DB.appts.find(x=>x.id===S.caseId);if(!ap)return;const e=examRead()||(exm(ap.id).exam={}),r=ashRead(((exm(ap.id).self||{}).ash));
 e.f=e.f||{};
 ASH_F.forEach(x=>{const f=x[0];if(!r.by[f]||String(e.f[f]||"").trim())return;if(e.mode==="remote"&&(f==="nadi"||f==="sparsha"))return;e.f[f]=("Patient reports: "+r.by[f].join("; ")).slice(0,300)});
 save();S.skipEx=true;render()
}
function prkDoc(){
 const P=DB.patient.prk||{},r=prkCalc(P.a);
 if(!r.n)return `<div class="note sm"><b>Prakriti questionnaire:</b> the patient has not answered it. It stands in for Nadi pariksha online. Ask the patient to fill it in My care.</div>`;
 const bar=k=>`<div class="fl" style="gap:8px;margin:2px 0"><span class="sm" style="width:52px">${PRK_NAMES[k]}</span><span style="flex:1;background:var(--ln);border-radius:6px;height:10px;display:block"><span style="display:block;height:10px;border-radius:6px;background:var(--ac);width:${r.pct[k]}%"></span></span><span class="sm" style="width:92px">${r.c[k]} of ${r.n} · ${r.pct[k]}%</span></div>`;
 return `<div class="note sm"><b>Prakriti questionnaire (entered by the patient, not verified)</b><br>${r.ready?"Leans <b style=\"display:inline\">"+E(r.label)+"</b>":"Only "+r.n+" of "+r.total+" answered. At least "+PRK_MIN+" are needed for a result."}${bar("v")}${bar("p")}${bar("k")}
 <details><summary class="mu">See each answer</summary>${PRK.map((q,i)=>{const x=(P.a||{})[i];return `<div class="sm" style="padding:2px 0"><b>${E(q[0])}:</b> ${x?E(q[{v:1,p:2,k:3}[x]])+" <span class='mu'>("+PRK_NAMES[x]+")</span>":"<span class='mu'>skipped</span>"}</div>`}).join("")}</details>
 ${r.ready?`<button class="btn g s" style="margin-top:6px" onclick="NC.examUsePrk()">Use "${E(r.label)}" as my Prakriti</button>`:""}</div>`
}
function examSummary(id){
 const X=DB.exams[id]||{},e=X.exam;if(!e||!e.mode)return "";
 const f=e.f||{},fl=EXF.concat([["other","Other",0]]).filter(x=>f[x[0]]);
 return `<p class="sm"><b>Examination:</b> ${e.prk?"Prakriti "+E(e.prk)+" · ":""}${{person:"in person",assisted:"assisted at "+E(e.by||"a clinic"),remote:"remote video"}[e.mode]}${vitTxt(e.v||{})?" · "+E(vitTxt(e.v||{})):""}${fl.length?"<br>"+fl.map(x=>E(x[1].split(" (")[0])+": "+E(f[x[0]])).join("<br>"):""}</p>`
}
function examCard(ap,a){
 const X=DB.exams[ap.id]||{},e=X.exam||{},v=e.v||{},f=e.f||{},mode=e.mode||"",rem=mode==="remote",ip=X.inp,sf=X.self;
 const red=!!(a&&a.sum&&a.sum.red&&a.sum.red.length),grp=ALG[(AL.find(x=>x.id===catAid(a))||{}).g]||"";
 const touch=["Joints and muscles","Digestive","Women's health"].includes(grp);
 const fld=(k,l,lock)=>`<label class="sm">${E(l)}<br><input id="ex_${k}" maxlength="300" value="${E(f[k]||"")}" ${lock&&rem?'disabled placeholder="Needs touch (locked)"':""}></label>`;
 const body=`${sf&&(vitTxt(sf.v||{})||Object.keys(sf.p||{}).length)?`<div class="note sm"><b>Entered by the patient before the call (not verified)</b><br>${E(vitTxt(sf.v||{})||"No vitals entered")}${Object.keys(sf.p||{}).map(k=>`<br><span class="mu">${k==="tongue"?"Tongue":"Affected area or eyes"}:</span><br><img src="${String(sf.p[k]).indexOf("data:image/jpeg")===0?sf.p[k]:""}" alt="Patient photo: ${k}" style="max-width:100%;max-height:220px;border:1px solid var(--ln);border-radius:8px">`).join("")}<br><button class="btn g s" onclick="NC.examUseSelf()">Copy vitals into my exam</button></div>`:""}
 ${touch?`<div class="note sm"><b>Often needs a hands-on exam</b>For this condition, palpation or joint movement is usually important. Consider examining in person.</div>`:""}
 ${prkDoc()}
 ${ashDoc(ap)}
 <label class="sm">Prakriti (your conclusion)<br><select id="ex_prk"><option value="">Not recorded</option>${PRK_LABELS.map(z=>`<option ${e.prk===z?"selected":""}>${z}</option>`).join("")}</select></label>
 <p class="sm"><b>How did you examine the patient?</b></p>
 <div class="chips" id="exModes">${[["person","In person"],["assisted","Assisted at a clinic"],["remote","Remote video only"]].map(x=>`<button class="${mode===x[0]?"on":""}" onclick="NC.examMode('${x[0]}')">${x[1]}</button>`).join("")}</div>
 ${mode==="assisted"?`<label class="sm">Examined by (clinic and physician)<br><input id="ex_by" maxlength="150" value="${E(e.by||"")}"></label>`:""}
 ${rem?`<p class="sm mu">Nadi and Sparsha need touch, so they are locked. Use the Prakriti questions above in their place. Vitals here are what the patient reports.</p>`:""}
 ${rem&&red?`<div class="warn sm"><b>Warning signs were reported</b><label class="ck"><input type="checkbox" id="ex_ack" ${e.ack?"checked":""}><span>I considered an in-person exam and a video exam is enough for this patient.</span></label></div>`:""}
 <p class="sm" style="margin-top:8px"><b>Vitals</b></p>
 <div class="fl">${EXV.map(x=>`<label class="sm">${x[1]}<br><input id="ex_${x[0]}" inputmode="decimal" value="${E(v[x[0]]||"")}" style="width:100px"></label>`).join("")}</div>
 <p class="sm" style="margin-top:8px"><b>Ashtavidha pariksha and other findings</b></p>
 <div class="grid" style="gap:8px">${EXF.map(x=>fld(x[0],x[1],x[2])).join("")}</div>
 <label class="sm">Other (gait, joint movement, special tests)<br><textarea id="ex_other" maxlength="400">${E(f.other||"")}</textarea></label>
 ${S.draft.exErr?`<p class="err" role="alert" id="exErr">${E(S.draft.exErr)}</p>`:""}
 <button class="btn s" onclick="NC.examSave()">Save examination</button>
 <p class="sm" style="margin-top:12px"><b>Ask the patient to show or capture something</b></p>
 ${X.req?`<p class="sm mu">Sent: "${E(X.req.text)}"</p>`:""}
 <div class="fl"><input id="ex_req" maxlength="300" placeholder="For example: show your tongue in daylight, walk in a straight line" style="flex:1;min-width:180px" aria-label="Request to the patient"><button class="btn g s" onclick="NC.examAsk()">Send</button></div>
 <p class="sm" style="margin-top:12px"><b>Need to examine in person?</b></p>
 ${ip&&ip.status==="requested"?`<div class="warn sm"><b>In-person exam requested</b><br>${E(ip.reason)}<br>${ip.clinic&&cli(ip.clinic)?"The patient chose "+E(cli(ip.clinic).name)+".":"The patient has not chosen a clinic yet."}</div><button class="btn g s" onclick="NC.withdrawInPerson()">Withdraw the request</button>`
 :`${ip&&ip.status==="done"?`<p class="sm mu">In-person exam recorded ${fd(ip.done)}.</p>`:""}<div class="fl"><input id="ex_ir" maxlength="300" placeholder="Why (the patient will see this)" style="flex:1;min-width:180px" aria-label="Reason for in-person exam"><button class="btn g s" onclick="NC.reqInPerson()">Ask for in-person exam</button></div><p class="mu sm">The patient sees the nearest audited clinics. You cannot issue the prescription until you record the in-person or assisted findings, or withdraw the request.</p>`}`;
 return `<div id="exCard">${fold("cs_exam","2. Examination"+(mode?" · "+({person:"in person",assisted:"assisted",remote:"remote"})[mode]:""),body,false)}</div>`
}
/* ---------- plans (stage 4) ---------- */
function planView(role,id){
 const plans=DB.settings.plans[role],cur=DB.subs[id]||plans[0][0];
 const feat={doctor:["Listing and up to 10 consults a month","Unlimited consults, case records, follow-up alerts, WhatsApp reminders"],supplier:["Up to 10 products listed, quarterly batch re-check","Unlimited products, priority listing, sales reports"],clinic:["Partner listing, one SOP audit a year","Priority listing, quarterly audits, booking dashboard"]}[role];
 return `<h2>My plan</h2><div class="note"><b>Placeholder prices</b>These figures are examples to test with real doctors, clinics and suppliers. Billing is not connected.</div>
 <div class="grid">${plans.map((p,i)=>`<div class="card"><h3>${E(p[0])} ${cur===p[0]?'<span class="tag g">current</span>':""}</h3><p class="kpi">${p[1]?inr(p[1]):"Free"}</p><p class="mu sm">${p[1]?"per quarter":"always"}</p><p class="sm">${E(feat[i]||feat[1])}</p>${cur===p[0]?"":`<button class="btn s" onclick="NC.pickPlan('${id}','${E(p[0])}')">Choose</button>`}</div>`).join("")}</div>`;
}
function pickPlan(id,p){DB.subs[id]=p;save();toast("Plan updated (mock)");render()}
VIEWS["doctor.plan"]=()=>planView("doctor",S.doc);
VIEWS["supplier.plan"]=()=>planView("supplier",S.sup);
VIEWS["clinic.plan"]=()=>planView("clinic",S.cli);
/* ---------- SUPPLIER ---------- */
VIEWS["supplier.products"]=()=>{
 const s=sup(S.sup),ps=DB.products.filter(p=>p.sup===s.id);
 const miss=[!s.licence&&"licence number",!s.gmp&&"GMP certificate",!s.report&&"batch test report"].filter(Boolean);
 return `<h2>${E(s.name)}</h2>
 ${s.status==="verified"?`<div class="good">Verified supplier. Licence ${E(s.licence)}; ${E(s.gmp)}.</div>`:`<div class="card"><h3>Verification <span class="tag a">pending</span></h3><p class="mu sm">Products stay hidden from patients and doctors until admin verifies your licence, GMP certificate and batch test report.${miss.length?" Missing: "+miss.join(", ")+".":" Waiting for admin review."}</p>
 <div class="fl"><input id="sl" placeholder="Manufacturing licence no." value="${E(s.licence)}"><input id="sg" placeholder="GMP certificate details" value="${E(s.gmp)}" style="flex:1;min-width:160px"></div>
 <label class="ck"><input type="checkbox" id="sr" ${s.report?"checked":""}><span>I have batch test reports (COA) for the products I list</span></label>
 <button class="btn s" onclick="NC.submitSup()">Submit for verification</button></div>`}
 ${fold("sup_products","Your products ("+ps.length+")",`<table><tr><th>Product</th><th>Batch</th><th>Price</th><th>Status</th></tr>${ps.map(p=>`<tr><td>${E(p.name)}<br><span class="mu sm">${E(p.form)}</span></td><td>${E(p.batch||"-")}</td><td>${inr(p.price)}</td><td><span class="tag ${p.status==="approved"?"g":p.status==="rejected"?"w":"a"}">${p.status}</span>${p.status==="rejected"&&p.reason?`<br><span class="mu sm">${E(p.reason)}</span>`:""}</td></tr>`).join("")||"<tr><td colspan=4>None</td></tr>"}</table>`,ps.length<=3)}
 ${s.status==="verified"?stockFold(s):""}
 <div class="card"><h3>Add a product</h3><div class="fl"><input id="an" placeholder="Product name"><input id="af" placeholder="Form and pack, e.g. Oil, 200 ml"><input id="ap" type="number" placeholder="Price" style="width:100px"><input id="ab" placeholder="Batch no."><input id="aq" type="number" min="0" placeholder="Units in stock" aria-label="Units in stock" style="width:120px"></div>
 <label class="ck"><input type="checkbox" id="ac"><span>Batch test report attached for this batch</span></label><label class="ck"><input type="checkbox" id="ahm"><span>Contains minerals, metals or Rasa ingredients (bhasma, lauha, rasa, gandhaka)</span></label><label class="ck"><input type="checkbox" id="aht"><span>Heavy-metal assay (lead, mercury, arsenic) report available for this batch</span></label>
 <p class="mu sm">For mineral or Rasa products, give the assay details. Admin checks them before approval.</p>
 <div class="fl"><input id="aal" placeholder="Assay lab name" aria-label="Assay lab name"><input id="aan" placeholder="Assay report no." aria-label="Assay report number"><label class="sm">Test date <input id="aad" type="date" max="${isoDay(new Date())}"></label></div><button class="btn s" onclick="NC.addProduct()">Submit for approval</button></div>`;
};
function submitSup(){const s=sup(S.sup);s.licence=$("sl").value.trim();s.gmp=$("sg").value.trim();s.report=$("sr").checked;save();toast("Submitted for admin review");render()}
function addProduct(){
 const n=$("an").value.trim(),f=$("af").value.trim(),p=parseFloat($("ap").value),b=$("ab").value.trim();
 if(!n||!f||!(p>0)||!b||!$("ac").checked){toast("Fill every field and attach the batch report");return}
 const hm=$("ahm").checked;let assay=null;
 if(hm){
  if(!$("aht").checked){toast("Mineral products need a heavy-metal assay");return}
  const lab=$("aal").value.trim(),no=$("aan").value.trim(),dt=$("aad").value;
  if(!lab||!no||!dt){toast("Add the lab name, report number and test date of the heavy-metal assay");return}
  if(dt>isoDay(new Date())){toast("The assay date cannot be in the future");return}
  assay={lab,no,date:dt};
 }
 const q=Math.max(0,parseInt(($("aq")||{}).value,10)||0),pid=uid();
 DB.products.push({id:pid,sup:S.sup,name:n,form:f,price:p,batch:b,status:"pending",ail:[],ref:[],hm,ht:hm&&!!assay,assay,note:""});DB.stock[pid]={[S.sup]:q};save();toast("Submitted for approval");render();
}
VIEWS["supplier.orders"]=()=>{
 const os=DB.orders.filter(o=>o.sup===S.sup).slice().reverse();
 return `<h2>Orders</h2>${os.length?os.map(o=>`<div class="card"><h3>Order ${o.id} · ${fd(o.when)} <span class="tag a">${o.status}</span></h3><ul class="sm">${o.items.map(i=>`<li>${E(prod(i.pid).name)} × ${i.qty}</li>`).join("")}</ul><p><b>${inr(o.total)}</b>${o.ship?` + shipping ${inr(o.ship)}`:""} <span class="mu sm">Placed against a prescription${o.n>1?" · parcel "+o.i+" of "+o.n:""}</span></p>
 <p class="sm"><b>Ship to:</b> ${o.to&&addrOk(o.to)?E(o.to.name)+" · "+E(o.to.phone)+"<br>"+E(addrLine(o.to)):E(DB.patient.name||"Patient")+", PIN "+E(DB.patient.pin||"not given")}${o.status!=="placed"&&o.courier?`<br>Courier: ${E(o.courier)} · tracking no. ${E(o.awb)}`:""}${o.eta?`<br>Customer was told: arrives by <b>${fd(o.eta)}</b> (${o.lo} to ${o.hi} days). Dispatch within ${Math.max(1,parseInt(sup(o.sup).dispatch,10)||1)} day(s).`:""}</p>
 <div class="fl">${o.status==="placed"?`<input id="cr_${o.id}" placeholder="Courier name" aria-label="Courier name" style="flex:1;min-width:120px"><input id="tn_${o.id}" placeholder="Tracking number" aria-label="Tracking number" style="flex:1;min-width:120px"><button class="btn s" onclick="NC.setOrder('${o.id}','dispatched')">Mark dispatched</button>`:""}${o.status==="dispatched"?`<button class="btn s" onclick="NC.setOrder('${o.id}','delivered')">Mark delivered</button>`:""}</div></div>`).join(""):`<div class="card"><p class="mu">No orders yet.</p></div>`}`;
};
function stockFold(s){
 const has=p=>((DB.stock||{})[p.id]||{})[s.id]!==undefined;
 const mine=DB.products.filter(p=>p.status==="approved"&&(p.sup===s.id||has(p)));
 const others=DB.products.filter(p=>p.status==="approved"&&p.sup!==s.id&&!has(p));
 return fold("sup_stock","Stock and dispatch",`<p class="mu sm">Patients' orders are sent to the verified suppliers who can deliver soonest, using the stock you enter here. Keep it up to date: when a product runs out, the patient is told it is back-ordered.</p>
 <table><tr><th>Product</th><th>Units in stock</th></tr>${mine.map(p=>`<tr><td class="sm">${E(p.name)}<br><span class="mu">${E(p.form)}${p.sup!==s.id?" · listed by "+E(sup(p.sup).name.split(" (")[0]):""}</span></td><td><input id="st_${p.id}" type="number" min="0" value="${stockOf(p.id,s.id)}" aria-label="Units in stock for ${E(p.name)}" style="width:90px"></td></tr>`).join("")||"<tr><td colspan=2>No approved products yet.</td></tr>"}</table>
 <button class="btn s" onclick="NC.saveStock()">Save stock</button>
 ${others.length?`<p class="sm" style="margin-top:10px"><b>Also stock a product another supplier lists?</b> Same product, same price, same batch rules. Exact products only.</p><div class="fl"><select id="dv_p" aria-label="Product to stock">${others.map(p=>`<option value="${p.id}">${E(p.name)}</option>`).join("")}</select><input id="dv_q" type="number" min="1" placeholder="Units" aria-label="Units to stock" style="width:90px"><button class="btn s" onclick="NC.addDistrib()">Add</button></div>`:""}
 <p class="sm" style="margin-top:12px"><b>Dispatch and delivery</b></p>
 <div class="grid" style="gap:8px"><label class="sm">Your PIN code<br><input id="sp_pin" inputmode="numeric" maxlength="6" value="${E(s.pin||"")}"></label><label class="sm">Dispatch within (days, 1 to 7)<br><input id="sp_d" type="number" min="1" max="7" value="${s.dispatch||1}"></label><label class="sm">Shipping fee per parcel (₹)<br><input id="sp_f" type="number" min="0" max="5000" value="${s.ship||0}"></label><label class="sm">Restock time (days)<br><input id="sp_r" type="number" min="1" max="60" value="${s.restock||7}"></label></div>
 <button class="btn s" onclick="NC.saveShip()">Save dispatch settings</button>`,false)
}
function saveStock(){
 const s=sup(S.sup);let bad=false;const upd={};
 DB.products.forEach(p=>{const e=$("st_"+p.id);if(!e)return;const v=e.value.trim();const n=Number(v);if(v===""||!Number.isInteger(n)||n<0||n>100000)bad=true;else upd[p.id]=n});
 if(bad){toast("Stock must be a whole number from 0 to 100000");return}
 Object.keys(upd).forEach(id=>{(DB.stock[id]=DB.stock[id]||{})[s.id]=upd[id]});
 const sent=fillBackorders();save();toast(sent?"Stock saved. "+sent+" waiting parcel"+(sent>1?"s":"")+" now routed":"Stock saved");render()
}
function addDistrib(){
 const s=sup(S.sup),p=prod(($("dv_p")||{}).value),q=parseInt(($("dv_q")||{}).value,10);
 if(s.status!=="verified"){toast("Only verified suppliers can stock products");return}
 if(!p||p.status!=="approved"){toast("Choose an approved product");return}
 if(!(q>0&&q<=100000)){toast("Enter how many units you hold");return}
 (DB.stock[p.id]=DB.stock[p.id]||{})[s.id]=q;const sent=fillBackorders();save();toast("Added to your stock");render()
}
function saveShip(){
 const s=sup(S.sup),pin=val("sp_pin"),d=parseInt(val("sp_d"),10),f=Number(val("sp_f")),r=parseInt(val("sp_r"),10);
 if(!PIN_RE.test(pin)){toast("Enter your 6-digit PIN code");return}
 if(!(d>=1&&d<=7)){toast("Dispatch time must be 1 to 7 days");return}
 if(!(f>=0&&f<=5000)){toast("Shipping fee must be between 0 and 5000");return}
 if(!(r>=1&&r<=60)){toast("Restock time must be 1 to 60 days");return}
 if(pin!==s.pin){s.pin=pin;delete s.lat;delete s.lng;geoPin(pin).then(g=>{if(g){save();render()}})}
 s.dispatch=d;s.ship=f;s.restock=r;save();toast("Dispatch settings saved");render()
}
function setOrder(id,st){
 const o=DB.orders.find(x=>x.id===id);if(!o)return;
 if(st==="dispatched"){
  if(o.status!=="placed")return;
  const c=val("cr_"+id),n=val("tn_"+id);
  if(c.length<2){toast("Enter the courier name so the patient can track the parcel");return}
  if(n.length<4){toast("Enter the courier tracking number");return}
  o.courier=c;o.awb=n
 }else if(st==="delivered"){
  if(o.status!=="dispatched"){toast("Mark it dispatched first");return}
 }else return;
 o.status=st;(o.track=o.track||[{s:"placed",t:o.when}]).push({s:st,t:new Date().toISOString()});save();render()
}
/* ---------- CLINIC ---------- */
VIEWS["clinic.bookings"]=()=>{
 const c=cli(S.cli),bs=DB.tbook.filter(b=>b.clinic===c.id).slice().reverse();
 return `<h2>${E(c.name)}</h2><p><span class="tag ${c.status==="audited"?"g":"w"}">${c.status} · ${c.score}%</span></p><h3 style="margin-top:12px">Bookings</h3>
 ${bs.length?bs.map(b=>`<div class="card"><h3>${patName()} · ${E(b.date)} <span class="tag ${b.status==="done"?"g":"a"}">${b.status}</span></h3><ul class="sm">${b.items.map(i=>`<li>${E(i.name)} × ${i.sessions}</li>`).join("")}</ul><p><b>${inr(b.total)}</b> <span class="mu sm">Prescribed by ${E(doc(DB.rx.find(r=>r.id===b.rx).doctor).name)}</span></p>${b.status==="booked"?`<button class="btn s" onclick="NC.setBooking('${b.id}')">Mark sessions done</button>`:""}</div>`).join(""):`<div class="card"><p class="mu">No bookings yet.</p></div>`}`;
};
function setBooking(id){DB.tbook.find(b=>b.id===id).status="done";save();render()}
VIEWS["clinic.audit"]=()=>{
 const c=cli(S.cli),hist=DB.audits.filter(a=>a.clinic===c.id).slice().reverse();
 const due=addDays(c.last,90),over=new Date(due)<new Date();
 return `<h2>SOP audit</h2><div class="card"><h3>Status: ${c.status} · ${c.score}%</h3><p class="sm">${c.status==="pending"?"No audit yet. Ask the admin to record your first SOP audit. Until then patients cannot book this clinic.":`Last audit ${fd(c.last)} · next due ${fd(due)} ${over?'<span class="tag w">overdue</span>':""}`}</p></div>
 <div class="note"><b>Sample checklist</b>Replace these items with the exact AYUSH and state requirements your advisers confirm. Admin records the official audit score. This self-check is for preparation.</div>
 <div class="card"><h3>Self-audit</h3>${AUDIT.map((t,i)=>`<label class="ck"><input type="checkbox" class="ack" onchange="document.getElementById('acn').textContent=document.querySelectorAll('.ack:checked').length+' of '+document.querySelectorAll('.ack').length+' ticked'"><span>${E(t)}</span></label>`).join("")}<p class="mu sm" id="acn">0 of ${AUDIT.length} ticked</p><button class="btn s" onclick="NC.saveAudit()">Save self-audit</button></div>
 <div class="card"><h3>History</h3><table><tr><th>Date</th><th>By</th><th>Score</th></tr>${hist.map(a=>`<tr><td>${fd(a.date)}</td><td>${a.by}</td><td>${a.score}%</td></tr>`).join("")||"<tr><td colspan=3>None yet</td></tr>"}</table></div>`;
};
function saveAudit(){const ck=[...document.querySelectorAll(".ack")],n=ck.filter(x=>x.checked).length,sc=Math.round(n/ck.length*100);if(!n){toast("Tick at least one item before you save the self-audit");return}DB.audits.push({id:uid(),clinic:S.cli,date:new Date().toISOString(),score:sc,by:"self"});save();toast("Self-audit saved: "+sc+"%");render()}

VIEWS["doctor.cat"]=()=>catView(DB,inr);
