# Vaidyavani demo: medical camp flow

This folder is a demo of the Vaidyavani website (based on code version 780dcc5) with the camp flow added:
log in, short registration, problem, body questions, choose doctor, token, meet doctor, prescription, medicine counter.
It has no real server. A pretend server inside the browser (fake-api.js) answers every request,
and everything a tester types is kept only in their own browser.

Link: https://shravanmateti.github.io/nidana-care-demo/app/

Test sign-ins (any six digits work as the code):
- Patient: Gmail button, or choose a country code (India +91 by default) and enter any phone number on the home page
- Doctors: tap "Doctor or camp helper? Log in here", choose "I am a doctor"
  - Dr. Anjali Rao (Table 1): 9000000001
  - Dr. Suresh Kumar (Table 2): 9000000002
- Camp helper desk (and admin pages): 9999900000
- Start fresh: add ?reset=1 after app/ in the link

How two phones connect without a server:
- The patient's token screen shows a square code. The doctor scans it with the phone camera.
- After saving, the doctor's screen shows a square code (and a WhatsApp link) that opens the prescription on the patient's phone.
- "Your turn" alerts only work when patient and doctor use the same phone.

Telugu and Hindi wording needs checking by a native speaker.
