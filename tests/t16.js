// t16: Prakriti questionnaire (patient answers, scoring rules, doctor view and conclusion)
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({args:['--no-sandbox']});
 const URL='file://'+process.cwd()+'/dist/index.html?demo=1';
 let ok=0,bad=0;const T=(n,c,x)=>{console.log(c?'PASS':'FAIL',n,c?'':(x||''));c?ok++:bad++};
 const mk=async(w=390)=>{
  const ctx=await b.newContext({viewport:{width:w,height:900}});
  const p=await ctx.newPage();p.on('dialog',d=>d.dismiss());p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.ctx=ctx;
  await p.goto(URL);return p};
 const txt=p=>p.evaluate(()=>document.body.innerText.replace(/\s+/g,' '));
 const openAll=p=>p.evaluate(()=>document.querySelectorAll('#view details').forEach(d=>d.open=true));
 const book=async(p,id='backpain')=>{
  await p.evaluate(i=>alSet(i),id);const n=await p.evaluate(()=>alSteps().length);
  for(let k=0;k<n;k++){
   const pick=await p.evaluate(k=>{const q=alSteps()[k];if(!q)return 0;return Math.max(0,q.o.findIndex(o=>o.k!=='!'))},k);
   const o=await p.$$('button.opt');await o[Math.min(pick,o.length-1)].click();await p.click(k<n-1?'text=Next':'text=See summary')}
  await p.evaluate(()=>{NC.pickSlot('d1','Mon 10:00');NC.confirmBook()});
  return p.evaluate(()=>NC.DB.appts.at(-1).id)};
 const asDoctor=async(p,ap)=>{await p.evaluate(a=>{NC.setRole('doctor');NC.setCtx('doc','d1');NC.goto('doctor','appts');NC.openCase(a)},ap);await openAll(p)};
 const asPatient=async(p,tab='care')=>{await p.evaluate(t=>{NC.setRole('patient');NC.goto('patient',t)},tab)};
 const issue=async p=>{await p.evaluate(()=>{document.querySelector('#agBox button')&&document.querySelector('#agBox button').click()});await p.evaluate(()=>NC.issueRx());await p.waitForTimeout(100)};

 const p=await mk(390);const ap=await book(p);
 const calc=a=>p.evaluate(a=>prkCalc(a),a);
 const mkA=(v,pp,k)=>{const o={};let i=0;for(let n=0;n<v;n++)o[i++]='v';for(let n=0;n<pp;n++)o[i++]='p';for(let n=0;n<k;n++)o[i++]='k';return o};
 // scoring rules
 T('23 questions, each with three answers',await p.evaluate(()=>PRK.length===23&&PRK.every(q=>q.length===4&&q.slice(1).every(x=>x.length>3))));
 T('under 15 answers gives no result',!(await calc(mkA(8,3,3))).ready);
 T('clear lead gives a single type',(await calc(mkA(12,4,4))).label==='Vata');
 T('two close leaders give a dual type, strongest first',(await calc(mkA(5,9,6))).label==='Pitta-Kapha');
 T('all three close gives Tridoshaja',(await calc(mkA(7,7,7))).label==='Tridoshaja (Sama)');
 T('percentages add to about 100',await p.evaluate(()=>{const r=prkCalc({0:'v',1:'p',2:'k',3:'k',4:'v',5:'v',6:'p',7:'p',8:'k',9:'v',10:'p',11:'k',12:'v',13:'p',14:'k'});return Math.abs(r.pct.v+r.pct.p+r.pct.k-100)<=2}));
 T('bad values ignored',(await calc({0:'x',1:'<b>',2:'v'})).n===1);
 T('option order rotates',await p.evaluate(()=>prkOrder(0)[0]!==prkOrder(1)[0]&&prkOrder(1)[0]!==prkOrder(2)[0]));
 // patient card
 await asPatient(p,'care');await openAll(p);
 T('patient sees the Prakriti card',(await txt(p)).includes('Prakriti questions (optional'));
 T('card explains Nadi cannot be read online',(await txt(p)).includes('Nadi (pulse) cannot be read online'));
 T('23 question groups on the page',(await p.$$('.prq')).length===23);
 T('starts at 0 answered',(await txt(p)).includes('0 of 23 answered'));
 const y0=await p.evaluate(()=>scrollY);
 for(let i=0;i<10;i++){await p.click('.prq[data-q="'+i+'"] button[data-k="v"]')}
 T('counter updates while tapping',(await txt(p)).includes('10 of 23 answered'));
 T('page does not jump while answering',Math.abs((await p.evaluate(()=>scrollY))-y0)<2500);
 T('shows how many more are needed',(await txt(p)).includes('Answer 5 more'));
 T('chosen answer is highlighted and announced',await p.evaluate(()=>{const x=document.querySelector('.prq[data-q="0"] button[data-k="v"]');return x.classList.contains('on')&&x.getAttribute('aria-pressed')==='true'}));
 await p.click('.prq[data-q="0"] button[data-k="v"]');
 T('tapping the chosen answer again unselects it',(await txt(p)).includes('9 of 23 answered'));
 await p.click('.prq[data-q="0"] button[data-k="v"]');
 for(let i=10;i<14;i++){await p.click('.prq[data-q="'+i+'"] button[data-k="p"]')}
 for(let i=14;i<18;i++){await p.click('.prq[data-q="'+i+'"] button[data-k="k"]')}
 const t1=await txt(p);
 T('result appears at 15 or more',/lean Vata/.test(t1));
 T('result says doctor will confirm',t1.includes('Your doctor will confirm your Prakriti'));
 T('answers saved in the browser',await p.evaluate(()=>Object.keys(NC.DB.patient.prk.a).length===18));
 await p.reload();await asPatient(p,'care');await openAll(p);
 T('answers survive a reload',(await txt(p)).includes('18 of 23 answered'));
 T('no horizontal scroll on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 // doctor view
 await asDoctor(p,ap);
 const d=await txt(p);
 T('doctor sees patient-entered Prakriti marked unverified',d.includes('Prakriti questionnaire (entered by the patient, not verified)'));
 T('doctor sees the three bars',/Vata/.test(d)&&/Pitta/.test(d)&&/Kapha/.test(d)&&d.includes('of 18'));
 T('doctor can see each answer',await p.evaluate(()=>/Body frame:/.test(document.body.innerText)||/Body frame:/.test(document.body.innerHTML)));
 T('doctor sees the conclusion dropdown',await p.$('#ex_prk')!==null);
 await p.click('#exModes button:has-text("Remote video only")');await openAll(p);
 T('remote mode points to the Prakriti questions',(await txt(p)).includes('Use the Prakriti questions above'));
 await p.click('button:has-text("as my Prakriti")');await openAll(p);
 T('Use button fills the dropdown',await p.evaluate(()=>/^Vata|^Pitta|^Kapha/.test(document.getElementById('ex_prk').value)));
 const pv=await p.evaluate(()=>document.getElementById('ex_prk').value);
 await p.fill('#ex_pul','72');await p.click('text=Save examination');await openAll(p);
 T('conclusion is saved with the exam',(await p.evaluate(a=>NC.DB.exams[a].exam.prk,ap))===pv);
 T('dropdown keeps the saved value',(await p.evaluate(()=>document.getElementById('ex_prk').value))===pv);
 await p.selectOption('#ex_prk','Kapha-Pitta');await p.click('text=Save examination');
 T('doctor can override the conclusion',(await p.evaluate(a=>NC.DB.exams[a].exam.prk,ap))==='Kapha-Pitta');
 await p.evaluate(()=>{const s=document.getElementById('ex_prk');const o=document.createElement('option');o.value='<img src=x>';o.textContent='x';s.appendChild(o);s.value='<img src=x>'});
 await p.click('text=Save examination');
 T('a made-up value is not stored',(await p.evaluate(a=>NC.DB.exams[a].exam.prk,ap))==='');
 await openAll(p);await p.selectOption('#ex_prk','Pitta');await p.click('text=Save examination');
 await issue(p);
 await asDoctor(p,ap);T('Prakriti appears in the finished case',(await txt(p)).includes('Prakriti Pitta'));
 T('prescription is not blocked by Prakriti',await p.evaluate(a=>NC.DB.appts.find(x=>x.id===a).status==='done',ap));
 T('no script errors',p.errs.length===0,p.errs.join('|'));
 // doctor view when nothing answered, then partial, then clear
 const q=await mk(1100);const ap2=await book(q);await asDoctor(q,ap2);
 T('doctor told when patient has not answered',(await txt(q)).includes('the patient has not answered it'));
 T('no Use button without a result',!(await txt(q)).includes('as my Prakriti'));
 await q.evaluate(()=>{NC.DB.patient.prk={a:{0:'v',1:'p',2:'k'}}});await asDoctor(q,ap2);
 T('doctor sees partial count and no result',(await txt(q)).includes('Only 3 of 23 answered')&&!(await txt(q)).includes('as my Prakriti'));
 await asPatient(q,'care');await openAll(q);await q.click('text=Clear my answers');
 T('patient can clear answers',(await q.evaluate(()=>Object.keys(NC.DB.patient.prk.a).length))===0);
 T('no script errors (desktop)',q.errs.length===0,q.errs.join('|'));
 await b.close();
 console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0)
})();
