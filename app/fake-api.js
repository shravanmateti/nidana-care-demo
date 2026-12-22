/* Vaidyavani demo: a pretend server that lives inside the browser.
   It answers the same /api/v1 calls the real site makes, so the screens behave
   exactly like the live site, but nothing leaves the tester's phone or laptop.
   Everything is saved in this browser only (localStorage). */
(function () {
  "use strict";
  var KEY = "vv-demo-state-v2";
  var SET = {"version": "prakriti-19-v1", "scoring": {"single_dosha_minimum": 13, "tridosha_maximum_spread": 2}, "questions": [{"id": "body-build", "pictures": ["/images/prakriti/v1/q1a.jpg", "/images/prakriti/v1/q1b.jpg", "/images/prakriti/v1/q1c.jpg"], "text": {"en": "How is your body built?", "te": "మీ శరీరం ఎలా ఉంటుంది?", "hi": "आपके शरीर की बनावट कैसी है?"}, "options": {"en": ["Thin, narrow", "Medium", "Broad, big"], "te": ["సన్నగా", "మధ్యస్థంగా", "వెడల్పుగా, పెద్దగా"], "hi": ["दुबली, पतली", "मध्यम", "चौड़ी, भारी"]}}, {"id": "weight", "pictures": ["/images/prakriti/v1/q2a.jpg", "/images/prakriti/v1/q2b.jpg", "/images/prakriti/v1/q2c.jpg"], "text": {"en": "How is your weight?", "te": "మీ బరువు ఎలా ఉంటుంది?", "hi": "आपका वज़न कैसा रहता है?"}, "options": {"en": ["Thin. Hard to gain", "Goes up and down", "Heavy. Hard to lose"], "te": ["సన్నం. బరువు పెరగడం కష్టం", "పెరుగుతుంది, తగ్గుతుంది", "ఎక్కువ బరువు. తగ్గడం కష్టం"], "hi": ["दुबला। वज़न मुश्किल से बढ़ता है", "घटता-बढ़ता है", "भारी। घटाना मुश्किल"]}}, {"id": "skin", "pictures": ["/images/prakriti/v1/q3a.jpg", "/images/prakriti/v1/q3b.jpg", "/images/prakriti/v1/q3c.jpg"], "text": {"en": "How is your skin?", "te": "మీ చర్మం ఎలా ఉంటుంది?", "hi": "आपकी त्वचा कैसी है?"}, "options": {"en": ["Dry", "Oily, pimples", "Soft and thick"], "te": ["పొడిగా", "జిడ్డుగా, మొటిమలు", "మెత్తగా, మందంగా"], "hi": ["रूखी", "तैलीय, मुँहासे", "मुलायम और मोटी"]}}, {"id": "hair", "pictures": ["/images/prakriti/v1/q4a.jpg", "/images/prakriti/v1/q4b.jpg", "/images/prakriti/v1/q4c.jpg"], "text": {"en": "How is your hair?", "te": "మీ జుట్టు ఎలా ఉంటుంది?", "hi": "आपके बाल कैसे हैं?"}, "options": {"en": ["Dry, rough, falls", "Thin, turns grey early", "Thick and shiny"], "te": ["పొడి, గరుకు, రాలుతుంది", "పలుచన, త్వరగా తెల్లబడుతుంది", "ఒత్తుగా, మెరుస్తూ"], "hi": ["रूखे, खुरदरे, झड़ते हैं", "पतले, जल्दी सफ़ेद", "घने और चमकदार"]}}, {"id": "eyes", "pictures": ["/images/prakriti/v1/q5a.jpg", "/images/prakriti/v1/q5b.jpg", "/images/prakriti/v1/q5c.jpg"], "text": {"en": "How are your eyes?", "te": "మీ కళ్ళు ఎలా ఉంటాయి?", "hi": "आपकी आँखें कैसी हैं?"}, "options": {"en": ["Small, dry", "Sharp", "Big, thick lashes"], "te": ["చిన్నవి, పొడిగా", "తీక్షణంగా", "పెద్దవి, ఒత్తు రెప్పలు"], "hi": ["छोटी, सूखी", "तेज़", "बड़ी, घनी पलकें"]}}, {"id": "sweat", "pictures": ["/images/prakriti/v1/q6a.jpg", "/images/prakriti/v1/q6b.jpg", "/images/prakriti/v1/q6c.jpg"], "text": {"en": "When you walk or work hard, how much do you sweat?", "te": "నడిచినప్పుడు లేదా కష్టపడినప్పుడు ఎంత చెమట పడుతుంది?", "hi": "चलने या मेहनत करने पर कितना पसीना आता है?"}, "options": {"en": ["Very little", "Very much, with smell", "Some, in humid weather"], "te": ["చాలా తక్కువ", "చాలా ఎక్కువ, వాసనతో", "కొంచెం, ఉక్కగా ఉన్నప్పుడు"], "hi": ["बहुत कम", "बहुत ज़्यादा, बदबू के साथ", "थोड़ा, उमस में"]}}, {"id": "heat-and-cold", "pictures": ["/images/prakriti/v1/q7a.jpg", "/images/prakriti/v1/q7b.jpg", "/images/prakriti/v1/q7c.jpg"], "text": {"en": "How do you feel in heat and cold?", "te": "వేడి, చలి మీకు ఎలా అనిపిస్తాయి?", "hi": "गर्मी और ठंड में आपको कैसा लगता है?"}, "options": {"en": ["I feel cold", "I feel hot", "I am mostly comfortable"], "te": ["నాకు చలిగా ఉంటుంది", "నాకు వేడిగా ఉంటుంది", "ఎక్కువగా హాయిగానే ఉంటుంది"], "hi": ["मुझे ठंड लगती है", "मुझे गर्मी लगती है", "ज़्यादातर आराम रहता है"]}}, {"id": "hunger", "pictures": ["/images/prakriti/v1/q8a.jpg", "/images/prakriti/v1/q8b.jpg", "/images/prakriti/v1/q8c.jpg"], "text": {"en": "How is your hunger?", "te": "మీ ఆకలి ఎలా ఉంటుంది?", "hi": "आपकी भूख कैसी है?"}, "options": {"en": ["Changes every day", "Very hungry, often", "Little. Can skip meals"], "te": ["రోజుకో రకంగా", "చాలా ఆకలి, తరచూ", "తక్కువ. భోజనం మానగలను"], "hi": ["रोज़ बदलती है", "तेज़ भूख, बार-बार", "कम। खाना टाल सकते हैं"]}}, {"id": "digestion", "pictures": ["/images/prakriti/v1/q9a.jpg", "/images/prakriti/v1/q9b.jpg", "/images/prakriti/v1/q9c.jpg"], "text": {"en": "How is your digestion?", "te": "మీ జీర్ణశక్తి ఎలా ఉంటుంది?", "hi": "आपका पाचन कैसा है?"}, "options": {"en": ["Gas, hard stool", "Hungry again soon", "Slow, feel heavy"], "te": ["గ్యాస్, మలబద్ధకం", "త్వరగా మళ్ళీ ఆకలి", "నెమ్మది, కడుపు బరువుగా"], "hi": ["गैस, कब्ज़", "जल्दी फिर भूख", "धीमा, पेट भारी"]}}, {"id": "thirst", "pictures": ["/images/prakriti/v1/q10a.jpg", "/images/prakriti/v1/q10b.jpg", "/images/prakriti/v1/q10c.jpg"], "text": {"en": "How thirsty do you get?", "te": "మీకు దాహం ఎలా ఉంటుంది?", "hi": "आपको प्यास कैसी लगती है?"}, "options": {"en": ["Changes: sometimes forget", "Very thirsty, often", "Not very thirsty"], "te": ["మారుతుంది: ఒక్కోసారి మర్చిపోతాను", "చాలా దాహం, తరచూ", "పెద్దగా దాహం ఉండదు"], "hi": ["बदलती है: कभी भूल जाते हैं", "बहुत प्यास, बार-बार", "ज़्यादा प्यास नहीं"]}}, {"id": "eating-speed", "pictures": ["/images/prakriti/v1/q11a.jpg", "/images/prakriti/v1/q11b.jpg", "/images/prakriti/v1/q11c.jpg"], "text": {"en": "How fast do you eat?", "te": "మీరు ఎంత వేగంగా తింటారు?", "hi": "आप कितनी जल्दी खाते हैं?"}, "options": {"en": ["Very fast", "Steady, enjoy food", "Slowly"], "te": ["చాలా వేగంగా", "మామూలుగా, ఆస్వాదిస్తూ", "నెమ్మదిగా"], "hi": ["बहुत जल्दी", "सामान्य, स्वाद लेकर", "धीरे-धीरे"]}}, {"id": "sleep", "pictures": ["/images/prakriti/v1/q12a.jpg", "/images/prakriti/v1/q12b.jpg", "/images/prakriti/v1/q12c.jpg"], "text": {"en": "How do you sleep?", "te": "మీ నిద్ర ఎలా ఉంటుంది?", "hi": "आपकी नींद कैसी है?"}, "options": {"en": ["Light. Wake easily", "Good. Wake fresh", "Very deep. Hard to wake"], "te": ["తేలిక నిద్ర. త్వరగా లేస్తాను", "మంచి నిద్ర. ఉత్సాహంగా లేస్తాను", "గాఢ నిద్ర. లేవడం కష్టం"], "hi": ["हल्की। जल्दी खुल जाती है", "अच्छी। ताज़ा उठते हैं", "बहुत गहरी। उठना मुश्किल"]}}, {"id": "learning", "pictures": ["/images/prakriti/v1/q13a.jpg", "/images/prakriti/v1/q13b.jpg", "/images/prakriti/v1/q13c.jpg"], "text": {"en": "How do you learn new things?", "te": "కొత్త విషయాలు ఎలా నేర్చుకుంటారు?", "hi": "आप नई बातें कैसे सीखते हैं?"}, "options": {"en": ["Learn fast, forget fast", "Learn fast, remember when needed", "Learn slowly, remember long"], "te": ["త్వరగా నేర్చి, త్వరగా మరుస్తాను", "త్వరగా నేర్చి, కావాలంటే గుర్తొస్తుంది", "నెమ్మదిగా నేర్చి, బాగా గుర్తుంటుంది"], "hi": ["जल्दी सीखते, जल्दी भूलते", "जल्दी सीखते, ज़रूरत पर याद आता है", "धीरे सीखते, लंबे समय तक याद"]}}, {"id": "attention", "pictures": ["/images/prakriti/v1/q14a.jpg", "/images/prakriti/v1/q14b.jpg", "/images/prakriti/v1/q14c.jpg"], "text": {"en": "How do you pay attention?", "te": "పని మీద మీ ధ్యాస ఎలా ఉంటుంది?", "hi": "काम में आपका ध्यान कैसा रहता है?"}, "options": {"en": ["Mind jumps around", "Sharp. Angry if disturbed", "Slow to start, then long"], "te": ["మనసు అటూ ఇటూ పోతుంది", "గట్టి ధ్యాస. అడ్డు వస్తే కోపం", "మొదలు నెమ్మది, తర్వాత చాలాసేపు"], "hi": ["मन इधर-उधर भागता है", "तेज़ ध्यान। टोकने पर गुस्सा", "धीमी शुरुआत, फिर देर तक"]}}, {"id": "work-style", "pictures": ["/images/prakriti/v1/q15a.jpg", "/images/prakriti/v1/q15b.jpg", "/images/prakriti/v1/q15c.jpg"], "text": {"en": "How do you work?", "te": "మీరు పని ఎలా చేస్తారు?", "hi": "आप काम कैसे करते हैं?"}, "options": {"en": ["Many things at once", "I want to win and lead", "Same steady work"], "te": ["ఒకేసారి చాలా పనులు", "గెలవాలి, ముందుండాలి", "ఒకే పని, నిలకడగా"], "hi": ["एक साथ कई काम", "जीतना और आगे रहना", "एक ही काम, टिककर"]}}, {"id": "changing-decisions", "pictures": ["/images/prakriti/v1/q16a.jpg", "/images/prakriti/v1/q16b.jpg", "/images/prakriti/v1/q16c.jpg"], "text": {"en": "After you decide, do you change your mind?", "te": "ఒకసారి నిర్ణయం తీసుకున్నాక మనసు మార్చుకుంటారా?", "hi": "फ़ैसला लेने के बाद क्या आप मन बदलते हैं?"}, "options": {"en": ["Often", "No. I decide fast", "No. I decide slowly"], "te": ["తరచూ మారుస్తాను", "మార్చను. త్వరగా నిర్ణయిస్తాను", "మార్చను. నెమ్మదిగా నిర్ణయిస్తాను"], "hi": ["अक्सर", "नहीं। जल्दी फ़ैसला लेते हैं", "नहीं। सोच-समझकर धीरे लेते हैं"]}}, {"id": "group-talk", "pictures": ["/images/prakriti/v1/q17a.jpg", "/images/prakriti/v1/q17b.jpg", "/images/prakriti/v1/q17c.jpg"], "text": {"en": "When people are talking in a group, what do you do?", "te": "అందరూ కలిసి మాట్లాడేటప్పుడు మీరు ఏం చేస్తారు?", "hi": "लोगों के बीच बातचीत में आप क्या करते हैं?"}, "options": {"en": ["Talk fast", "Speak firmly, lead", "Mostly listen"], "te": ["వేగంగా మాట్లాడతాను", "గట్టిగా చెప్పి, దారి చూపుతాను", "ఎక్కువగా వింటాను"], "hi": ["तेज़ बोलते हैं", "पक्के से बोलते, राह दिखाते", "ज़्यादातर सुनते हैं"]}}, {"id": "common-feeling", "pictures": ["/images/prakriti/v1/q18a.jpg", "/images/prakriti/v1/q18b.jpg", "/images/prakriti/v1/q18c.jpg"], "text": {"en": "Which feeling comes most often?", "te": "మీకు ఎక్కువగా కలిగే భావం ఏది?", "hi": "कौन-सा भाव सबसे ज़्यादा आता है?"}, "options": {"en": ["Worry, fear", "Anger", "Sadness"], "te": ["ఆందోళన, భయం", "కోపం", "బాధ, దిగులు"], "hi": ["चिंता, डर", "गुस्सा", "उदासी"]}}, {"id": "after-quarrel", "pictures": ["/images/prakriti/v1/q19a.jpg", "/images/prakriti/v1/q19b.jpg", "/images/prakriti/v1/q19c.jpg"], "text": {"en": "After a quarrel, what happens?", "te": "గొడవ తర్వాత ఏమవుతుంది?", "hi": "झगड़े के बाद क्या होता है?"}, "options": {"en": ["Make up quickly", "Angry for a while, then make up", "Hard to make up"], "te": ["త్వరగా కలిసిపోతాను", "కొంతసేపు కోపం, తర్వాత కలుస్తాను", "మళ్ళీ కలవడం కష్టం"], "hi": ["जल्दी मान जाते हैं", "कुछ देर गुस्सा, फिर सुलह", "सुलह करना मुश्किल"]}}]};
  var LOCALES = ["en-IN", "te-IN", "hi-IN"];
  var ALIAS = { en: "en-IN", te: "te-IN", hi: "hi-IN" };
  var ADMIN_PHONE = "+919999900000";
  var DEFAULT_CONSENT = {
    "en-IN": "I agree to my assessment answers and results being saved in my account. This assessment is not a diagnosis.",
    "te-IN": "నా పరీక్ష జవాబులు, ఫలితాలు నా ఖాతాలో భద్రపరచడానికి నేను ఒప్పుకుంటున్నాను. ఈ పరీక్ష రోగ నిర్ధారణ కాదు.",
    "hi-IN": "मैं अपने आकलन के जवाब और नतीजे अपने खाते में सहेजने के लिए सहमत हूँ। यह आकलन रोग निदान नहीं है।",
  };
  var TERMS = {
    version: "draft-1",
    title: "Terms and Conditions",
    status: "DRAFT",
    content:
      "Placeholder for registration testing. Final Terms and Conditions have not been published.",
    content_hash: "demo-terms-hash-draft-1",
  };

  if (/[?&]reset=1/.test(location.search)) {
    try { localStorage.removeItem(KEY); localStorage.removeItem("vv-doctor-groups-v1"); } catch (e) {}
    try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) {}
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      var r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 3) | 8).toString(16);
    });
  }
  function now() { return new Date().toISOString(); }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }

  /* ---------- the question set, in the shape the real server sends ---------- */
  function normalizedDocument() {
    var doc = clone(SET);
    doc.questions.forEach(function (q) {
      ["text", "options"].forEach(function (f) {
        var out = {};
        Object.keys(q[f]).forEach(function (k) { out[ALIAS[k] || k] = q[f][k]; });
        q[f] = out;
      });
      q.pictures = q.pictures.map(function (p) { return p.replace(/^\//, ""); });
    });
    doc.scoring = {
      single_dosha_minimum: Number(doc.scoring.single_dosha_minimum),
      tridosha_maximum_spread: Number(doc.scoring.tridosha_maximum_spread),
    };
    doc.consent = clone(DEFAULT_CONSENT);
    return doc;
  }
  function makeVersion(number, status, base, doc, revision) {
    var id = uuid();
    return {
      id: id, version: number, status: status, base_version_id: base,
      revision: revision, published_at: status === "PUBLISHED" ? now() : null,
      document: doc,
      language_releases: LOCALES.map(function (l, i) {
        return { id: uuid(), locale: l, revision: 1, content_hash: "demo-" + l + "-" + number,
                 reviewed_at: status === "PUBLISHED" ? now() : null };
      }),
    };
  }

  /* ---------- sample doctors waiting for the admin ---------- */
  function sampleDoctor(first, last, email, phone, status, fee, spec, year, regno, groups, areas, expiry) {
    var id = uuid();
    var docId = uuid();
    return {
      user: {
        id: id, role: "DOCTOR", first_name: first, last_name: last, email: email,
        phone_number: phone, email_verified: true, phone_verified: true,
        is_registered: true, created_date: now(), last_modified_date: now(),
      },
      profile: {
        photo_id: null, languages: ["English", "Telugu"], addresses: [{
          id: uuid(), label: "Clinic", address_line_1: "12 Temple Road", address_line_2: "",
          city: "Hyderabad", state: "Telangana", pincode: "500001", country: "India" }],
        major_complaint: "", previous_assessments_treatments: "",
        qualifications: [{ id: uuid(), qualification: "BAMS", institution: "Government Ayurvedic College",
          year_of_completion: year - 6, document_id: docId }],
        registration_year: year, registration_number: regno, registration_expiry: expiry || null, specializations: spec,
        consultation_fee: fee, bio: "Sample doctor for the demo.",
        care_groups: groups || [], care_groups_all: false, care_areas: areas || [],
        has_draft: false, terms_consent: null,
        verification_status: status, verified_date: status === "VERIFIED" ? now() : null,
        verified_by: null, verification_note: "",
      },
      documents: [{ id: docId, doctor_id: id, doc_type: "QUALIFICATION_CERTIFICATE",
        mime_type: "application/pdf", uploaded_at: now(), review_status: "PENDING",
        review_note: "", last_modified_date: now() }],
      events: [],
    };
  }

  function freshState() {
    var doc = normalizedDocument();
    var v1 = makeVersion(1, "PUBLISHED", null, doc, 1);
    var d1 = sampleDoctor("Anjali", "Rao", "anjali.rao@example.com", "+919000000001", "VERIFIED", "500", ["Panchakarma", "Kayachikitsa"], 2018, "AP-12345", [1, 2, 8, 9], ["stomach", "urine"], "2029-03-31");
    var d2 = sampleDoctor("Suresh", "Kumar", "suresh.kumar@example.com", "+919000000002", "VERIFIED", "500", ["Kayachikitsa"], 2015, "TS-67890", [4, 5, 6, 7], ["skin", "men"], "2028-06-30");
    var d3 = sampleDoctor("Meera", "Iyer", "meera.iyer@example.com", "+919000000003", "IN_VERIFICATION", "600", ["Shalakya"], 2012, "KA-24680", [2, 3], ["urine", "women"], "2027-12-31");
    return {
      users: {}, profiles: {}, documents: {}, files: {}, photos: {},
      sessionUserId: null, challenges: {}, attempts: {},
      templates: { active: v1.id, versions: [v1] },
      doctors: [d1, d2, d3],
    };
  }

  var state;
  try { state = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { state = null; }
  if (!state) state = freshState();
  var memoryFiles = {};
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  /* ---------- helpers ---------- */
  function ApiFail(status, code, message) { this.status = status; this.code = code; this.message = message; }
  function fail(status, code, message) { throw new ApiFail(status, code, message); }
  function json(status, body) {
    return new Response(JSON.stringify(body), { status: status, headers: { "Content-Type": "application/json" } });
  }
  function currentUser() {
    var id = state.sessionUserId;
    if (!id) return null;
    if (state.users[id]) return state.users[id];
    for (var i = 0; i < state.doctors.length; i++) if (state.doctors[i].user.id === id) return state.doctors[i].user;
    return null;
  }
  function requireUser(role) {
    var u = currentUser();
    if (!u) fail(401, "sign_in_required", "Sign in to continue.");
    if (role && u.role !== role) fail(403, "role_not_allowed", "You do not have access to this page.");
    return u;
  }
  function emptyProfile(user) {
    return {
      photo_id: null, languages: [], addresses: [], major_complaint: "",
      previous_assessments_treatments: "", qualifications: [], registration_year: null,
      registration_number: "", registration_expiry: null, specializations: [], consultation_fee: null, bio: "",
      care_groups: [], care_groups_all: false, care_areas: [],
      has_draft: false, terms_consent: null,
      verification_status: user.role === "DOCTOR" ? "IN_VERIFICATION" : undefined,
      verified_date: null, verified_by: null, verification_note: "",
    };
  }
  function profileView(user) {
    var sample = state.doctors.filter(function (d) { return d.user.id === user.id; })[0];
    if (sample) return Object.assign({}, user, sample.profile);
    var p = state.profiles[user.id] || (state.profiles[user.id] = emptyProfile(user));
    var view = Object.assign({}, user, p);
    if (user.role !== "DOCTOR") { delete view.verification_status; }
    return view;
  }
  function signInUser(kind, recipient, intent) {
    if (kind === "phone") {
      var sample = state.doctors.filter(function (d) { return d.user.phone_number === recipient; })[0];
      if (sample) { state.sessionUserId = sample.user.id; save(); return sample.user; }
    }
    var key = kind + ":" + recipient;
    var id = null;
    Object.keys(state.users).forEach(function (k) { if (state.users[k]._key === key) id = k; });
    var user;
    if (id) user = state.users[id];
    else {
      var admin = kind === "phone" && recipient === ADMIN_PHONE;
      id = uuid();
      user = {
        id: id, _key: key, role: admin ? "ADMIN" : intent === "DOCTOR" ? "DOCTOR" : "PATIENT",
        first_name: admin ? "Admin" : "", last_name: admin ? "User" : "",
        email: kind === "email" ? recipient : "", phone_number: kind === "phone" ? recipient : "",
        email_verified: kind === "email", phone_verified: kind === "phone",
        is_registered: admin, created_date: now(), last_modified_date: now(),
      };
      state.users[id] = user;
    }
    state.sessionUserId = user.id;
    save();
    return user;
  }
  function publicUser(u) {
    var c = Object.assign({}, u); delete c._key; return c;
  }
  function authResult(user, intent, extra) {
    var target = user.role === "ADMIN" ? "/desk" : user.role === "DOCTOR" ? (user.is_registered ? "/doctor" : "/registration") : "/camp";
    return Object.assign({ outcome: "authenticated", message: "Verified successfully.",
      intent: intent, user: publicUser(user), redirect_to: target }, extra || {});
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }
  function normalizePhone(v) {
    var s = String(v).replace(/[\s()-]/g, "");
    if (s.charAt(0) !== "+") fail(422, "invalid_contact", "Enter a valid email address and international phone number.");
    if (!/^\+[1-9][0-9]{7,14}$/.test(s)) fail(422, "invalid_contact", "Enter a valid email address and international phone number.");
    return s;
  }
  function readFileAsDataUrl(blob) {
    return new Promise(function (resolve) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = function () { resolve(""); };
      r.readAsDataURL(blob);
    });
  }

  /* ---------- profile ---------- */
  function putProfile(user, body) {
    if (user.role === "ADMIN") fail(403, "role_not_allowed", "Administrator profiles cannot be registered here.");
    var fields = ["photo_id","first_name","last_name","email","phone_number","languages","addresses",
      "major_complaint","previous_assessments_treatments","qualifications","registration_year",
      "registration_number","registration_expiry","specializations","consultation_fee","bio","care_groups","care_groups_all","care_areas"];
    var p = {};
    fields.forEach(function (f) { p[f] = body[f]; });
    p.first_name = (p.first_name || "").trim(); p.last_name = (p.last_name || "").trim();
    p.email = (p.email || "").trim(); p.phone_number = (p.phone_number || "").trim();
    if (p.email) { if (!validEmail(p.email)) fail(422, "invalid_contact", "Enter a valid email address and international phone number."); p.email = p.email.toLowerCase(); }
    if (p.phone_number) p.phone_number = normalizePhone(p.phone_number);
    if (user.email_verified && p.email !== user.email) fail(422, "verified_contact", "A verified sign-in contact cannot be changed here.");
    if (user.phone_verified && p.phone_number !== user.phone_number) fail(422, "verified_contact", "A verified sign-in contact cannot be changed here.");
    ["addresses", "qualifications"].forEach(function (k) {
      var ids = (p[k] || []).map(function (i) { return i.id; }).filter(Boolean);
      if (ids.length !== new Set(ids).size) fail(422, "duplicate_item", "Remove duplicate addresses or qualifications.");
    });
    p.languages = p.languages || []; p.addresses = p.addresses || [];
    p.qualifications = p.qualifications || []; p.specializations = p.specializations || [];
    p.care_groups = (p.care_groups || []).map(Number).filter(function (n) { return n >= 1 && n <= 48; });
    p.care_groups = p.care_groups.filter(function (n, i) { return p.care_groups.indexOf(n) === i; });
    p.care_groups_all = !!p.care_groups_all;
    var AREAS = ["pain","stomach","urine","skin","sleep","sugar","bp","women","men","breath","hair","other"];
    p.care_areas = (p.care_areas || []).filter(function (a, i, list) { return AREAS.indexOf(a) >= 0 && list.indexOf(a) === i; });
    if (user.role !== "DOCTOR") { p.care_groups = []; p.care_groups_all = false; p.care_areas = []; }
    p.registration_expiry = p.registration_expiry || null;
    if (user.role === "PATIENT") {
      if (p.qualifications.length || p.registration_number || p.registration_year || p.specializations.length ||
          (p.consultation_fee !== null && p.consultation_fee !== "" && p.consultation_fee !== undefined && p.consultation_fee !== 0) || p.bio)
        fail(422, "invalid_profile", "Doctor fields cannot be saved in a patient profile.");
    }
    var register = body.action === "REGISTER";
    if (register) {
      var doctor = user.role === "DOCTOR";
      var req = doctor ? [
        ["First name", p.first_name], ["Last name", p.last_name], ["Email", p.email],
        ["Phone number", p.phone_number], ["Languages", p.languages.length], ["Address", p.addresses.length],
      ] : [
        ["Name", p.first_name], ["Phone number", p.phone_number || p.email],
        ["Languages", p.languages.length], ["PIN code", p.addresses.length && p.addresses[0].pincode],
      ];
      p.addresses.forEach(function (a, i) {
        if (doctor) req.push(["Address " + (i + 1) + ": address line 1", a.address_line_1]);
        if (doctor) req.push(["Address " + (i + 1) + ": pincode", a.pincode]);
      });
      if (user.role === "DOCTOR") {
        // The demo's sample doctors have no photo, so they may save changes without one.
        var isSample = state.doctors.some(function (d) { return d.user.id === user.id; });
        req.push(["Photo", p.photo_id || isSample], ["Qualifications", p.qualifications.length],
          ["Registration year", p.registration_year], ["Registration number", p.registration_number],
          ["Registration expiry date", p.registration_expiry],
          ["Specializations", p.specializations.length],
          ["Care areas you treat", p.care_groups_all || p.care_areas.length || p.care_groups.length],
          ["Consultation fee", p.consultation_fee !== null && p.consultation_fee !== "" && p.consultation_fee !== undefined]);
        p.qualifications.forEach(function (q, i) {
          [["qualification", "qualification"], ["institution", "institution"],
           ["year_of_completion", "year of completion"], ["document_id", "document id"]].forEach(function (f) {
            req.push(["Qualification " + (i + 1) + ": " + f[1], q[f[0]]]);
          });
        });
      }
      var missing = req.filter(function (r) { return !r[1]; }).map(function (r) { return r[0]; });
      if (missing.length) fail(422, "incomplete_registration", "Complete required fields: " + missing.join(", ") + ".");
      var tc = body.terms_consent;
      if (!tc || !tc.accepted) fail(422, "consent_required", "Agree to the Terms and Conditions to register.");
      if (tc.version !== TERMS.version || tc.content_hash !== TERMS.content_hash)
        fail(409, "terms_changed", "Terms and Conditions changed. Refresh and review them before registering.");
    }
    // Sample doctors keep their profile with the sample, so their saved changes show again.
    var sampleDoc = state.doctors.filter(function (d) { return d.user.id === user.id; })[0];
    var prev = sampleDoc ? sampleDoc.profile : state.profiles[user.id] || emptyProfile(user);
    var next = Object.assign({}, prev, p);
    if (register) {
      next.has_draft = false;
      next.terms_consent = { id: uuid(), document_version: TERMS.version, content_hash: TERMS.content_hash,
        document_status: TERMS.status, accepted_date: now() };
      if (user.role === "DOCTOR") next.verification_status = "IN_VERIFICATION";
      user.is_registered = true;
    } else {
      next.has_draft = true;
    }
    user.first_name = p.first_name; user.last_name = p.last_name;
    user.email = p.email; user.phone_number = p.phone_number;
    user.last_modified_date = now();
    if (sampleDoc) sampleDoc.profile = next; else state.profiles[user.id] = next;
    if (user.role === "DOCTOR" && user.phone_number) {
      // The patient screens read this to show matching doctors first (by phone number).
      try {
        var chosen = JSON.parse(localStorage.getItem("vv-doctor-groups-v1") || "{}");
        chosen[user.phone_number] = { all: next.care_groups_all, groups: next.care_groups, areas: next.care_areas };
        localStorage.setItem("vv-doctor-groups-v1", JSON.stringify(chosen));
      } catch (e) {}
    }
    save();
    return profileView(user);
  }

  /* ---------- prakriti ---------- */
  function score(answers, rule) {
    var D = ["VATA", "PITTA", "KAPHA"];
    var counts = D.map(function (d) { return answers.filter(function (a) { return a === d; }).length; });
    var order = [0, 1, 2].sort(function (a, b) { return counts[b] - counts[a]; });
    var first = order[0], second = order[1], third = order[2];
    var primary = D[first], secondary = null, type;
    if (counts[first] >= rule.single_dosha_minimum) type = "SINGLE";
    else if (counts[first] - counts[third] <= rule.tridosha_maximum_spread) { type = "TRIDOSHA"; primary = null; }
    else if (counts[second] === counts[third]) type = "SECOND_OPEN";
    else { type = "DUAL"; secondary = D[second]; }
    return { vata: counts[0], pitta: counts[1], kapha: counts[2], result_type: type,
      primary_dosha: primary, secondary_dosha: secondary, algorithm_version: "prakriti-score-v1" };
  }
  function activeVersion() {
    return state.templates.versions.filter(function (v) { return v.id === state.templates.active; })[0] || null;
  }
  function versionById(id) {
    var v = state.templates.versions.filter(function (x) { return x.id === id; })[0];
    if (!v) fail(404, "template_not_found", "Assessment template not found.");
    return v;
  }
  function summary(v) {
    return { id: v.id, version: v.version, status: v.status, base_version_id: v.base_version_id,
      revision: v.revision, published_at: v.published_at };
  }
  function attemptsOf(user) {
    return state.attempts[user.id] || (state.attempts[user.id] = []);
  }
  function attemptSummary(a) {
    var v = versionById(a.template_version_id);
    var rel = v.language_releases.filter(function (r) { return r.id === a.language_release_id; })[0];
    return { id: a.id, template_version_id: a.template_version_id, language_release_id: a.language_release_id,
      version: v.version, locale: rel.locale, language_revision: rel.revision,
      started_at: a.started_at, submitted_at: a.submitted_at, result: a.result };
  }
  function registeredPatient() {
    var u = requireUser("PATIENT");
    if (!u.is_registered) fail(403, "registration_required", "Complete your registration first.");
    return u;
  }
  function checkDocument(doc) {
    if (!doc || typeof doc !== "object" || !Array.isArray(doc.questions) || !doc.questions.length)
      fail(422, "invalid_template", "The template needs at least one question.");
    if (!doc.scoring) fail(422, "invalid_template", "The template needs a scoring rule.");
    var ids = {};
    doc.questions.forEach(function (q) {
      if (ids[q.id]) fail(422, "invalid_template", "Question IDs must be unique.");
      ids[q.id] = true;
      if (!q.pictures || q.pictures.length !== 3) fail(422, "invalid_template", q.id + ": three pictures are required.");
    });
    if (!doc.consent) doc.consent = clone(DEFAULT_CONSENT);
    return doc;
  }

  /* ---------- doctors for the admin ---------- */
  function allDoctors() {
    var list = state.doctors.slice();
    Object.keys(state.users).forEach(function (id) {
      var u = state.users[id];
      if (u.role === "DOCTOR" && u.is_registered) {
        var rec = state.doctors.filter(function (d) { return d.user.id === id; })[0];
        if (!rec) {
          var docs = Object.keys(state.documents).map(function (k) { return state.documents[k]; })
            .filter(function (d) { return d.doctor_id === id; });
          list.push({ user: u, profile: state.profiles[id], documents: docs, events: (state.profiles[id].events || []) , live: true });
        }
      }
    });
    return list;
  }
  function findDoctor(id) {
    var d = allDoctors().filter(function (x) { return x.user.id === id; })[0];
    if (!d) fail(404, "not_found", "Submitted doctor registration not found.");
    return d;
  }
  function doctorProfileView(d) {
    var view = Object.assign({}, publicUser(d.user), d.profile);
    return view;
  }
  function docsOf(d) {
    if (!d.live) return d.documents;
    return Object.keys(state.documents).map(function (k) { return state.documents[k]; })
      .filter(function (x) { return x.doctor_id === d.user.id; });
  }

  /* ---------- the router ---------- */
  async function route(method, path, query, request) {
    var m, user, body;
    var readBody = async function () {
      var text = await request.text(); return text ? JSON.parse(text) : {};
    };

    if (method === "GET" && path === "/auth/config")
      return { google_enabled: true, email_enabled: false, phone_enabled: true, phone_channel: "whatsapp",
        phone_channel_label: "WhatsApp", admin_enabled: true,
        modules: ["phone-verification", "email-verification", "google-sign-in", "registration", "profiles", "doctor-verification"] };

    if (method === "GET" && path === "/me") return publicUser(requireUser());

    if (method === "POST" && (m = path.match(/^\/auth\/(phone|email)\/start$/))) {
      body = await readBody();
      var recipient = m[1] === "phone" ? normalizePhone(body.phone_number || "") : String(body.email || "").trim().toLowerCase();
      if (m[1] === "email" && !validEmail(recipient)) fail(422, "invalid_contact", "Enter a valid email address.");
      var cid = uuid();
      state.challenges[cid] = { kind: m[1], recipient: recipient, intent: body.intent === "DOCTOR" ? "DOCTOR" : "CLIENT" };
      save();
      return { challenge_id: cid, expires_in: 600, resend_after: 20, message: "Code sent." };
    }
    if (method === "POST" && (m = path.match(/^\/auth\/(phone|email)\/verify$/))) {
      body = await readBody();
      var ch = state.challenges[body.challenge_id];
      if (!ch) fail(400, "invalid_code", "That code is not valid. Request a new code.");
      if (!/^[0-9]{6}$/.test(String(body.code || ""))) fail(400, "invalid_code", "Enter the six-digit code.");
      var u = signInUser(ch.kind, ch.recipient, ch.intent);
      delete state.challenges[body.challenge_id]; save();
      var extra = ch.kind === "phone" ? { phone_number: ch.recipient } : { email: ch.recipient };
      return authResult(u, ch.intent, extra);
    }
    // Change the signed-in phone number: start sends a code to the NEW number, verify swaps it in.
    if (method === "POST" && path === "/me/phone/start") {
      user = requireUser(); body = await readBody();
      var newPhone = normalizePhone(body.phone_number || "");
      if (newPhone === user.phone_number) fail(422, "same_phone", "This is already your number.");
      var taken = Object.keys(state.users).some(function (k) {
        return k !== user.id && state.users[k].phone_number === newPhone; });
      if (taken) fail(409, "phone_taken", "This number is used by another account.");
      var pcid = uuid();
      state.challenges[pcid] = { kind: "change-phone", recipient: newPhone, userId: user.id };
      save();
      return { challenge_id: pcid, expires_in: 600, resend_after: 20, message: "Code sent." };
    }
    if (method === "POST" && path === "/me/phone/verify") {
      user = requireUser(); body = await readBody();
      var pch = state.challenges[body.challenge_id];
      if (!pch || pch.kind !== "change-phone" || pch.userId !== user.id) fail(400, "invalid_code", "That code is not valid. Request a new code.");
      if (!/^[0-9]{6}$/.test(String(body.code || ""))) fail(400, "invalid_code", "Enter the six-digit code.");
      user.phone_number = pch.recipient; user.phone_verified = true;
      user._key = "phone:" + pch.recipient; user.last_modified_date = now();
      if (state.profiles[user.id]) state.profiles[user.id].phone_number = pch.recipient;
      delete state.challenges[body.challenge_id]; save();
      return publicUser(user);
    }
    if (method === "POST" && path === "/auth/google/handoff") {
      var pending = state.googlePending || "CLIENT";
      var gu = signInUser("email", "demo.google.user@example.com", pending);
      gu.first_name = gu.first_name || "Demo"; gu.last_name = gu.last_name || "User"; save();
      return authResult(gu, pending, { email: gu.email });
    }
    if (method === "POST" && path === "/auth/logout") { state.sessionUserId = null; save(); return null; }

    if (method === "GET" && path === "/terms/current") return clone(TERMS);
    if (method === "GET" && (m = path.match(/^\/me\/consents\/terms\/(.+)$/))) { requireUser(); return clone(TERMS); }

    if (method === "GET" && path === "/me/profile") { user = requireUser(); return profileView(user); }
    if (method === "PUT" && path === "/me/profile") { user = requireUser(); return putProfile(user, await readBody()); }

    if (method === "GET" && path === "/me/documents") {
      user = requireUser("DOCTOR");
      // Sample doctors keep their certificate with the sample; list it too, so their profile can be saved.
      var own = state.doctors.filter(function (d) { return d.user.id === user.id; })[0];
      return (own ? own.documents : []).concat(Object.keys(state.documents).map(function (k) { return state.documents[k]; })
        .filter(function (d) { return d.doctor_id === user.id; }));
    }
    if (method === "POST" && path === "/me/documents") {
      user = requireUser("DOCTOR");
      var blob = await request.blob();
      var did = uuid();
      var rec = { id: did, doctor_id: user.id, doc_type: query.doc_type || "OTHER",
        mime_type: blob.type || "application/octet-stream", uploaded_at: now(),
        review_status: "PENDING", review_note: "", last_modified_date: now() };
      state.documents[did] = rec;
      memoryFiles[did] = URL.createObjectURL(blob);
      if (blob.size < 700000) { var du = await readFileAsDataUrl(blob); if (du) state.files[did] = du; }
      save(); return rec;
    }
    if (method === "GET" && (m = path.match(/^\/documents\/([^/]+)\/url$/))) {
      requireUser();
      if (!memoryFiles[m[1]] && !state.files[m[1]]) {
        memoryFiles[m[1]] = URL.createObjectURL(new Blob(
          ["<!doctype html><meta charset=utf-8><title>Sample document</title><body style='font-family:sans-serif;padding:2rem'><h2>Sample certificate</h2><p>This is a sample document for the Vaidyavani demo.</p></body>"],
          { type: "text/html" }));
      }
      return { url: memoryFiles[m[1]] || state.files[m[1]] };
    }
    if (method === "POST" && path === "/me/photo") {
      user = requireUser();
      var pb = await request.blob();
      var pid = uuid();
      memoryFiles[pid] = URL.createObjectURL(pb);
      if (pb.size < 700000) { var pu = await readFileAsDataUrl(pb); if (pu) state.photos[pid] = pu; }
      save(); return { id: pid };
    }
    if (method === "GET" && (m = path.match(/^\/photos\/([^/]+)\/url$/))) {
      requireUser();
      var src = memoryFiles[m[1]] || state.photos[m[1]];
      if (!src) fail(404, "not_found", "Photo not found.");
      return { url: src };
    }

    /* admin: doctor review */
    /* Verified doctors, so a doctor can add colleagues to a camp. Only VERIFIED doctors are listed. */
    if (method === "GET" && path === "/doctors/verified") {
      requireUser("DOCTOR");
      return allDoctors().filter(function (d) { return d.profile && d.profile.verification_status === "VERIFIED"; })
        .map(function (d) { return {
          id: d.user.id, first_name: d.user.first_name, last_name: d.user.last_name,
          phone_number: d.user.phone_number, languages: d.profile.languages || [],
          specializations: d.profile.specializations || [], registration_year: d.profile.registration_year || null,
          city: ((d.profile.addresses || [])[0] || {}).city || "" }; });
    }
    if (method === "GET" && path === "/admin/doctors") {
      requireUser("ADMIN");
      return allDoctors().filter(function (d) { return !query.status || d.profile.verification_status === query.status; })
        .map(function (d) { return { id: d.user.id, first_name: d.user.first_name, last_name: d.user.last_name,
          email: d.user.email, verification_status: d.profile.verification_status }; });
    }
    if (method === "GET" && (m = path.match(/^\/admin\/doctors\/([^/]+)$/))) {
      requireUser("ADMIN");
      var dd = findDoctor(m[1]);
      return { profile: doctorProfileView(dd), documents: docsOf(dd), events: dd.events || [] };
    }
    if (method === "PUT" && (m = path.match(/^\/admin\/doctors\/([^/]+)\/verification$/))) {
      var admin = requireUser("ADMIN");
      body = await readBody();
      if ((body.status === "REJECTED" || body.status === "SUSPENDED") && !body.review_note) fail(422, "review_note_required", "Enter a review note.");
      var dv = findDoctor(m[1]);
      var from = dv.profile.verification_status;
      dv.profile.verification_status = body.status;
      dv.profile.verification_note = body.review_note || "";
      dv.profile.verified_date = body.status === "VERIFIED" ? now() : dv.profile.verified_date;
      dv.profile.verified_by = admin.id;
      dv.events = dv.events || [];
      dv.events.push({ id: uuid(), from_status: from, to_status: body.status, review_note: body.review_note || "", actor_id: admin.id, created_date: now() });
      save(); return doctorProfileView(dv);
    }
    if (method === "PUT" && (m = path.match(/^\/admin\/doctors\/([^/]+)\/documents\/([^/]+)$/))) {
      requireUser("ADMIN");
      body = await readBody();
      if ((body.review_status === "REJECTED") && !body.review_note) fail(422, "review_note_required", "Enter a review note.");
      var dc = findDoctor(m[1]);
      var doc = docsOf(dc).filter(function (x) { return x.id === m[2]; })[0];
      if (!doc) fail(404, "not_found", "Document not found.");
      doc.review_status = body.review_status; doc.review_note = body.review_note || "";
      doc.last_modified_date = now(); save(); return doc;
    }

    /* admin: prakriti templates */
    if (method === "GET" && path === "/admin/prakriti/templates") {
      requireUser("ADMIN");
      return { active_version_id: state.templates.active,
        versions: state.templates.versions.slice().sort(function (a, b) { return b.version - a.version; }).map(summary) };
    }
    if (method === "GET" && path === "/admin/prakriti/reference") { requireUser("ADMIN"); return normalizedDocument(); }
    if (method === "POST" && path === "/admin/prakriti/validate") { requireUser("ADMIN"); return checkDocument(await readBody()); }
    if (method === "GET" && (m = path.match(/^\/admin\/prakriti\/templates\/([^/]+)$/))) { requireUser("ADMIN"); return versionById(m[1]); }
    if (method === "PUT" && path === "/admin/prakriti/draft") {
      requireUser("ADMIN");
      body = await readBody();
      var docu = checkDocument(body.document);
      if (state.templates.active !== body.base_version_id) fail(409, "active_version_changed", "The active version changed. Reload before editing.");
      var draft = state.templates.versions.filter(function (v) { return v.status === "DRAFT"; })[0];
      if (draft) {
        if (draft.id !== body.draft_id || draft.revision !== body.expected_revision)
          fail(409, "draft_changed", "Another administrator changed the draft. Reload before editing.");
        draft.document = docu; draft.revision += 1;
      } else {
        if (body.draft_id) fail(409, "draft_changed", "This draft is no longer editable. Reload the current active version.");
        var num = Math.max.apply(null, state.templates.versions.map(function (v) { return v.version; })) + 1;
        draft = makeVersion(num, "DRAFT", state.templates.active, docu, 1);
        state.templates.versions.push(draft);
      }
      save(); return draft;
    }
    if (method === "POST" && (m = path.match(/^\/admin\/prakriti\/templates\/([^/]+)\/publish$/))) {
      requireUser("ADMIN");
      body = await readBody();
      if (!body.clinical_reviewed) fail(422, "invalid_request", "Confirm the clinical review.");
      var rl = body.reviewed_locales || [];
      if (LOCALES.some(function (l) { return rl.indexOf(l) < 0; }) || rl.length !== 3)
        fail(422, "language_review_required", "Confirm review of English, Telugu and Hindi, including consent wording.");
      var pv = versionById(m[1]);
      if (pv.status !== "DRAFT" || pv.revision !== body.expected_revision)
        fail(409, "draft_changed", "The draft changed or was already published. Reload it.");
      if (pv.base_version_id !== state.templates.active)
        fail(409, "active_version_changed", "Only a draft of the current active version can be published.");
      pv.status = "PUBLISHED"; pv.published_at = now();
      pv.language_releases.forEach(function (r) { r.reviewed_at = now(); });
      state.templates.active = pv.id; save(); return pv;
    }

    /* doctor: the body questions, to ask a patient who skipped them */
    if (method === "GET" && path === "/doctor/prakriti/template") {
      requireUser("DOCTOR");
      return activeVersion();
    }

    /* patient: prakriti */
    if (method === "GET" && path === "/me/prakriti") {
      user = registeredPatient();
      var av = activeVersion();
      return { current: av, attempts: attemptsOf(user).slice().reverse().map(attemptSummary) };
    }
    if (method === "POST" && path === "/me/prakriti/attempts") {
      user = registeredPatient();
      body = await readBody();
      if (body.consent_accepted !== true) fail(422, "invalid_request", "Agree to save your answers to continue.");
      var existing = attemptsOf(user).filter(function (a) { return a.id === body.attempt_id; })[0];
      if (!existing) {
        var tv = versionById(body.template_version_id);
        if (tv.id !== state.templates.active) fail(409, "template_changed", "A newer assessment is available. Reload and try again.");
        existing = { id: body.attempt_id, template_version_id: tv.id, language_release_id: body.language_release_id,
          started_at: now(), submitted_at: null, result: null, answers: null, consent_accepted_at: now() };
        attemptsOf(user).push(existing); save();
      }
      return json(201, { id: existing.id });
    }
    if (method === "GET" && (m = path.match(/^\/me\/prakriti\/attempts\/([^/]+)$/))) {
      user = registeredPatient();
      var at = attemptsOf(user).filter(function (a) { return a.id === m[1]; })[0];
      if (!at) fail(404, "attempt_not_found", "Assessment attempt not found.");
      var tmpl = versionById(at.template_version_id);
      var sum = attemptSummary(at);
      return Object.assign({}, sum, { answers: at.answers, template: tmpl,
        consent_text: tmpl.document.consent[sum.locale], consent_accepted_at: at.consent_accepted_at });
    }
    if (method === "PUT" && (m = path.match(/^\/me\/prakriti\/attempts\/([^/]+)\/submit$/))) {
      user = registeredPatient();
      var at2 = attemptsOf(user).filter(function (a) { return a.id === m[1]; })[0];
      if (!at2) fail(404, "attempt_not_found", "Assessment attempt not found.");
      if (at2.submitted_at) fail(409, "attempt_submitted", "This assessment was already submitted.");
      body = await readBody();
      var t2 = versionById(at2.template_version_id);
      var qs = t2.document.questions;
      var picked = qs.map(function (q) { return (body.answers || {})[q.id]; });
      if (picked.some(function (a) { return !a; })) fail(422, "answers_incomplete", "Answer every question before submitting.");
      at2.answers = body.answers; at2.submitted_at = now();
      at2.result = score(picked, t2.document.scoring); save();
      return { id: at2.id };
    }

    fail(404, "not_found", "The requested page was not found.");
  }

  /* ---------- plug into fetch ---------- */
  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : input.url;
    var idx = url.indexOf("/api/v1");
    if (idx < 0) return realFetch(input, init);
    var rest = url.slice(idx + 7);
    var q = rest.indexOf("?");
    var path = q >= 0 ? rest.slice(0, q) : rest;
    var query = {};
    if (q >= 0) new URLSearchParams(rest.slice(q + 1)).forEach(function (v, k) { query[k] = v; });
    var request = new Request("http://demo.local/" + path.replace(/^\//, ""),
      Object.assign({}, init || {}, { signal: undefined, credentials: undefined, cache: undefined }));
    var method = ((init && init.method) || "GET").toUpperCase();
    return new Promise(function (resolve) { setTimeout(resolve, 120); }).then(function () {
      return route(method, path, query, request);
    }).then(function (result) {
      if (result instanceof Response) return result;
      if (result === null) return new Response(null, { status: 204 });
      return json(200, result);
    }).catch(function (err) {
      if (err instanceof ApiFail) return json(err.status, { code: err.code, message: err.message });
      console.error("demo server error", err);
      return json(500, { code: "demo_error", message: "The demo hit a problem. Reload the page and try again." });
    });
  };

  /* Google button: pretend to go to Google and come back signed in */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href*='/api/v1/auth/google/start']");
    if (!a) return;
    e.preventDefault();
    var m = /intent=([A-Z]+)/.exec(a.getAttribute("href"));
    state.googlePending = m && m[1] === "DOCTOR" ? "DOCTOR" : "CLIENT"; save();
    location.hash = "#/auth/complete";
  }, true);

  window.vvDemoReset = function () { try { localStorage.removeItem(KEY); localStorage.removeItem("vv-doctor-groups-v1"); } catch (e) {} location.href = location.pathname; };
})();
