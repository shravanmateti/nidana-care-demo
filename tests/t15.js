// t15: examination section (modes, vitals, Ashtavidha), in-person routing and gate, patient before-the-call capture
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 const URL='file://'+process.cwd()+'/dist/index.html?demo=1';
 let ok=0,bad=0;const T=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':(x||''));c?ok++:bad++};
 const CITY={'600':[13.08,80.27],'682':[9.98,76.28],'500':[17.39,78.47]};
 const PNG=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC','base64');
 const mk=async(w=390)=>{
  const ctx=await b.newContext({viewport:{width:w,height:900}});
  await ctx.route(/nominatim\.openstreetmap\.org|postalpincode\.in/,r=>{
   const m=r.request().url().match(/postalcode=(\d{6})/),c=m&&CITY[m[1].slice(0,3)];
   return r.fulfill({status:200,contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify(c?[{lat:String(c[0]),lon:String(c[1])}]:[])})});
  const p=await ctx.newPage();p.on('dialog',d=>d.dismiss());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.ctx=ctx;
  await p.goto(URL);return p};
 const txt=p=>p.evaluate(()=>document.body.innerText);
 const setv=(p,o)=>p.evaluate(o=>{for(const k in o){const e=document.getElementById(k);if(e){if(e.type==='checkbox')e.checked=!!o[k];else e.value=o[k]}}},o);
 const openAll=p=>p.evaluate(()=>document.querySelectorAll('#view details').forEach(d=>d.open=true));
 // patient finishes an assessment (warn=true picks the first red-flag option of the first question that has one) and books Dr. Meera
 const book=async(p,id='backpain',warn=false)=>{
  await p.evaluate(i=>alSet(i),id);const n=await p.evaluate(()=>alSteps().length);let done=false;
  for(let k=0;k<n;k++){const j=await p.evaluate(([w,done])=>{const q=alSteps()[window._k||0];return -1},[warn,done]).catch(()=>-1);
   const pick=await p.evaluate(([k,w,d])=>{const q=alSteps()[k];if(!q)return 0;const bang=q.o.findIndex(o=>o.k==='!');const safe=Math.max(0,q.o.findIndex(o=>o.k!=='!'));return w&&!d&&bang>=0?bang:safe},[k,warn,done]);
   if(warn&&!done){const had=await p.evaluate(k=>alSteps()[k].o.some(o=>o.k==='!'),k);if(had)done=true}
   const o=await p.$$('button.opt');await o[Math.min(pick,o.length-1)].click();await p.click(k<n-1?'text=Next':'text=See summary')}
  await p.evaluate(()=>{NC.pickSlot('d1','Mon 10:00');NC.confirmBook()});
  return p.evaluate(()=>NC.DB.appts.at(-1).id)};
 const asDoctor=async(p,ap)=>{await p.evaluate(a=>{NC.setRole('doctor');NC.setCtx('doc','d1');NC.goto('doctor','appts');NC.openCase(a)},ap);await openAll(p)};
 const asPatient=async(p,tab='care')=>{await p.evaluate(t=>{NC.setRole('patient');NC.goto('patient',t)},tab)};
 const issue=async p=>{await p.evaluate(()=>{document.querySelector('#agBox button')&&document.querySelector('#agBox button').click()});await p.evaluate(()=>NC.issueRx());await p.waitForTimeout(100)};
 const agree=p=>p.click('button:has-text("Agree")');
 const exErr=p=>p.evaluate(()=>(document.getElementById('exErr')||{}).innerText||'');
 const rxN=p=>p.evaluate(()=>NC.DB.rx.length);

 let p=await mk();
 const ap=await book(p);
 T('appointment booked for the exam tests',!!ap);
 // ---- patient: before-the-call capture
 await asPatient(p);await openAll(p);
 T('patient sees the optional before-the-call card on a booked appointment',(await txt(p)).includes('Before your call (optional)'));
 await setv(p,{['sx_sys_'+ap]:'300',['sx_dia_'+ap]:'80'});await p.evaluate(a=>NC.saveSelf(a),ap);
 T('implausible BP from the patient is refused',await p.evaluate(a=>!(NC.DB.exams[a]&&NC.DB.exams[a].self),ap));
 await setv(p,{['sx_sys_'+ap]:'120',['sx_dia_'+ap]:''});await p.evaluate(a=>NC.saveSelf(a),ap);
 T('only one BP number is refused',await p.evaluate(a=>!(NC.DB.exams[a]&&NC.DB.exams[a].self),ap));
 await setv(p,{['sx_sys_'+ap]:'124',['sx_dia_'+ap]:'82',['sx_pul_'+ap]:'76',['sx_tmp_'+ap]:'36.8',['sx_wt_'+ap]:'62',['sx_spo_'+ap]:'98'});await p.evaluate(a=>NC.saveSelf(a),ap);
 T('valid home vitals saved',await p.evaluate(a=>NC.DB.exams[a].self.v.sys==='124'&&NC.DB.exams[a].self.v.spo==='98',ap));
 await openAll(p);
 await p.setInputFiles('input[type=file][aria-label^="Photo of your tongue"]',{name:'t.txt',mimeType:'text/plain',buffer:Buffer.from('hello')});await p.waitForTimeout(300);
 T('a non-image file is refused for the tongue photo',await p.evaluate(a=>!(NC.DB.exams[a].self.p||{}).tongue,ap));
 await p.setInputFiles('input[type=file][aria-label^="Photo of your tongue"]',{name:'tongue.png',mimeType:'image/png',buffer:PNG});await p.waitForFunction(a=>(NC.DB.exams[a].self.p||{}).tongue,ap,{timeout:5000});
 T('tongue photo is stored as a small JPEG',await p.evaluate(a=>NC.DB.exams[a].self.p.tongue.startsWith('data:image/jpeg;base64,'),ap));
 T('patient sees a Remove button for the photo',(await txt(p)).includes('Remove photo'));

 // ---- doctor: exam section
 await asDoctor(p,ap);
 let t=await txt(p);
 T('case sheet has the Examination section with three modes',/2\. Examination/.test(t)&&t.includes('In person')&&t.includes('Assisted at a clinic')&&t.includes('Remote video only'));
 T('sections after it are renumbered',/3\. Your assessment/.test(t)&&/4\. Medicines/.test(t));
 T('back pain shows the "often needs a hands-on exam" note',t.includes('Often needs a hands-on exam'));
 T('doctor sees the patient-entered vitals, marked as not verified',t.includes('Entered by the patient before the call (not verified)')&&t.includes('BP 124/82'));
 T('doctor sees the patient photo with alt text',await p.evaluate(()=>!!document.querySelector('img[alt="Patient photo: tongue"]')));
 await p.evaluate(()=>NC.examUseSelf());await openAll(p);
 T('Copy vitals fills the empty exam fields',await p.evaluate(()=>document.getElementById('ex_sys').value==='124'&&document.getElementById('ex_pul').value==='76'));
 await setv(p,{ex_pul:'70'});await p.evaluate(()=>NC.examUseSelf());await openAll(p);
 T('Copy vitals never overwrites what the doctor typed',await p.evaluate(()=>document.getElementById('ex_pul').value==='70'));
 await setv(p,{ex_sys:'',ex_dia:'',ex_pul:'',ex_tmp:'',ex_wt:'',ex_spo:''});

 // gate: nothing recorded
 await agree(p);await p.evaluate(()=>NC.issueRx());await openAll(p);
 T('cannot issue without recording how the patient was examined',/how you examined the patient/.test(await exErr(p))&&await rxN(p)===0,await exErr(p));
 await p.evaluate(()=>NC.examMode('person'));await openAll(p);
 await p.evaluate(()=>NC.issueRx());await openAll(p);
 T('cannot issue with a mode but nothing recorded',/at least one vital or one finding/.test(await exErr(p))&&await rxN(p)===0,await exErr(p));
 // vitals validation
 for(const [lbl,o,msg] of [['BP too high',{ex_sys:'300',ex_dia:'80'},'BP upper'],['pulse too low',{ex_pul:'10'},'Pulse'],['BP upper below lower',{ex_sys:'70',ex_dia:'90'},'higher than'],['one BP number',{ex_sys:'120',ex_dia:''},'both BP'],['temperature text',{ex_tmp:'abc'},'Temperature'],['SpO2 over 100',{ex_spo:'120'},'SpO2'],['weight zero',{ex_wt:'0'},'Weight']]){
  await setv(p,{ex_sys:'',ex_dia:'',ex_pul:'',ex_tmp:'',ex_wt:'',ex_spo:'',...o});await p.evaluate(()=>NC.examSave());await openAll(p);
  T('bad vitals refused: '+lbl,(await exErr(p)).includes(msg),await exErr(p))}
 // typed text survives other re-renders (adding a medicine)
 await setv(p,{ex_sys:'',ex_dia:'',ex_pul:'72',ex_tmp:'',ex_wt:'',ex_spo:'',ex_jihva:'Coated, white',ex_other:'Straight leg raise limited'});
 await p.selectOption('#mp',{index:1});await p.fill('#md','as directed');await p.click('button:has-text("Add"):near(#mq)');await openAll(p);
 T('exam text typed so far survives adding a medicine',await p.evaluate(()=>document.getElementById('ex_jihva').value==='Coated, white'&&document.getElementById('ex_pul').value==='72'&&document.getElementById('ex_other').value==='Straight leg raise limited'));
 // remote mode locks touch findings
 await setv(p,{ex_nadi:'Vata pulse',ex_sparsha:'Tender L4'});await p.evaluate(()=>NC.examMode('remote'));await openAll(p);
 T('remote mode locks Nadi and Sparsha',await p.evaluate(()=>document.getElementById('ex_nadi').disabled&&document.getElementById('ex_sparsha').disabled));
 T('remote mode clears what needs touch',await p.evaluate(a=>{const f=NC.DB.exams[a].exam.f;return !f.nadi&&!f.sparsha},ap));
 T('remote mode keeps the findings that can be seen or heard',await p.evaluate(()=>document.getElementById('ex_jihva').value==='Coated, white'));
 await p.evaluate(()=>NC.examMode('person'));await openAll(p);
 T('switching back to in person unlocks them',await p.evaluate(()=>!document.getElementById('ex_nadi').disabled));
 // assisted needs a name
 await p.evaluate(()=>NC.examMode('assisted'));await openAll(p);
 await p.evaluate(()=>NC.examSave());await openAll(p);
 T('assisted exam needs the clinic and physician named',/Say who examined/.test(await exErr(p)),await exErr(p));
 await setv(p,{ex_by:'Vaidyashala Wellness, Dr. S. Nair'});await p.evaluate(()=>NC.examSave());await openAll(p);
 T('assisted exam saved once named',await p.evaluate(a=>NC.DB.exams[a].exam.by.includes('Vaidyashala'),ap));

 // ---- in-person routing and gate
 await p.evaluate(()=>NC.examMode('remote'));await openAll(p);
 await setv(p,{ex_ir:'abc'});await p.evaluate(()=>NC.reqInPerson());
 T('in-person request needs a reason',await p.evaluate(a=>!NC.DB.exams[a].inp,ap));
 await setv(p,{ex_ir:'Need to feel the pulse and examine the lumbar spine'});await p.evaluate(()=>NC.reqInPerson());await openAll(p);
 T('in-person exam requested and shown to the doctor',(await txt(p)).includes('In-person exam requested')&&(await txt(p)).includes('has not chosen a clinic yet'));
 await agree(p);await p.evaluate(()=>NC.issueRx());await openAll(p);
 T('prescription is blocked while an in-person exam is pending',/asked for an in-person exam/.test(await exErr(p))&&await rxN(p)===0,await exErr(p));
 await p.evaluate(()=>{NC.setRole('doctor');NC.closeCase()});
 T('appointment list tags the in-person request',(await txt(p)).includes('In-person exam requested'));
 // patient side
 await p.evaluate(()=>{NC.DB.patient.pin='';NC.DB.patient.loc=null});await asPatient(p);
 t=await txt(p);
 T('patient sees why the doctor wants an in-person exam',t.includes('Your doctor needs to examine you in person')&&t.includes('lumbar spine'));
 T('patient is asked for a PIN when none is saved',await p.evaluate(()=>!!document.getElementById('np')));
 await p.fill('#np','682002');await p.click('text=Find clinics near me');await p.waitForFunction(()=>NC.DB.patient.loc,null,{timeout:6000});await p.waitForTimeout(300);
 t=await txt(p);
 const names=await p.evaluate(()=>[...document.querySelectorAll('#view .sm b')].filter(x=>/Vaidyashala|Charak|Kesha/.test(x.textContent)).map(x=>x.textContent));
 T('only audited clinics are offered, nearest first (Kochi before Hyderabad)',/Vaidyashala/.test(names[0]||'')&&!/Kesha/.test(names.join('|')),names.join('|'));
 T('each has Directions and a Choose button',await p.evaluate(()=>document.querySelectorAll('a.dir[href*="google.com/maps"]').length>=2&&[...document.querySelectorAll('button')].filter(x=>/Choose this clinic/.test(x.textContent)).length>=2));
 T('cannot choose a clinic that is not audited',await p.evaluate(a=>{NC.pickExamClinic(a,'c3');return !NC.DB.exams[a].inp.clinic},ap));
 await p.evaluate(a=>NC.pickExamClinic(a,'c1'),ap);
 T('patient chooses a clinic',await p.evaluate(a=>NC.DB.exams[a].inp.clinic==='c1',ap)&&(await txt(p)).includes('you chose'));
 // doctor sees the choice, records assisted findings, gate lifts
 await asDoctor(p,ap);
 T('doctor sees which clinic the patient chose',(await txt(p)).includes('The patient chose Vaidyashala'));
 await p.evaluate(()=>NC.examMode('assisted'));await openAll(p);
 T('assisted mode prefills the chosen clinic and physician',await p.evaluate(()=>/Vaidyashala/.test(document.getElementById('ex_by').value)));
 await setv(p,{ex_sys:'126',ex_dia:'84',ex_nadi:'Vata-pradhana, irregular',ex_sparsha:'Tender at L4-L5'});await p.evaluate(()=>NC.examSave());
 T('saving in-person or assisted findings completes the request',await p.evaluate(a=>NC.DB.exams[a].inp.status==='done',ap));
 await asPatient(p);T('patient notice disappears once examined',!(await txt(p)).includes('Your doctor needs to examine you in person'));
 // withdraw path on a second request
 await asDoctor(p,ap);await setv(p,{ex_ir:'Check again next week'});await p.evaluate(()=>NC.reqInPerson());await p.evaluate(()=>NC.withdrawInPerson());
 T('doctor can withdraw a request and the gate lifts',await p.evaluate(a=>NC.DB.exams[a].inp.status==='withdrawn',ap));
 // ask the patient to show something
 await openAll(p);await setv(p,{ex_req:'Show your tongue in daylight <b>and</b> walk in a straight line'});await p.evaluate(()=>NC.examAsk());
 await asPatient(p);t=await txt(p);
 T('patient sees the doctor\'s request, shown as plain text',t.includes('Your doctor asks:')&&t.includes('<b>and</b>')&&await p.evaluate(()=>!document.querySelector('#view .note b+b')));
 // issue the prescription with a recorded in-person exam
 await asDoctor(p,ap);await agree(p);await p.evaluate(()=>NC.issueRx());await p.waitForTimeout(100);
 T('prescription issued after an exam is recorded',await rxN(p)===1,await exErr(p));
 await p.evaluate(()=>NC.openCase(NC.DB.appts[0].id));
 T('finished case shows the examination summary',/Examination: assisted at/.test(await txt(p))&&/BP 126\/84/.test(await txt(p))&&/Nadi: Vata-pradhana/.test(await txt(p))&&/Sparsha: Tender/.test(await txt(p)));
 T('no JS errors (exam flows)',p.errs.length===0,p.errs.join('|'));
 await p.ctx.close();

 // ---- remote with warning signs needs an explicit confirmation
 p=await mk();
 const ap2=await book(p,'backpain',true);
 const red=await p.evaluate(()=>{const a=NC.DB.assessments.at(-1);return a.sum.red.length});
 T('(setup) assessment with warning signs',red>0,String(red));
 await asDoctor(p,ap2);await p.evaluate(()=>NC.examMode('remote'));await openAll(p);
 T('remote exam with warning signs shows a confirmation box',(await txt(p)).includes('I considered an in-person exam'));
 await setv(p,{ex_pul:'80'});await agree(p);await p.evaluate(()=>NC.issueRx());await openAll(p);
 T('cannot issue until the doctor confirms a video exam is enough',/Warning signs were reported/.test(await exErr(p))&&await rxN(p)===0,await exErr(p));
 await setv(p,{ex_ack:true});await p.evaluate(()=>NC.issueRx());
 T('with the confirmation the prescription is issued',await rxN(p)===1);
 await p.ctx.close();

 // ---- markup in exam fields
 p=await mk();const ap3=await book(p);
 await asDoctor(p,ap3);await p.evaluate(()=>NC.examMode('person'));await openAll(p);
 await setv(p,{ex_jihva:'<img src=x onerror=window.__x=1>',ex_other:'<b>bold</b>'});await p.evaluate(()=>NC.examSave());await agree(p);await p.evaluate(()=>NC.issueRx());
 await p.evaluate(()=>NC.openCase(NC.DB.appts[0].id));
 T('markup typed into exam fields is shown as text',await p.evaluate(()=>!document.querySelector('#view img[src="x"]')&&!window.__x&&document.body.innerText.includes('<b>bold</b>')));
 await p.ctx.close();

 // ---- phone width
 for(const w of [375,390]){const q=await mk(w);const a=await book(q);await asPatient(q);await openAll(q);const o1=await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  await asDoctor(q,a);await q.evaluate(()=>NC.examMode('remote'));await openAll(q);await q.evaluate(()=>{document.getElementById('ex_ir').value='Needs hands-on exam of the spine';NC.reqInPerson()});await openAll(q);
  const o2=await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);await asPatient(q);await q.waitForTimeout(400);const o3=await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
  T('no sideways scroll at '+w+'px (patient capture, doctor exam, in-person notice)',!o1&&!o2&&!o3);await q.ctx.close()}
 console.log(ok+' pass '+bad+' fail');await b.close();process.exit(bad?1:0)})();
