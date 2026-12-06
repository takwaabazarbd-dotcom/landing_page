TAKWAA BAZAR — WEBSITE SETUP
============================

ফাইলসমূহ
- index.html       মূল ওয়েবসাইট
- style.css        ডিজাইন ও responsive layout
- script.js        অর্ডার, দাম, ডেলিভারি হিসাব ও WhatsApp
- assets/          Takwaa Bazar লোগো, edited product photography, combo collage ও optimized WebP images
- google-apps-script/Code.gs   Google Sheets order receiver

লোকালি চালানো
1. ZIP extract করুন।
2. index.html ব্রাউজারে খুলুন। (ভালো ফলাফলের জন্য VS Code Live Server ব্যবহার করুন।)

GOOGLE SHEETS-এ অর্ডার নেওয়ার সেটআপ
1. Google Drive থেকে একটি নতুন Google Sheet তৈরি করুন।
2. Sheet খুলে Extensions > Apps Script নির্বাচন করুন।
3. Google Sheet-এর URL থেকে /d/ এবং /edit-এর মাঝের অংশটি কপি করুন — এটিই Spreadsheet ID।
4. Apps Script-এর Code.gs-এর পুরোনো কোড মুছে এই ZIP-এর google-apps-script/Code.gs-এর কোড paste করুন।
5. Code.gs-এর SPREADSHEET_ID-তে কপি করা ID বসান:
   const SPREADSHEET_ID = 'YOUR_SHEET_ID';
6. Save করুন।
7. Deploy > New deployment > Select type (gear) > Web app নির্বাচন করুন।
8. Execute as: Me এবং Who has access: Anyone নির্বাচন করুন।
9. Deploy চাপুন এবং permission চাইলে authorize করুন।
10. পাওয়া /exec Web app URL browser-এ খুলুন। JSON-এ "ok":true দেখতে হবে।
11. এই URL-টি script.js-এর GOOGLE_SCRIPT_URL-এ বসান, Save করুন এবং website আবার upload করুন।
12. Test order দিয়ে Orders tab-এ নতুন row এসেছে কি না দেখুন।

Code.gs পরিবর্তনের পর অবশ্যই নতুন version deploy করুন:
Deploy > Manage deployments > Edit (pencil) > Version: New version > Deploy.
শুধু Save করলে live deployment-এর পুরোনো version পরিবর্তন হয় না.

অর্ডার প্রবাহ
- Customer form পূরণ করে submit করলে Google Apps Script endpoint-এ order data পাঠায় (URL configure করা থাকলে)।
- এরপর WhatsApp chat-এ একই order details prefilled অবস্থায় খোলে। Customer-কে WhatsApp-এ Send চাপতে হবে।
- Google Sheets browser থেকে সরাসরি access করে না; Apps Script নিরাপদ মধ্যবর্তী receiver হিসেবে কাজ করে।

দাম ও ডেলিভারি নিয়ম
- চকলেট/বীজ গুড়: ৳৫০০ / ৫০০ গ্রাম
- ফয়েল পাটালি: ৳৪৫০ / ৫০০ গ্রাম
- দানাদার: ৳৪২০ / ৫০০ গ্রাম
- ঝোলা: ৳৪০০ / ৫০০ গ্রাম
- গোল পাটালি: ৳৪০০ / ৫০০ গ্রাম
- কম্বো: ৫ ধরনের গুড়, প্রতিটি ৫০০ গ্রাম, মোট ২.৫ কেজি — ৳৯৫০
- Minimum individual order: ৫০০ গ্রাম
- খুলনা সিটি: ৳৫০ delivery; ৳৯৫০ combo-তে free
- খুলনার বাইরে: ৳১২০ delivery

গুরুত্বপূর্ণ নোট
- রেফারেন্স ওয়েবসাইটের visual direction অনুসরণ করে নতুন layout তৈরি করা হয়েছে; reference site-এর source/code কপি করা হয়নি।
- Product photography নতুন করে AI-assisted studio-style visual হিসেবে তৈরি ও crop/optimize করা হয়েছে; raw uploaded product photos সরাসরি product cards-এ ব্যবহার করা হয়নি।
- Scroll reveal, hero floating motion, hover micro-interactions, scroll progress indicator এবং reduced-motion accessibility যোগ করা হয়েছে।
- ফোন ও WhatsApp: +880 1923-871728
- Google Apps Script URL বসানো না হলে অর্ডার Google Sheet-এ যাবে না; WhatsApp order option কাজ করবে।
- Apps Script Web App URL public endpoint হওয়ায় spam protection, rate limiting বা CAPTCHA চাইলে পরে যোগ করতে হবে।


সর্বশেষ আপডেট (৬ ডিসেম্বর ২০২৬)
-------------------------------
- নতুন আপলোড করা পাঁচটি product photo নির্দিষ্ট পণ্যের সঙ্গে যুক্ত করা হয়েছে:
  1. chocolate-gur.webp = চকলেট গুড় / বীজ গুড়
  2. foil-patali.webp = ফয়েল পাটালি গুড়
  3. danadar-gur.webp = দানাদার গুড়
  4. jhola-gur.webp = ঝোলা গুড়
  5. round-patali.webp = গোল পাটালি
- প্রতিটি ছবিতে warm food-photography colour grading, contrast, detail sharpening,
  crop ও WebP optimization করা হয়েছে; original photo-র পণ্যের চেহারা অক্ষুণ্ণ রাখা হয়েছে।
- combo-premium.webp পাঁচটি নির্দিষ্ট product photo দিয়ে নতুন collage হিসেবে তৈরি।
- Combo section-এ rust-red premium background, বড় product collage, পাঁচটি product/weight
  detail chip, ৳৯৫০ offer price এবং খুলনা সিটির free-delivery highlight যোগ করা হয়েছে।
- আগের order calculator, minimum 500g, combo logic, delivery rules, WhatsApp এবং
  Google Apps Script integration flow অক্ষুণ্ণ রাখা হয়েছে।


সমস্যা সমাধান — অর্ডার Sheet-এ না এলে
- /exec URL browser-এ খুলে "ok":true আছে কি না দেখুন।
- SPREADSHEET_ID error এলে সঠিক Sheet ID বসান, Save এবং New version deploy করুন।
- Permission error এলে Execute as: Me দিয়ে deploy করে authorization দিন।
- script.js-এ অবশ্যই সর্বশেষ /exec URL থাকতে হবে।
- no-cors browser response পড়তে দেয় না; তাই website-এ request sent দেখালেই Sheet save নিশ্চিত নয়। Orders tab-এ row যাচাই করুন।


গুরুত্বপূর্ণ আপডেট — Google Sheets ও অর্ডার সাবমিশন
1. google-apps-script/Code.gs ফাইলে তোমার Sheet ID আগে থেকেই বসানো আছে।
2. Apps Script editor-এ সম্পূর্ণ Code.gs paste করে Save করো।
3. Deploy > Manage deployments > Edit > Version: New version > Deploy করো।
4. Web app access অবশ্যই Anyone হতে হবে এবং Execute as: Me রাখতে হবে।
5. script.js-এ deployed /exec URL সঠিক আছে কি না যাচাই করো। নতুন deployment URL আলাদা হলে সেটি বসাও।
6. অর্ডার submit করলে WhatsApp আর খুলবে না; ওয়েবসাইটে confirmation দেখাবে।

নোট: Apps Script-এর ContentService browser-এর cross-origin response opaque করে। তাই বর্তমান no-cors browser request-এ client-side থেকে Google-এর JSON success/error পড়া যায় না। তাই confirmation-টি request পাঠানো হয়েছে বোঝায়; প্রথম test order-এর পর Google Sheet-এর Orders tab-এ row এসেছে কি না অবশ্যই যাচাই করো।
