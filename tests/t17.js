// t17: Ashtavidha self-check (patient answers, warning signs, doctor view and copy into findings)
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
 const pk=(p,i,j)=>p.click('.ashq[data-q="'+i+'"] button[data-j="'+j+'"]');
 // data
 T('24 questions across all eight fields',await p.evaluate(()=>ASH.length===24&&ASH_F.every(f=>ASH.some(q=>q[0]===f[0]))));
 T('every question has 2 or more answers, each with text and a 0/1 flag',await p.evaluate(()=>ASH.every(q=>q[2].length>=2&&q[2].every(o=>o[0].length>2&&(o[1]===0||o[1]===1)))));
 T('read ignores bad values',await p.evaluate(()=>ashRead({0:9,1:'x',2:-1,3:1}).n===1));
 T('flags collected',await p.evaluate(()=>{const r=ashRead({4:4,12:1,21:0});return r.flags.length===2&&r.by.mala.length===1}));
 // patient
 await asPatient(p,'care');await openAll(p);
 T('patient sees the body signs card',(await txt(p)).includes('Body signs check (optional'));
 T('card says it does not replace the exam',(await txt(p)).includes('does not replace the exam'));
 T('24 question groups',(await p.$$('.ashq')).length===24);
 T('starts at 0 answered',(await txt(p)).includes('0 of 24 answered'));
 T('warning box hidden at the start',await p.evaluate(()=>getComputedStyle(document.querySelector('.ashF')).display==='none'));
 await pk(p,1,2);await pk(p,2,1);await pk(p,8,1);
 T('counter updates',(await txt(p)).includes('3 of 24 answered'));
 T('chosen answer highlighted and announced',await p.evaluate(()=>{const x=document.querySelector('.ashq[data-q="1"] button[data-j="2"]');return x.classList.contains('on')&&x.getAttribute('aria-pressed')==='true'}));
 await pk(p,2,1);
 T('tapping again unselects',(await txt(p)).includes('2 of 24 answered'));
 await pk(p,4,4);
 T('warning appears for black or bloody stool',await p.evaluate(()=>{const e=document.querySelector('.ashF');return getComputedStyle(e).display!=='none'&&/emergency care/.test(e.innerText)&&/black and tarry/.test(e.innerText.toLowerCase())}));
 await pk(p,4,1);
 T('warning goes away when answer changed',await p.evaluate(()=>getComputedStyle(document.querySelector('.ashF')).display==='none'));
 await pk(p,4,4);await pk(p,18,1);await pk(p,12,1);
 T('answers saved per appointment',await p.evaluate(a=>Object.keys(NC.DB.exams[a].self.ash).length,ap)===5);
 await p.reload();await asPatient(p,'care');await openAll(p);
 T('answers survive a reload',(await txt(p)).includes('5 of 24 answered'));
 T('no horizontal scroll on a phone',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 // doctor
 await asDoctor(p,ap);
 const d=await txt(p);
 T('doctor sees entries marked unverified',d.includes('Body signs check (entered by the patient, not verified)'));
 T('doctor sees the warning signs on top',d.includes('Patient marked warning signs')&&d.includes('Black and tarry, or with blood')&&d.includes('Yellowish')&&d.includes('Wheeze or whistle'));
 T('answers grouped by field',/Mutra: Dark yellow or orange/.test(d)&&/Mala: Black and tarry/.test(d)&&/Jihva: Thick white/.test(d));
 T('appointment list tagged',await (async()=>{await p.evaluate(()=>{NC.goto('doctor','appts');NC.closeCase&&NC.closeCase()});return (await txt(p)).includes('Patient marked a warning sign')})());
 await asDoctor(p,ap);
 await p.click('button:has-text("Copy into my findings")');await openAll(p);
 T('copy fills the findings',await p.evaluate(()=>/Patient reports: Dark yellow or orange/.test(document.getElementById('ex_mutra').value)&&/Thick white/.test(document.getElementById('ex_jihva').value)));
 T('copy leaves unanswered fields empty',await p.evaluate(()=>document.getElementById('ex_sparsha').value===''&&document.getElementById('ex_akriti').value===''));
 await p.fill('#ex_mala','my own note');await p.click('button:has-text("Copy into my findings")');await openAll(p);
 T('copy never overwrites what the doctor typed',await p.evaluate(()=>document.getElementById('ex_mala').value==='my own note'));
 // remote mode keeps touch fields empty
 await p.evaluate(()=>{NC.DB.exams[NC.DB.appts.at(-1).id].self.ash[14]=2;NC.DB.exams[NC.DB.appts.at(-1).id].self.ash[0]=1});
 await asDoctor(p,ap);await p.click('#exModes button:has-text("Remote video only")');await openAll(p);
 await p.click('button:has-text("Copy into my findings")');await openAll(p);
 T('remote copy skips Nadi and Sparsha',await p.evaluate(()=>document.getElementById('ex_nadi').value===''&&document.getElementById('ex_sparsha').value===''));
 T('remote copy still fills other fields',await p.evaluate(()=>document.getElementById('ex_drik').value.includes('Patient reports')));
 T('patient text is escaped',await (async()=>{await p.evaluate(a=>{NC.DB.exams[a].self.ash[3]='<img src=x onerror=1>'},ap);await asDoctor(p,ap);return !(await p.evaluate(()=>document.body.innerHTML.includes('<img src=x')))})());
 T('no script errors',p.errs.length===0,p.errs.join('|'));
 // empty, then clear
 const q=await mk(1100);const ap2=await book(q);await asDoctor(q,ap2);
 T('doctor told when patient has not answered',(await txt(q)).includes('Body signs check (Ashtavidha): the patient has not answered it'));
 await asPatient(q,'care');await openAll(q);await pk(q,1,1);await q.click('text=Clear these answers');
 T('patient can clear answers',(await q.evaluate(a=>Object.keys(NC.DB.exams[a].self.ash||{}).length,ap2))===0);
 T('no script errors (desktop)',q.errs.length===0,q.errs.join('|'));
 await b.close();
 console.log(ok+' passed, '+bad+' failed');process.exit(bad?1:0)
})();
