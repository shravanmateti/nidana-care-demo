/* ---------- Prakriti (Deha prakriti) questionnaire ----------
   Stands in for Nadi pariksha in an online consultation. Modelled on the Deha-prakriti
   features in Charaka Samhita (Vimana 8) and the structure of the CCRAS / Ministry of AYUSH
   Prakriti assessment proforma. Plain-language wording written for patients; it is NOT a
   copy of the official form and has NOT been reviewed by a Vaidya. v=Vata p=Pitta k=Kapha */
const PRK=[
 ["Body frame","Thin, lean, narrow. Either tall or short, bones show","Medium, well proportioned","Large, broad, solid build"],
 ["Body weight","Hard to gain, tends to stay low","Moderate. Gains and loses fairly easily","Gains easily, hard to lose"],
 ["Skin","Dry, rough, cracks easily, feels cool","Warm, soft, tends to rashes, pimples, moles or freckles","Smooth, soft, moist or oily, feels cool"],
 ["Hair","Dry, thin, frizzy or brittle","Fine and soft, goes grey early or thins early","Thick, oily, wavy, dark and glossy"],
 ["Eyes","Small, dry, dull, restless","Sharp and bright, easily red or sore in sun or heat","Large, calm, attractive, thick lashes"],
 ["Appetite","Irregular. Hungry at odd times, sometimes not at all","Strong and sharp. Irritable or weak if a meal is late","Low but steady. Can skip a meal easily"],
 ["Digestion after meals","Gas, bloating, varies day to day","Burning, acidity, digests food fast","Slow, feels heavy, drowsy after meals"],
 ["Bowel habit","Dry, hard stool, constipation, irregular","Loose or soft, 2 or 3 times a day","Regular, once a day, heavy or sticky"],
 ["Sweating","Little sweat","Heavy sweat with a strong smell","Moderate sweat, pleasant smell"],
 ["Weather you dislike","Cold, dry and windy","Hot and sunny","Cold, damp and cloudy"],
 ["Hands and feet","Often cold","Often warm or hot","Cool and slightly moist"],
 ["Sleep","Light and broken, hard to fall asleep, many dreams","Moderate and sound, dreams of fire or anger","Deep and long, hard to wake, sleeps a lot"],
 ["Energy through the day","Comes in bursts, tires quickly, restless","Steady and purposeful, competitive","Slow to start but lasting stamina"],
 ["Walking and movement","Fast, light, always on the move","Medium pace, determined","Slow, steady, graceful"],
 ["Speech","Fast, talks a lot, jumps between topics","Sharp, clear, convincing, can be argumentative","Slow, measured, few words, pleasant"],
 ["Voice","Dry, hoarse, weak or cracking","High and clear, sharp","Deep, pleasant, melodious"],
 ["Learning and memory","Learns fast, forgets fast","Medium and sharp memory","Slow to learn, never forgets"],
 ["Mind under stress","Worried, anxious, fearful","Irritated, angry, impatient","Calm, withdraws, stubborn"],
 ["Temperament","Enthusiastic, creative, mood changes often","Ambitious, determined, intense","Patient, loyal, forgiving, content"],
 ["Making decisions","Changes mind often, finds it hard to decide","Quick and firm","Slow, then holds on to the decision"],
 ["Joints","Thin joints, crack or click often","Medium, loose","Well covered, firm, quiet"],
 ["Teeth and nails","Uneven or crooked teeth, brittle nails","Medium, yellowish teeth, tender gums","Strong, even, white teeth, strong nails"],
 ["Food you naturally like","Sweet, sour, salty and warm food","Sweet, bitter, astringent and cool food","Pungent, bitter, astringent, light and dry food"]
];
const PRK_MIN=15;
const PRK_NAMES={v:"Vata",p:"Pitta",k:"Kapha"};
/* a: {q index: "v"|"p"|"k"}. Shows the answers in a rotated order so that no dosha always sits first. */
function prkOrder(i){const r=["v","p","k"],s=i%3;return r.slice(s).concat(r.slice(0,s))}
function prkCalc(a){
 a=a||{};const c={v:0,p:0,k:0};let n=0;
 for(let i=0;i<PRK.length;i++){const x=a[i];if(x==="v"||x==="p"||x==="k"){c[x]++;n++}}
 const pct={v:n?Math.round(100*c.v/n):0,p:n?Math.round(100*c.p/n):0,k:n?Math.round(100*c.k/n):0};
 const rank=["v","p","k"].sort((x,y)=>c[y]-c[x]||"vpk".indexOf(x)-"vpk".indexOf(y));
 let label="",ready=n>=PRK_MIN;
 if(ready){
  const t=c[rank[0]]/n*100,s=c[rank[1]]/n*100,th=c[rank[2]]/n*100;
  label=t-s>=20?PRK_NAMES[rank[0]]:(t-th<15?"Tridoshaja (Sama)":PRK_NAMES[rank[0]]+"-"+PRK_NAMES[rank[1]]);
 }
 return {n,c,pct,label,ready,total:PRK.length}
}
const PRK_LABELS=["Vata","Pitta","Kapha","Vata-Pitta","Pitta-Vata","Pitta-Kapha","Kapha-Pitta","Vata-Kapha","Kapha-Vata","Tridoshaja (Sama)"];

/* ---------- Ashtavidha pariksha: what a patient can check on themself ----------
   Eight-fold examination (Nadi, Mutra, Mala, Jihva, Shabda, Sparsha, Drik, Akriti). Nadi cannot be felt by the
   patient, so it only asks about the heartbeat; the doctor still decides. Each option is [text, flag]; flag 1 marks a
   warning sign the doctor sees at the top. Wording is original and has NOT been reviewed by a Vaidya. */
const ASH_F=[["nadi","Nadi (pulse)"],["mutra","Mutra (urine)"],["mala","Mala (stool)"],["jihva","Jihva (tongue)"],["shabda","Shabda (voice, sounds)"],["sparsha","Sparsha (touch)"],["drik","Drik (eyes)"],["akriti","Akriti (look, build)"]];
const ASH=[
 ["nadi","Rest for 5 minutes. Is your heartbeat regular?",[["Regular and steady",0],["Skips beats or feels uneven",0],["Racing or pounding at rest",0]]],
 ["mutra","Colour of your urine today",[["Pale straw or clear",0],["Normal yellow",0],["Dark yellow or orange",0],["Red, pink or brown",1],["Cloudy or milky",0]]],
 ["mutra","How often do you pass urine?",[["3 times a day or fewer",0],["4 to 7 times a day",0],["8 or more times a day",0],["Also 2 or more times at night",0]]],
 ["mutra","While passing urine",[["Normal, no trouble",0],["Burning or pain",0],["Weak, slow or hard to start",0],["Strong smell or foam",0]]],
 ["mala","Your stool in the last few days",[["Hard, dry, pellet-like",0],["Soft and well formed",0],["Loose or watery",0],["Sticky, greasy, hard to flush",0],["Black and tarry, or with blood",1]]],
 ["mala","How often do you pass stool?",[["Less than once a day",0],["Once a day",0],["2 or 3 times a day",0],["More than 3 times a day",0]]],
 ["mala","How do you feel afterwards?",[["Fully emptied",0],["Not fully emptied, or straining",0],["Sudden urgency, hard to hold",0]]],
 ["mala","Smell and content",[["Normal",0],["Very foul smell",0],["Undigested food visible",0]]],
 ["jihva","Look at your tongue in daylight. Coating",[["Thin or none, pink tongue",0],["Thick white",0],["Yellow",0],["Brown or black",0]]],
 ["jihva","Tongue surface",[["Normal",0],["Dry or cracked",0],["Swollen with teeth marks",0],["Red tip or sore",0]]],
 ["jihva","Taste in your mouth on waking",[["Normal",0],["Bitter or sour",0],["Sweet or sticky",0],["Salty or metallic",0],["No taste",0]]],
 ["shabda","Your voice",[["Normal",0],["Hoarse or weak",0],["Cracks or breaks",0],["Heavy or blocked, nasal",0]]],
 ["shabda","Breathing sounds",[["Quiet",0],["Wheeze or whistle",1],["Rattle from mucus in the chest",0],["Breathless on a short walk",1]]],
 ["shabda","Other sounds in the body",[["None",0],["Joints crack or click",0],["Loud gurgling in the stomach",0]]],
 ["sparsha","Touch your forehead and arm with the back of your hand. Skin temperature",[["Normal",0],["Cool or cold",0],["Warm or hot",0]]],
 ["sparsha","Skin feel",[["Normal",0],["Dry and rough",0],["Oily or clammy",0]]],
 ["sparsha","Press gently on the painful or affected area",[["Not tender",0],["Tender when pressed",0],["Swollen, hot or hard",0],["A lump can be felt",0]]],
 ["sparsha","Press your shin with a thumb for 5 seconds",[["Bounces back at once",0],["Dent stays for a few seconds",1]]],
 ["drik","The white of your eyes",[["White",0],["Yellowish",1],["Red",0]]],
 ["drik","Pull down your lower eyelid. Inside colour",[["Pink or red",0],["Pale",0]]],
 ["drik","Eye symptoms",[["None",0],["Itchy or watery",0],["Dry or gritty",0],["Puffy lids",0],["Blurred vision",0]]],
 ["akriti","Your weight in the last 3 months",[["About the same",0],["Lost more than 3 kg without trying",1],["Gained weight",0]]],
 ["akriti","How you look",[["Normal",0],["Puffy face or swelling",0],["Pale and tired looking",0],["Dark circles under the eyes",0]]],
 ["akriti","Strength and energy",[["Normal",0],["Tire easily",0],["Too weak to do daily tasks",1]]]
];
/* a: {question index: option index}. Returns {n, flags:[{f,q,t}], by:{field:[texts]}} */
function ashRead(a){
 a=a||{};const by={},flags=[];let n=0;
 ASH.forEach((q,i)=>{const o=q[2][a[i]];if(!o)return;n++;(by[q[0]]=by[q[0]]||[]).push(o[0]);if(o[1])flags.push({f:q[0],q:q[1],t:o[0]})});
 return {n,flags,by,total:ASH.length}
}
