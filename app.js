/* =========================================================
   Roll Stock — Mustafa Impex
   PVC / Frosty roll stock • production entries • stock in
   gate-pass photo OCR • month/year closing PDFs • 4+1 roles
   ========================================================= */
"use strict";

const C = window.APP_CONFIG;
const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "rollstock-auth" },
});
const TESS_URL = "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js";

/* ---------------- storage helpers ---------------- */
const lsGet = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

/* ---------------- state ---------------- */
const S = {
  lang: lsGet("lang") || "en",
  profile: null,
  view: null,
  m: { materials: [], specs: [], items: [], parties: [] },
  g: {},            // guided entry selections
  mn: {},           // manual entry values
  entryTab: "guided",
  recMonth: null,
  recTab: "prod",
  installEvt: null,
};

/* ---------------- translations ---------------- */
const T = {
  en: {
    appName: "Roll Stock", signIn: "Sign in", email: "Email", password: "Password",
    firstSetup: "First-time setup", firstSetupHelp: "No owner account exists yet. Create the main owner account (this shows only once).",
    createOwner: "Create owner account", fullName: "Name", logout: "Log out", logoutQ: "Log out from this phone?",
    noAccess: "This account is disabled or has no access.", badLogin: "Wrong email or password.",
    home: "Home", entry: "Entry", stockin: "Stock In", entries: "Records", reports: "Reports", setup: "Setup", users: "Users", gate: "Gate",
    role_owner: "Owner", role_accountant: "Accountant", role_supervisor: "Supervisor", role_gate: "Gate Access",
    roleDesc_owner: "Everything: entries, stock, closing, edit, delete, setup, users",
    roleDesc_accountant: "Entries, stock in, see stock, month closing — no edit/delete",
    roleDesc_supervisor: "Production entries only — cannot see stock",
    roleDesc_gate: "Only uploads gate pass photos",
    lowStock: "Low stock", rollsWord: "rolls", pcs: "pcs",
    rollsRemaining: "Rolls remaining", thisMonth: "This month", pieces: "Pieces", total: "Total",
    reviewPending: "gate pass entries need checking", open: "Open",
    todayEntries: "Entries added today", recentEntries: "Recent entries (last 20)", deleted: "Deleted ✔", noEntries: "No entries yet.",
    enableAlerts: "🔔 Turn on low-stock alerts on this phone", alertsOn: "Low-stock alerts are on for this phone.",
    alertsBlocked: "Notifications are blocked. Allow them in Chrome site settings.", alertsNotSupported: "This browser can't show alerts.",
    install: "📲 Install", installHint: "Tip: open Chrome menu ⋮ → “Add to Home screen” to install this app.",
    guided: "Select", tapSize: "Tap the size that was cut", howManyRolls: "How many rolls used?", more: "More (date, party, note)", manual: "Manual", material: "Material", roll: "Roll", type: "Work type",
    thappa: "Thappa", sealer: "Sealer", patti: "Patti", palla: "Palla", size: "Size", rollsUsed: "Rolls used", party: "Party", optional: "(optional)",
    note: "Note", date: "Date", piecesMade: "Pieces made", perRoll: "{n} pieces per roll", save: "Save entry", saved: "Saved ✔",
    noSizes: "No sizes for this choice — an owner can add them in Setup.", noRolls: "No rolls for this material.",
    choose: "— choose —", sizeText: "Size", piecesManual: "Pieces made", needRolls: "Enter rolls used.",
    addStock: "Add rolls to stock", rolls: "Rolls", length: "Length (m)",
    reviewQueue: "Gate pass photos to check", confirm: "Confirm ✔", unchecked: "Auto — not checked",
    needsReview: "Needs review", checked: "Checked", uploadPhoto: "Upload gate pass photo",
    uploadHelp: "Take a photo of the supplier gate pass/bill. Rolls are read and added automatically.",
    recentStockIn: "Recent stock in", fillAndConfirm: "Check & confirm", ocrText: "Text read from photo",
    takePhoto: "Take gate pass photo", gateHelp: "Take a clear photo of the full gate pass, in good light.",
    preparing: "Preparing photo…", uploading: "Uploading…", reading: "Reading gate pass…", savingG: "Saving…",
    uploaded: "Uploaded 100%", another: "Take another photo", uploadFailed: "Upload failed — check internet and try again.",
    readResult: "{n} line(s) read and added to stock.", readNone: "Could not read automatically — saved for checking.",
    production: "Production", month: "Month", edit: "Edit", delete: "Delete", confirmDelete: "Delete this entry?",
    closeMonth: "Month closing", yearReport: "Year-end closing", preview: "Preview", closeSave: "Close & save PDF",
    savedReports: "Saved reports (PDF)", year: "Year", opening: "Opening", received: "Received", used: "Used", closing: "Closing",
    cf: "Closing rolls carry forward as next month's opening. Pieces start from zero each month.",
    alreadyClosed: "This period is already closed. An owner can delete it to close again.",
    view: "View", liveStock: "Live stock", noReports: "No reports saved yet.", reportSaved: "Report saved ✔",
    materials: "Materials", rollSpecs: "Rolls (gauge/width)", cutSizes: "Cut sizes & pieces per roll", parties: "Parties",
    add: "Add", lowLimit: "Alert at", active: "Active", urduName: "Urdu name", specHint: "e.g. 12/60", ppr: "Pieces per roll",
    show: "Show", hide: "Hide", hiddenTag: "hidden", name: "Name",
    addUser: "Add user", role: "Role", disable: "Disable", enable: "Enable", resetPw: "Reset password", newPw: "New password (min 6)",
    lastLogin: "Last login", disabledTag: "Disabled", created: "User created ✔", never: "never",
    cancel: "Cancel", close: "Close", error: "Something went wrong.", required: "Please fill all required fields.",
    parties: "Party", partySearch: "Search party name (or SAFWA, A.A …)", allTime: "All time", partyHint: "Matches the party on the entry, and also the size name or note (e.g. SAFWA).", narration: "Date-wise narration", dayTotal: "Day total", monthWise: "Month-wise totals", searchDates: "Search entries by date", fromDate: "From", toDate: "To", todayBtn: "Today", yesterdayBtn: "Yesterday", thisMonthBtn: "This month", lastMonthBtn: "Last month", editName: "Edit name / narration", totals: "Totals", consumption: "Consumption (rolls used per size)", piecesTotal: "Pieces made", rollsStock: "Rolls", downloadPdf: "📄 Download PDF", palla_t: "Palla", register: "Register", openingStock: "Stock in hand", colIn: "In", colCut: "Daily cutting", colDaily: "Daily pcs", colTotal: "Total pcs", colRem: "Remaining rolls", bookFrosty: "Frosty", bookPvc: "PVC", bookPatti: "Patti", monthEnd: "Month end", tapEdit: "Tap an entry to edit or delete it.", bags: "Bags", bagsInHand: "Finished bags in hand", bagsMade: "Made", bagsOut: "Bags out", bagOpening: "Opening stock",
    addOpening: "Add opening stock", addOut: "Bags out (sale / dispatch)", qty: "Quantity (bags)", grandTotal: "Grand total",
    extraPcs: "Extra pieces waiting", extraHelp: "Extra pieces pair up automatically when the other side is cut.",
    bagHelp: "1 bag = 1 Frosty piece + 1 PVC piece. Bags made = whichever is fewer.", needFrosty: "waiting for Frosty", needPvc: "waiting for PVC", inHand: "In hand",
    bagPart: "Bag part", recentMoves: "This month's bag entries", ready: "Total ready", frostyPcs: "Frosty pcs", pvcPcs: "PVC pcs",
    by: "by", photo: "Photo", status: "Status", items: "Items", entriesCount: "Entries",
  },
  ur: {
    appName: "رول اسٹاک", signIn: "لاگ ان", email: "ای میل", password: "پاس ورڈ",
    firstSetup: "پہلی بار سیٹ اپ", firstSetupHelp: "ابھی کوئی اونر اکاؤنٹ نہیں ہے۔ مین اونر اکاؤنٹ بنائیں (یہ صرف ایک بار آئے گا)۔",
    createOwner: "اونر اکاؤنٹ بنائیں", fullName: "نام", logout: "لاگ آؤٹ", logoutQ: "اس فون سے لاگ آؤٹ کریں؟",
    noAccess: "یہ اکاؤنٹ بند ہے یا اس کی رسائی نہیں ہے۔", badLogin: "ای میل یا پاس ورڈ غلط ہے۔",
    home: "ہوم", entry: "انٹری", stockin: "اسٹاک اِن", entries: "ریکارڈ", reports: "رپورٹس", setup: "سیٹ اپ", users: "یوزرز", gate: "گیٹ",
    role_owner: "اونر", role_accountant: "اکاؤنٹنٹ", role_supervisor: "سپروائزر", role_gate: "گیٹ ایکسیس",
    roleDesc_owner: "سب کچھ: انٹری، اسٹاک، کلوزنگ، ایڈٹ، ڈیلیٹ، سیٹ اپ، یوزرز",
    roleDesc_accountant: "انٹری، اسٹاک اِن، اسٹاک دیکھنا، ماہانہ کلوزنگ — ایڈٹ/ڈیلیٹ نہیں",
    roleDesc_supervisor: "صرف پروڈکشن انٹری — اسٹاک نہیں دیکھ سکتا",
    roleDesc_gate: "صرف گیٹ پاس کی فوٹو اپلوڈ",
    lowStock: "اسٹاک کم ہے", rollsWord: "رول", pcs: "پیس",
    rollsRemaining: "باقی رول", thisMonth: "اس مہینے", pieces: "پیس", total: "ٹوٹل",
    reviewPending: "گیٹ پاس انٹریز چیک ہونی ہیں", open: "کھولیں",
    todayEntries: "آج ڈالی گئی انٹریز", recentEntries: "حالیہ انٹریز (آخری 20)", deleted: "ڈیلیٹ ہو گئی ✔", noEntries: "ابھی کوئی انٹری نہیں۔",
    enableAlerts: "🔔 اس فون پر کم اسٹاک الرٹ آن کریں", alertsOn: "اس فون پر کم اسٹاک الرٹ آن ہیں۔",
    alertsBlocked: "نوٹیفکیشن بند ہیں۔ کروم سیٹنگ میں اجازت دیں۔", alertsNotSupported: "یہ براؤزر الرٹ نہیں دکھا سکتا۔",
    install: "📲 انسٹال", installHint: "کروم مینو ⋮ ← “Add to Home screen” سے ایپ انسٹال کریں۔",
    guided: "سلیکٹ", tapSize: "جو سائز کاٹا ہے اس پر ٹیپ کریں", howManyRolls: "کتنے رول لگے؟", more: "مزید (تاریخ، پارٹی، نوٹ)", manual: "مینول", material: "میٹیریل", roll: "رول", type: "کام کی قسم",
    thappa: "ٹھپہ", sealer: "سیلر", patti: "پٹی", palla: "پلہ", size: "سائز", rollsUsed: "کتنے رول لگے", party: "پارٹی", optional: "(اختیاری)",
    note: "نوٹ", date: "تاریخ", piecesMade: "کتنے پیس بنے", perRoll: "ایک رول سے {n} پیس", save: "انٹری محفوظ کریں", saved: "محفوظ ہو گئی ✔",
    noSizes: "اس کے لیے کوئی سائز نہیں — اونر سیٹ اپ میں ڈال سکتا ہے۔", noRolls: "اس میٹیریل کا کوئی رول نہیں۔",
    choose: "— منتخب کریں —", sizeText: "سائز", piecesManual: "کتنے پیس بنے", needRolls: "لگنے والے رول لکھیں۔",
    addStock: "اسٹاک میں رول شامل کریں", rolls: "رول", length: "لمبائی (میٹر)",
    reviewQueue: "چیک ہونے والی گیٹ پاس فوٹوز", confirm: "کنفرم ✔", unchecked: "خودکار — چیک نہیں ہوا",
    needsReview: "چیک کرنا ہے", checked: "چیک شدہ", uploadPhoto: "گیٹ پاس کی فوٹو اپلوڈ کریں",
    uploadHelp: "سپلائر کے گیٹ پاس/بل کی فوٹو لیں۔ رول خود پڑھ کر اسٹاک میں شامل ہو جائیں گے۔",
    recentStockIn: "حالیہ اسٹاک اِن", fillAndConfirm: "چیک اور کنفرم", ocrText: "فوٹو سے پڑھا گیا متن",
    takePhoto: "گیٹ پاس کی فوٹو لیں", gateHelp: "پورے گیٹ پاس کی صاف فوٹو اچھی روشنی میں لیں۔",
    preparing: "فوٹو تیار ہو رہی ہے…", uploading: "اپلوڈ ہو رہی ہے…", reading: "گیٹ پاس پڑھا جا رہا ہے…", savingG: "محفوظ ہو رہا ہے…",
    uploaded: "100% اپلوڈ ہو گئی", another: "ایک اور فوٹو لیں", uploadFailed: "اپلوڈ نہیں ہوئی — انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔",
    readResult: "{n} لائن پڑھ کر اسٹاک میں شامل کر دی گئیں۔", readNone: "خود نہیں پڑھا جا سکا — چیک کے لیے محفوظ کر دی گئی۔",
    production: "پروڈکشن", month: "مہینہ", edit: "ایڈٹ", delete: "ڈیلیٹ", confirmDelete: "یہ انٹری ڈیلیٹ کریں؟",
    closeMonth: "ماہانہ کلوزنگ", yearReport: "سالانہ کلوزنگ", preview: "دیکھیں", closeSave: "کلوز کریں اور PDF محفوظ کریں",
    savedReports: "محفوظ رپورٹس (PDF)", year: "سال", opening: "اوپننگ", received: "آئے", used: "لگے", closing: "کلوزنگ",
    cf: "کلوزنگ رول اگلے مہینے کی اوپننگ بن جاتے ہیں۔ پیس ہر مہینے صفر سے شروع ہوتے ہیں۔",
    alreadyClosed: "یہ مدت پہلے سے کلوز ہے۔ دوبارہ کلوز کرنے کے لیے اونر اسے ڈیلیٹ کر سکتا ہے۔",
    view: "دیکھیں", liveStock: "موجودہ اسٹاک", noReports: "ابھی کوئی رپورٹ محفوظ نہیں۔", reportSaved: "رپورٹ محفوظ ہو گئی ✔",
    materials: "میٹیریل", rollSpecs: "رول (گیج/چوڑائی)", cutSizes: "کٹنگ سائز اور فی رول پیس", parties: "پارٹیاں",
    add: "شامل کریں", lowLimit: "الرٹ کب", active: "فعال", urduName: "اردو نام", specHint: "مثلاً 12/60", ppr: "فی رول پیس",
    show: "دکھائیں", hide: "چھپائیں", hiddenTag: "چھپا ہوا", name: "نام",
    addUser: "یوزر شامل کریں", role: "رول/عہدہ", disable: "بند کریں", enable: "چالو کریں", resetPw: "پاس ورڈ بدلیں", newPw: "نیا پاس ورڈ (کم از کم 6)",
    lastLogin: "آخری لاگ ان", disabledTag: "بند", created: "یوزر بن گیا ✔", never: "کبھی نہیں",
    cancel: "منسوخ", close: "بند کریں", error: "کچھ غلط ہو گیا۔", required: "تمام ضروری خانے بھریں۔",
    parties: "پارٹی", partySearch: "پارٹی کا نام تلاش کریں (یا SAFWA، A.A …)", allTime: "شروع سے اب تک", partyHint: "انٹری کی پارٹی، سائز کے نام یا نوٹ میں تلاش کرتا ہے (مثلاً SAFWA)۔", narration: "تاریخ وار تفصیل", dayTotal: "دن کا ٹوٹل", monthWise: "مہینہ وار ٹوٹل", searchDates: "تاریخ سے انٹری تلاش کریں", fromDate: "سے", toDate: "تک", todayBtn: "آج", yesterdayBtn: "کل", thisMonthBtn: "اس مہینے", lastMonthBtn: "پچھلا مہینہ", editName: "نام / تفصیل ایڈٹ کریں", totals: "ٹوٹل", consumption: "کنزمپشن (ہر سائز کے لگے رول)", piecesTotal: "بنے ہوئے پیس", rollsStock: "رول", downloadPdf: "📄 PDF ڈاؤن لوڈ", palla_t: "پلہ", register: "رجسٹر", openingStock: "اسٹاک ان ہینڈ", colIn: "آمد", colCut: "روزانہ کٹنگ", colDaily: "روزانہ پیس", colTotal: "کل پیس", colRem: "باقی رول", bookFrosty: "فراسٹی", bookPvc: "پی وی سی", bookPatti: "پٹی", monthEnd: "مہینے کا اختتام", tapEdit: "ایڈٹ یا ڈیلیٹ کرنے کے لیے انٹری پر ٹیپ کریں۔", bags: "بیگ", bagsInHand: "تیار بیگ اسٹاک میں", bagsMade: "بنے", bagsOut: "بیگ آؤٹ", bagOpening: "اوپننگ اسٹاک",
    addOpening: "اوپننگ اسٹاک ڈالیں", addOut: "بیگ آؤٹ (سیل / ڈسپیچ)", qty: "تعداد (بیگ)", grandTotal: "گرینڈ ٹوٹل",
    extraPcs: "اضافی پیس انتظار میں", extraHelp: "دوسری طرف کٹنگ ہوتے ہی اضافی پیس خود بیگ بن جائیں گے۔",
    bagHelp: "1 بیگ = 1 فراسٹی پیس + 1 پی وی سی پیس۔ جو کم ہو اتنے بیگ۔", needFrosty: "فراسٹی کا انتظار", needPvc: "پی وی سی کا انتظار", inHand: "موجود",
    bagPart: "بیگ کا حصہ", recentMoves: "اس مہینے کی بیگ انٹریز", ready: "کل تیار", frostyPcs: "فراسٹی پیس", pvcPcs: "پی وی سی پیس",
    by: "از", photo: "فوٹو", status: "اسٹیٹس", items: "آئٹمز", entriesCount: "انٹریز",
  },
};
function t(k, vars) {
  let s = (T[S.lang] && T[S.lang][k]) ?? T.en[k] ?? k;
  if (vars) for (const v in vars) s = s.replace(`{${v}}`, vars[v]);
  return s;
}

/* ---------------- small helpers ---------------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
const N = (n) => `<span class="num">${fmt(n)}</span>`;
const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
const thisMonth = () => today().slice(0, 7);
function monthRange(ym) {
  const [y, m] = ym.split("-").map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return [`${ym}-01`, `${ym}-${String(last).padStart(2, "0")}`];
}
function prevMonth(ym) {
  let [y, m] = ym.split("-").map(Number);
  m -= 1; if (m === 0) { m = 12; y -= 1; }
  return `${y}-${String(m).padStart(2, "0")}`;
}
function monthName(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}
let toastTimer;
function toast(msg, kind = "") {
  const el = $("#toast");
  el.textContent = msg; el.className = "toast " + kind; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 3200);
}
function fail(e) { console.error(e); toast((e && (e.message || e.error_description || e.error)) || t("error"), "bad"); }
function openModal(html) {
  const m = $("#modal");
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.hidden = false;
  m.onclick = (e) => { if (e.target === m) closeModal(); };
  return m.firstElementChild;
}
function closeModal() { const m = $("#modal"); m.hidden = true; m.innerHTML = ""; }
async function loadScript(src) {
  if (document.querySelector(`script[src="${src}"]`)) {
    if (src === TESS_URL && window.Tesseract) return;
  }
  await new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s);
  });
}
async function callFn(name, body) {
  const { data, error } = await sb.functions.invoke(name, { body });
  if (error) {
    let msg = error.message;
    try { const j = await error.context.json(); msg = j.error || msg; } catch { /* ignore */ }
    throw new Error(msg);
  }
  if (data && data.error) throw new Error(data.error);
  return data;
}
function busy(btn, on) { if (!btn) return; btn.disabled = on; if (on) { btn.dataset.txt = btn.innerHTML; btn.innerHTML = "…"; } else if (btn.dataset.txt) btn.innerHTML = btn.dataset.txt; }

const role = () => S.profile?.role;
const isOwner = () => role() === "owner";
const canStock = () => ["owner", "accountant"].includes(role());

/* ---------------- master data ---------------- */
async function loadMasters() {
  const [a, b, c, d] = await Promise.all([
    sb.from("materials").select("*").order("sort").order("name"),
    sb.from("roll_specs").select("*").order("spec"),
    sb.from("cut_items").select("*").order("size_label"),
    sb.from("parties").select("*").order("name"),
  ]);
  for (const r of [a, b, c, d]) if (r.error) throw r.error;
  S.m = { materials: a.data, specs: b.data, items: c.data, parties: d.data };
}
const matById = (id) => S.m.materials.find((x) => x.id === id);
const matName = (id) => { const m = matById(id); return m ? (S.lang === "ur" && m.name_ur ? m.name_ur : m.name) : "?"; };
const specById = (id) => S.m.specs.find((s) => s.id === id);
const specHTML = (id) => { const s = specById(id); return !s ? "<span class='muted'>?</span>" : s.spec.includes("+") ? esc(specDisp(s)) : `${esc(matName(s.material_id))} <span class="num">${esc(s.spec)}</span>`; };
const partyName = (id) => S.m.parties.find((p) => p.id === id)?.name || "";
const activeMats = () => S.m.materials.filter((m) => m.active);
const matKey = (id) => { const n = (matById(id)?.name || "").toLowerCase(); return n.includes("frost") ? "frosty" : n.includes("pvc") ? "pvc" : n; };

function chip(k, v, label, on) { return `<button type="button" class="chip ${on ? "on" : ""}" data-k="${k}" data-v="${esc(v)}">${label}</button>`; }
function optionList(list, sel, labelFn, withBlank = true) {
  return (withBlank ? `<option value="">${t("choose")}</option>` : "") +
    list.map((x) => `<option value="${x.id}" ${x.id === sel ? "selected" : ""}>${esc(labelFn(x))}</option>`).join("");
}
function partySelect(id, sel) {
  return `<label class="f"><span>${t("party")} ${t("optional")}</span><select id="${id}">${optionList(S.m.parties.filter((p) => p.active), sel, (p) => p.name)}</select></label>`;
}
function dateInput(id, val) {
  if (role() === "supervisor") return `<p class="muted">${t("date")}: <span class="num">${today()}</span></p>`;
  return `<label class="f"><span>${t("date")}</span><input type="date" id="${id}" value="${esc(val || today())}" max="${today()}"></label>`;
}
const readDate = (id) => (role() === "supervisor" ? today() : ($("#" + id)?.value || today()));
const numOrNull = (v) => (v === "" || v == null || isNaN(parseFloat(v)) ? null : parseFloat(v));

/* ---------------- boot / auth ---------------- */
function applyLang() {
  document.documentElement.lang = S.lang === "ur" ? "ur" : "en";
  document.documentElement.dir = S.lang === "ur" ? "rtl" : "ltr";
}
function toggleLang() {
  S.lang = S.lang === "ur" ? "en" : "ur";
  lsSet("lang", S.lang); applyLang();
  if (S.profile) renderShell(); else renderLogin();
}

async function boot() {
  applyLang();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault(); S.installEvt = e;
    const b = $("#installBtn"); if (b) b.hidden = false;
  });
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (session) await afterLogin(session.user);
    else await renderLogin();
  } catch (e) { fail(e); await renderLogin(); }
}

async function afterLogin(user) {
  const { data: p, error } = await sb.from("profiles").select("*").eq("id", user.id).maybeSingle();
  if (error || !p || !p.active) { await sb.auth.signOut(); return renderLogin(t("noAccess")); }
  S.profile = p;
  await loadMasters();
  S.view = null;
  renderShell();
}

async function renderLogin(msg) {
  S.profile = null;
  let setupDone = true;
  try { const { data } = await sb.rpc("is_setup_done"); setupDone = data !== false; } catch { /* offline */ }
  $("#app").innerHTML = `
  <div class="login"><div class="card">
    <div class="right"><button class="link" id="lgBtn">${S.lang === "ur" ? "English" : "اردو"}</button></div>
    <div class="logo"><img src="icons/icon-192.png" alt=""></div>
    <h1>${t("appName")}</h1>
    <p class="muted" style="text-align:center;margin-top:0">${esc(C.BUSINESS_NAME)}</p>
    ${msg ? `<div class="alert">${esc(msg)}</div>` : ""}
    ${setupDone ? `
      <form id="loginF">
        <label class="f"><span>${t("email")}</span><input type="email" id="le" autocomplete="username" required></label>
        <label class="f"><span>${t("password")}</span><input type="password" id="lp" autocomplete="current-password" required></label>
        <button class="btn block" id="lb">${t("signIn")}</button>
      </form>` : `
      <div class="info"><b>${t("firstSetup")}</b><br>${t("firstSetupHelp")}</div>
      <form id="setupF">
        <label class="f"><span>${t("fullName")}</span><input id="sn" required></label>
        <label class="f"><span>${t("email")}</span><input type="email" id="se" required></label>
        <label class="f"><span>${t("password")}</span><input type="password" id="sp" minlength="6" required></label>
        <button class="btn block" id="sb">${t("createOwner")}</button>
      </form>`}
  </div></div>`;
  $("#lgBtn").onclick = toggleLang;
  $("#loginF")?.addEventListener("submit", async (e) => {
    e.preventDefault(); const b = $("#lb"); busy(b, true);
    const { data, error } = await sb.auth.signInWithPassword({ email: $("#le").value.trim(), password: $("#lp").value });
    busy(b, false);
    if (error) return toast(error.message.includes("banned") ? t("noAccess") : t("badLogin"), "bad");
    afterLogin(data.user).catch(fail);
  });
  $("#setupF")?.addEventListener("submit", async (e) => {
    e.preventDefault(); const b = $("#sb"); busy(b, true);
    const email = $("#se").value.trim(), password = $("#sp").value;
    try {
      await callFn("admin-users", { action: "bootstrap", email, password, full_name: $("#sn").value.trim() });
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      await afterLogin(data.user);
    } catch (err) { busy(b, false); fail(err); }
  });
}

async function logout() {
  if (!confirm(t("logoutQ"))) return;
  try {
    if ("serviceWorker" in navigator) {
      const reg = await swReady();
      const sub = reg && (await reg.pushManager.getSubscription());
      if (sub) { await sb.from("push_subscriptions").delete().eq("endpoint", sub.endpoint); await sub.unsubscribe(); }
    }
  } catch { /* ignore */ }
  await sb.auth.signOut();
  renderLogin();
}

/* ---------------- shell / navigation ---------------- */
const NAV = {
  owner: ["totals", "register", "parties", "entry", "stockin", "entries", "reports", "setup", "users"],
  accountant: ["totals", "register", "parties", "entry", "stockin", "entries", "reports"],
  supervisor: ["entry"],
  gate: ["gate"],
};
const ICONS = { parties: "🤝", totals: "📊", register: "📒", bags: "🛍️", home: "🏠", entry: "✍️", stockin: "📥", entries: "📋", reports: "📄", setup: "⚙️", users: "👥", gate: "📷" };

function renderShell() {
  const items = NAV[role()] || [];
  if (!items.includes(S.view)) S.view = items[0];
  $("#app").innerHTML = `
  <div class="shell">
    <header class="top">
      <div class="title">${t("appName")}<small>${esc(S.profile.full_name || S.profile.email)} · ${t("role_" + role())}</small></div>
      <button id="installBtn" ${S.installEvt ? "" : "hidden"}>${t("install")}</button>
      <button id="langBtn">${S.lang === "ur" ? "EN" : "اردو"}</button>
      <button id="outBtn" title="${t("logout")}">⏻</button>
    </header>
    <main id="main"></main>
    ${items.length > 1 ? `<nav class="bottom">${items.map((v) =>
      `<button data-v="${v}"><span class="ic">${ICONS[v]}</span>${t(v)}</button>`).join("")}</nav>` : ""}
  </div>`;
  $("#langBtn").onclick = toggleLang;
  $("#outBtn").onclick = logout;
  $("#installBtn").onclick = async () => {
    if (!S.installEvt) return;
    S.installEvt.prompt(); await S.installEvt.userChoice; S.installEvt = null; $("#installBtn").hidden = true;
  };
  $$("nav.bottom button").forEach((b) => (b.onclick = () => go(b.dataset.v)));
  go(S.view);
}

function go(v) {
  S.view = v;
  $$("nav.bottom button").forEach((b) => b.classList.toggle("on", b.dataset.v === v));
  const main = $("#main");
  // each visit renders into its own box, so a slow earlier screen can never paint over this one
  const tok = (S.navTok = (S.navTok || 0) + 1);
  const box = document.createElement("div");
  box.innerHTML = `<p class="muted">…</p>`;
  main.replaceChildren(box);
  window.scrollTo(0, 0);
  VIEWS[v](box).catch((e) => {
    if (tok !== S.navTok) return;
    box.innerHTML = `<div class="alert">${esc(e.message || t("error"))}</div>`; fail(e);
  });
}
const refresh = () => go(S.view);

/* ---------------- alerts / push / install ---------------- */
async function lowBannerHTML() {
  if (!["owner", "accountant", "supervisor"].includes(role())) return "";
  const { data } = await sb.rpc("low_stock");
  if (!data || !data.length) return "";
  return `<div class="alert">⚠️ <b>${t("lowStock")}</b><br>${data.map((r) =>
    `${r.spec.includes("+") ? esc(specText(r.material, r.spec)) : `${esc(S.lang === "ur" && r.material_ur ? r.material_ur : r.material)} <span class="num">${esc(r.spec)}</span>`}: <b>${N(r.balance)}</b> ${t("rollsWord")}`).join("<br>")}</div>`;
}
function swReady() {
  return Promise.race([navigator.serviceWorker.ready, new Promise((r) => setTimeout(() => r(null), 4000))]);
}
const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
async function pushCardHTML() {
  if (!pushSupported() || role() === "gate") return "";
  const reg = await swReady();
  const sub = reg && (await reg.pushManager.getSubscription());
  if (sub && Notification.permission === "granted") return `<p class="muted">✅ ${t("alertsOn")}</p>`;
  return `<button class="btn light block" id="pushBtn">${t("enableAlerts")}</button>`;
}
function bindPushBtn() { const b = $("#pushBtn"); if (b) b.onclick = () => enablePush().catch(fail); }
function b64ToU8(b64) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}
async function enablePush() {
  if (!pushSupported()) return toast(t("alertsNotSupported"), "bad");
  const p = await Notification.requestPermission();
  if (p !== "granted") return toast(t("alertsBlocked"), "bad");
  const reg = await swReady();
  if (!reg) return toast(t("alertsNotSupported"), "bad");
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(C.VAPID_PUBLIC_KEY) });
  const j = sub.toJSON();
  await sb.from("push_subscriptions").delete().eq("endpoint", j.endpoint);
  const { error } = await sb.from("push_subscriptions").insert({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
  if (error) throw error;
  toast(t("alertsOn"), "ok");
  refresh();
}
const pingLowStock = () => sb.functions.invoke("low-stock-push", { body: { source: "app" } }).catch(() => {});

/* ---------------- shared entry line ---------------- */
function prodLine(e, actions = true) {
  const item = S.m.items.find((i) => i.id === e.cut_item_id);
  const size = item?.size_label || e.size_label || "";
  return `<div class="list-item">
    <div class="grow">
      <div class="t">${specHTML(e.roll_spec_id)} ${size ? `· <span class="num">${esc(size)}</span>` : ""}
        ${e.work_type ? `<span class="badge">${t(e.work_type)}</span>` : ""} ${e.mode === "manual" ? `<span class="badge warn">${t("manual")}</span>` : ""}</div>
      <div class="muted">${N(e.rolls_used)} ${t("rollsWord")} → <b>${N(e.pieces)}</b> ${t("pcs")}
        ${(e.party_id || item?.party_id) ? ` · ${esc(partyName(e.party_id || item?.party_id))}` : ""} · <span class="num">${esc(e.entry_date)}</span>${e.note ? ` · ${esc(e.note)}` : ""}</div>
    </div>
    ${actions && isOwner() ? `<div class="row" style="flex:0 0 auto;gap:6px">
      <button class="btn sm light" data-edit-prod="${e.id}" style="flex:0 0 auto">✏️ ${t("edit")}</button>
      <button class="btn sm bad" data-del-prod="${e.id}" style="flex:0 0 auto">🗑️</button></div>` : ""}
  </div>`;
}
function bindProdEdit(el, rows) {
  $$("[data-edit-prod]", el).forEach((b) => (b.onclick = () => editProd(rows.find((r) => r.id == b.dataset.editProd))));
  $$("[data-del-prod]", el).forEach((b) => (b.onclick = async () => {
    const e = rows.find((r) => r.id == b.dataset.delProd);
    if (!confirm(`${t("confirmDelete")}\n${e.entry_date} · ${fmt(e.rolls_used)} ${t("rollsWord")} → ${fmt(e.pieces)} ${t("pcs")}`)) return;
    const { error } = await sb.from("production_entries").delete().eq("id", e.id);
    if (error) return fail(error);
    toast(t("deleted"), "ok"); refresh();
  }));
}
function editProd(e) {
  const item = S.m.items.find((i) => i.id === e.cut_item_id);
  const sh = openModal(`<h2>${t("edit")} — ${specHTML(e.roll_spec_id)} ${esc(item?.size_label || e.size_label || "")}</h2>
    <label class="f"><span>${t("date")}</span><input type="date" id="x_date" value="${esc(e.entry_date)}"></label>
    <div class="row">
      <label class="f"><span>${t("rollsUsed")}</span><input type="number" step="any" min="0" inputmode="decimal" id="x_rolls" value="${e.rolls_used}"></label>
      <label class="f"><span>${t("piecesMade")}</span><input type="number" step="any" min="0" inputmode="decimal" id="x_pcs" value="${e.pieces}"></label>
    </div>
    ${partySelect("x_party", e.party_id)}
    <label class="f"><span>${t("note")}</span><input id="x_note" value="${esc(e.note || "")}"></label>
    <div class="row"><button class="btn" id="x_save">${t("save")}</button><button class="btn bad" id="x_del">${t("delete")}</button><button class="btn light" id="x_cancel">${t("cancel")}</button></div>`);
  if (item) $("#x_rolls", sh).oninput = () => { $("#x_pcs", sh).value = Math.round((parseFloat($("#x_rolls", sh).value) || 0) * item.pieces_per_roll); };
  $("#x_cancel", sh).onclick = closeModal;
  $("#x_save", sh).onclick = async () => {
    const patch = { entry_date: $("#x_date", sh).value, rolls_used: numOrNull($("#x_rolls", sh).value) ?? 0,
      pieces: numOrNull($("#x_pcs", sh).value) ?? 0, party_id: numOrNull($("#x_party", sh).value), note: $("#x_note", sh).value.trim() || null,
      updated_at: new Date().toISOString() };
    const { error } = await sb.from("production_entries").update(patch).eq("id", e.id);
    if (error) return fail(error);
    closeModal(); toast(t("saved"), "ok"); refresh(); pingLowStock();
  };
  $("#x_del", sh).onclick = async () => {
    if (!confirm(t("confirmDelete"))) return;
    const { error } = await sb.from("production_entries").delete().eq("id", e.id);
    if (error) return fail(error);
    closeModal(); refresh();
  };
}

/* =========================================================
   VIEWS
   ========================================================= */
const VIEWS = {};

/* ---------------- HOME ---------------- */
VIEWS.home = async (el) => {
  const [low, stock, rep, rv, tp, push, bg] = await Promise.all([
    lowBannerHTML(),
    sb.rpc("stock_list"),
    sb.rpc("period_report", { p_start: thisMonth() + "-01", p_end: today() }),
    sb.from("stock_in").select("id", { count: "exact", head: true }).neq("status", "ok"),
    sb.from("production_entries").select("*").gte("created_at", today() + "T00:00:00+05:00").order("created_at", { ascending: false }),
    pushCardHTML(),
    sb.rpc("bag_report", { p_start: thisMonth() + "-01", p_end: today() }),
  ]);
  if (stock.error) throw stock.error;
  const byMat = {};
  (stock.data || []).forEach((r) => { (byMat[r.material] ||= { ur: r.material_ur, rows: [] }).rows.push(r); });
  const pm = rep.data?.pieces_by_material || [];
  const totalPcs = pm.reduce((a, r) => a + Number(r.pieces || 0), 0);
  el.innerHTML = `
    ${low}
    ${rv.count ? `<div class="info">🧾 <b class="num">${rv.count}</b> ${t("reviewPending")} <button class="link" id="goRv">${t("open")} →</button></div>` : ""}
    <div class="card"><h2>📦 ${t("rollsRemaining")}</h2>
      ${Object.entries(byMat).map(([m, o]) => `<h3>${esc(S.lang === "ur" && o.ur ? o.ur : m)}</h3>
        <div class="stats">${o.rows.map((r) => `<div class="stat ${Number(r.balance) <= Number(r.low_limit) ? "low" : ""}">
          <div class="v">${N(r.balance)}</div><div class="k"><span class="num">${esc(r.spec)}</span> · ${t("rollsWord")}</div></div>`).join("")}</div>`).join("")
      || `<p class="muted">${t("noEntries")}</p>`}
    </div>
    <div class="card"><h2>✂️ ${t("thisMonth")} — ${t("pieces")} <span class="muted num">${monthName(thisMonth())}</span></h2>
      <div class="stats">
        ${pm.map((r) => `<div class="stat"><div class="v">${N(r.pieces)}</div><div class="k">${esc(r.material)} · ${N(r.rolls)} ${t("rollsWord")}</div></div>`).join("")}
        <div class="stat"><div class="v">${N(totalPcs)}</div><div class="k">${t("total")}</div></div>
      </div>
    </div>
    ${bagHomeCard(bg.data || [])}
    <div class="card"><h2>🗓️ ${t("todayEntries")}</h2>
      ${(tp.data || []).map((e) => prodLine(e)).join("") || `<p class="muted">${t("noEntries")}</p>`}
    </div>
    <div class="card">${push}${S.installEvt ? "" : `<p class="muted">${t("installHint")}</p>`}</div>`;
  $("#goRv")?.addEventListener("click", () => go("stockin"));
  $("#goBags")?.addEventListener("click", () => go("bags"));
  bindProdEdit(el, tp.data || []);
  bindPushBtn();
};

/* ---------------- ENTRY (guided + manual) ---------------- */
VIEWS.entry = async (el) => {
  const [low, push] = await Promise.all([lowBannerHTML(), role() === "supervisor" ? pushCardHTML() : ""]);
  el.innerHTML = `${low}
    <div class="card">
      <div class="tabs">
        <button data-t="guided" class="${S.entryTab === "guided" ? "on" : ""}">${t("guided")}</button>
        <button data-t="manual" class="${S.entryTab === "manual" ? "on" : ""}">${t("manual")}</button>
      </div>
      <div id="eform"></div>
    </div>
    <div class="card"><h2>🕘 ${t("recentEntries")}</h2><div id="elist"><p class="muted">…</p></div></div>
    ${push ? `<div class="card">${push}</div>` : ""}`;
  $$(".tabs button", el).forEach((b) => (b.onclick = () => {
    S.entryTab = b.dataset.t;
    $$(".tabs button", el).forEach((x) => x.classList.toggle("on", x === b));
    renderEntryForm();
  }));
  bindPushBtn();
  renderEntryForm();
  renderEntryList();
};
function renderEntryForm() {
  const box = $("#eform"); if (!box) return;
  if (S.entryTab === "guided") renderGuided(box); else renderManual(box);
}
async function renderEntryList() {
  const box = $("#elist"); if (!box) return;
  const { data, error } = await sb.from("production_entries").select("*").order("created_at", { ascending: false }).limit(20);
  if (error) { box.innerHTML = `<p class="muted">${esc(error.message)}</p>`; return; }
  box.innerHTML = data.map((e) => prodLine(e)).join("") || `<p class="muted">${t("noEntries")}</p>`;
  bindProdEdit(box, data);
}

// combined stock names: "9/50+9/54+…" → "Patti rolls (9)", "12/60+12/54+…" → "PVC rolls (all sizes)"
const specText = (mat, spec) => {
  if (!spec || !spec.includes("+")) return spec || "";
  if (/^(9|10)\//.test(spec)) return S.lang === "ur" ? "پٹی رول (9)" : "Patti rolls (9)";
  return S.lang === "ur" ? `${mat === "Frosty" ? "فراسٹی" : "پی وی سی"} رول (سب سائز)` : `${mat} rolls (all sizes)`;
};
const specDisp = (sp) => (sp ? specText(matById(sp.material_id)?.name, sp.spec) : "");
function captureGuided() {
  const g = S.g;
  if ($("#g_date")) g.date = $("#g_date").value;
  if ($("#g_rolls")) g.rolls = $("#g_rolls").value;
  if ($("#g_party")) g.party = numOrNull($("#g_party").value);
  if ($("#g_note")) g.note = $("#g_note").value;
}
/* Simple, like the register book: Material → Roll → Sealer / Thappa / Patti → how many rolls */
function renderGuided(box) {
  const g = S.g;
  const live = S.m.items.filter((i) => i.active);
  const specs = S.m.specs.filter((x) => x.active && x.material_id === g.mat && live.some((i) => i.roll_spec_id === x.id));
  if (g.mat && !specs.some((x) => x.id === g.spec)) { g.spec = specs.length === 1 ? specs[0].id : null; g.item = null; }
  const types = ["sealer", "thappa", "patti", "palla"].filter((w) => live.some((i) => i.roll_spec_id === g.spec && i.work_type === w));
  if (g.spec && !types.includes(g.wt)) { g.wt = types.length === 1 ? types[0] : null; g.item = null; }
  const items = live.filter((i) => i.roll_spec_id === g.spec && i.work_type === g.wt)
    .sort((a, b) => a.size_label.localeCompare(b.size_label, undefined, { numeric: true }));
  if (g.item && !items.some((i) => i.id === g.item)) g.item = null;
  if (g.wt && items.length === 1) g.item = items[0].id;
  const item = S.m.items.find((i) => i.id === g.item);
  const pcsFor = (r) => (item ? Math.round((parseFloat(r) || 0) * Number(item.pieces_per_roll)) : 0);
  let n = 3;
  box.innerHTML = `
    ${dateInput("g_date", g.date)}
    <div class="step"><b>1</b>${t("material")}</div>
    <div class="chips">${activeMats().map((m) => chip("mat", m.id, esc(matName(m.id)), g.mat === m.id)).join("")}</div>
    ${g.mat ? `<div class="step"><b>2</b>${t("roll")}</div>
      <div class="chips">${specs.map((x) => chip("spec", x.id, `<span class="num">${esc(specDisp(x))}</span>`, g.spec === x.id)).join("") || `<span class="muted">${t("noRolls")}</span>`}</div>` : ""}
    ${g.spec ? `<div class="step"><b>3</b>${t("type")}</div>
      <div class="chips">${types.map((w) => chip("wt", w, t(w), g.wt === w)).join("")}</div>` : ""}
    ${g.wt && items.length > 1 ? `<div class="step"><b>${++n}</b>${t("size")}</div>
      <div class="chips">${items.map((i) => chip("item", i.id, `<span class="num">${esc(i.size_label)}</span>`, g.item === i.id)).join("")}</div>` : ""}
    ${item ? `
      <div class="step"><b>${++n}</b>${t("rollsUsed")}</div>
      <label class="f"><input id="g_rolls" type="number" inputmode="decimal" step="any" min="0" value="${esc(g.rolls || "")}" placeholder="0"></label>
      <div class="calc"><div class="muted">${t("piecesMade")}</div><div class="big num" id="g_pcs">${fmt(pcsFor(g.rolls))}</div>
        <div class="muted">${t("perRoll", { n: fmt(item.pieces_per_roll) })}</div></div>
      ${partySelect("g_party", g.party)}
      <label class="f"><span>${t("note")} ${t("optional")}</span><input id="g_note" value="${esc(g.note || "")}"></label>
      <button class="btn block" id="g_save">${t("save")}</button>` : ""}`;

  $$(".chip", box).forEach((c) => (c.onclick = () => {
    captureGuided();
    const k = c.dataset.k, v = k === "wt" ? c.dataset.v : Number(c.dataset.v);
    if (k === "mat") { if (g.mat !== v) { g.spec = null; g.wt = null; g.item = null; } g.mat = v; }
    if (k === "spec") { if (g.spec !== v) { g.wt = null; g.item = null; } g.spec = v; }
    if (k === "wt") { if (g.wt !== v) g.item = null; g.wt = v; }
    if (k === "item") g.item = v;
    renderGuided(box);
    $("#g_rolls")?.focus();
  }));
  const rIn = $("#g_rolls");
  if (rIn) rIn.oninput = () => { $("#g_pcs").textContent = fmt(pcsFor(rIn.value)); };
  const sv = $("#g_save");
  if (sv) sv.onclick = async () => {
    captureGuided();
    const rolls = parseFloat(g.rolls);
    if (!(rolls > 0)) return toast(t("needRolls"), "bad");
    busy(sv, true);
    const { error } = await sb.from("production_entries").insert({
      entry_date: readDate("g_date"), mode: "guided", roll_spec_id: g.spec, cut_item_id: item.id,
      work_type: g.wt, size_label: item.size_label, rolls_used: rolls, pieces: pcsFor(rolls),
      party_id: g.party || null, note: (g.note || "").trim() || null,
    });
    busy(sv, false);
    if (error) return fail(error);
    toast(t("saved"), "ok");
    g.rolls = ""; g.note = "";
    renderGuided(box); renderEntryList(); pingLowStock();
  };
}

function renderManual(box) {
  const m = S.mn;
  const specs = S.m.specs.filter((s) => s.active && s.material_id === m.mat);
  box.innerHTML = `
    ${dateInput("m_date", m.date)}
    <div class="row">
      <label class="f"><span>${t("material")}</span><select id="m_mat">${optionList(activeMats(), m.mat, (x) => matName(x.id))}</select></label>
      <label class="f"><span>${t("roll")}</span><select id="m_spec">${optionList(specs, m.spec ?? (specs.length === 1 ? specs[0].id : null), (x) => specDisp(x))}</select></label>
    </div>
    <div class="row">
      <label class="f"><span>${t("type")} ${t("optional")}</span><select id="m_wt">
        <option value="">—</option>${["thappa", "sealer", "patti", "palla"].map((w) => `<option value="${w}" ${m.wt === w ? "selected" : ""}>${t(w)}</option>`).join("")}</select></label>
      <label class="f"><span>${t("sizeText")}</span><input id="m_size" value="${esc(m.size || "")}" placeholder="10.50 x 12"></label>
    </div>
    <div class="row">
      <label class="f"><span>${t("rollsUsed")}</span><input id="m_rolls" type="number" inputmode="decimal" step="any" min="0" value="${esc(m.rolls || "")}"></label>
      <label class="f"><span>${t("piecesManual")}</span><input id="m_pcs" type="number" inputmode="decimal" step="any" min="0" value="${esc(m.pcs || "")}"></label>
    </div>
    ${partySelect("m_party", m.party)}
    <label class="f"><span>${t("note")} ${t("optional")}</span><input id="m_note" value="${esc(m.note || "")}"></label>
    <button class="btn block" id="m_save">${t("save")}</button>`;
  const cap = () => {
    m.date = $("#m_date")?.value; m.mat = numOrNull($("#m_mat").value); m.spec = numOrNull($("#m_spec").value);
    m.wt = $("#m_wt").value || null; m.size = $("#m_size").value; m.rolls = $("#m_rolls").value; m.pcs = $("#m_pcs").value;
    m.party = numOrNull($("#m_party").value); m.note = $("#m_note").value;
  };
  $("#m_mat").onchange = () => { cap(); m.spec = null; renderManual(box); };
  $("#m_save").onclick = async () => {
    cap();
    const rolls = parseFloat(m.rolls);
    if (!m.spec || !(rolls >= 0) || m.rolls === "") return toast(t("required"), "bad");
    const b = $("#m_save"); busy(b, true);
    const { error } = await sb.from("production_entries").insert({
      entry_date: readDate("m_date"), mode: "manual", roll_spec_id: m.spec, work_type: m.wt,
      size_label: (m.size || "").trim() || null, rolls_used: rolls, pieces: numOrNull(m.pcs) ?? 0,
      party_id: m.party || null, note: (m.note || "").trim() || null,
    });
    busy(b, false);
    if (error) return fail(error);
    toast(t("saved"), "ok");
    Object.assign(m, { size: "", rolls: "", pcs: "", note: "" });
    renderManual(box); renderEntryList(); pingLowStock();
  };
}

/* ---------------- STOCK IN ---------------- */
function statusBadge(s) {
  if (s === "ok") return `<span class="badge ok">${t("checked")}</span>`;
  if (s === "unchecked") return `<span class="badge warn">🤖 ${t("unchecked")}</span>`;
  return `<span class="badge bad">⚠️ ${t("needsReview")}</span>`;
}
function siLine(r) {
  const canEdit = isOwner() || (role() === "accountant" && r.status !== "ok");
  return `<div class="list-item">
    <div class="grow">
      <div class="t">${r.roll_spec_id ? specHTML(r.roll_spec_id) : "<span class='muted'>?</span>"} · <b>${r.rolls != null ? N(r.rolls) : "?"}</b> ${t("rollsWord")}
        ${r.party_name ? `<span class="muted">(${esc(r.party_name)})</span>` : ""}</div>
      <div class="muted"><span class="num">${esc(r.entry_date)}</span> ${r.source === "photo" ? "· 📷" : ""} ${statusBadge(r.status)} ${r.note ? `· ${esc(r.note)}` : ""}</div>
    </div>
    ${canEdit ? `<button class="btn sm ${r.status === "ok" ? "light" : "warn"}" data-si="${r.id}">${r.status === "ok" ? t("edit") : t("fillAndConfirm")}</button>` : ""}
  </div>`;
}
function specPickers(prefix, matId, specId) {
  const specs = S.m.specs.filter((s) => s.active && s.material_id === matId);
  if (!specId && specs.length === 1) specId = specs[0].id;
  return `<div class="row">
    <label class="f"><span>${t("material")}</span><select id="${prefix}_mat">${optionList(activeMats(), matId, (x) => matName(x.id))}</select></label>
    <label class="f"><span>${t("roll")}</span><select id="${prefix}_spec">${optionList(specs, specId, (x) => specDisp(x))}</select></label>
  </div>`;
}
function bindSpecPickers(root, prefix) {
  const mSel = $(`#${prefix}_mat`, root), sSel = $(`#${prefix}_spec`, root);
  mSel.onchange = () => {
    const specs = S.m.specs.filter((s) => s.active && s.material_id === Number(mSel.value));
    sSel.innerHTML = optionList(specs, specs.length === 1 ? specs[0].id : null, (x) => specDisp(x));
  };
}
const partyDatalist = () => `<datalist id="partyList">${S.m.parties.filter((p) => p.active).map((p) => `<option value="${esc(p.name)}">`).join("")}</datalist>`;

VIEWS.stockin = async (el) => {
  const [rv, recent] = await Promise.all([
    sb.from("stock_in").select("*").neq("status", "ok").order("created_at", { ascending: false }),
    sb.from("stock_in").select("*").eq("status", "ok").order("created_at", { ascending: false }).limit(30),
  ]);
  if (rv.error) throw rv.error;
  const all = [...rv.data, ...recent.data];
  el.innerHTML = `
    ${rv.data.length ? `<div class="card"><h2>🧾 ${t("reviewQueue")} <span class="num">(${rv.data.length})</span></h2>${rv.data.map(siLine).join("")}</div>` : ""}
    <div class="card"><h2>➕ ${t("addStock")}</h2>
      ${dateInput("s_date")}
      ${specPickers("s")}
      <div class="row">
        <label class="f"><span>${t("rolls")}</span><input id="s_rolls" type="number" inputmode="decimal" step="any" min="0"></label>
        <label class="f"><span>${t("party")} ${t("optional")}</span><input id="s_party" list="partyList"></label>
      </div>
      ${partyDatalist()}
      <label class="f"><span>${t("note")} ${t("optional")}</span><input id="s_note"></label>
      <button class="btn block" id="s_save">${t("save")}</button>
    </div>
    <div class="card"><h2>📷 ${t("uploadPhoto")}</h2><p class="muted">${t("uploadHelp")}</p>
      <input type="file" accept="image/*" capture="environment" id="s_photo" hidden>
      <button class="btn light block" id="s_photoBtn">📷 ${t("takePhoto")}</button>
      <div id="s_prog"></div>
    </div>
    <div class="card"><h2>🕘 ${t("recentStockIn")}</h2>${recent.data.map(siLine).join("") || `<p class="muted">${t("noEntries")}</p>`}</div>`;

  bindSpecPickers(el, "s");
  $$("[data-si]", el).forEach((b) => (b.onclick = () => editStockIn(all.find((r) => r.id == b.dataset.si))));
  $("#s_save").onclick = async () => {
    const spec = numOrNull($("#s_spec").value), rolls = numOrNull($("#s_rolls").value);
    if (!spec || !(rolls > 0)) return toast(t("required"), "bad");
    const b = $("#s_save"); busy(b, true);
    const { error } = await sb.from("stock_in").insert({
      entry_date: readDate("s_date"), roll_spec_id: spec, rolls, party_name: $("#s_party").value.trim() || null,
      note: $("#s_note").value.trim() || null, source: "manual", status: "ok",
    });
    busy(b, false);
    if (error) return fail(error);
    toast(t("saved"), "ok"); refresh();
  };
  const fileIn = $("#s_photo");
  $("#s_photoBtn").onclick = () => { loadScript(TESS_URL).catch(() => {}); fileIn.click(); };
  fileIn.onchange = async () => {
    const f = fileIn.files[0]; if (!f) return;
    const box = $("#s_prog");
    try {
      const recs = await processGatePhoto(f, progressUI(box));
      const ok = recs.filter((r) => r.status === "unchecked").length;
      toast(ok ? t("readResult", { n: ok }) : t("readNone"), ok ? "ok" : "");
      setTimeout(refresh, 700);
    } catch (e) { box.innerHTML = `<div class="alert">${t("uploadFailed")}</div>`; fail(e); }
    fileIn.value = "";
  };
};

async function editStockIn(r) {
  const spec = r.roll_spec_id ? specById(r.roll_spec_id) : null;
  let photoUrl = null;
  if (r.photo_path) {
    const { data } = await sb.storage.from("gatepasses").createSignedUrl(r.photo_path, 600);
    photoUrl = data?.signedUrl;
  }
  const sh = openModal(`<h2>${r.status === "ok" ? t("edit") : t("fillAndConfirm")} ${statusBadge(r.status)}</h2>
    ${photoUrl ? `<a href="${photoUrl}" target="_blank" rel="noopener"><img class="photo" src="${photoUrl}" alt="${t("photo")}"></a>` : ""}
    ${r.ocr_text ? `<details style="margin:8px 0"><summary class="muted">${t("ocrText")}</summary><pre style="white-space:pre-wrap;font-size:12px;direction:ltr">${esc(r.ocr_text)}</pre></details>` : ""}
    <label class="f"><span>${t("date")}</span><input type="date" id="e_date" value="${esc(r.entry_date)}"></label>
    ${specPickers("e", spec?.material_id ?? null, spec?.id ?? null)}
    <div class="row">
      <label class="f"><span>${t("rolls")}</span><input id="e_rolls" type="number" inputmode="decimal" step="any" min="0" value="${r.rolls ?? ""}"></label>
      <label class="f"><span>${t("party")}</span><input id="e_party" list="partyList" value="${esc(r.party_name || "")}"></label>
    </div>${partyDatalist()}
    <label class="f"><span>${t("note")}</span><input id="e_note" value="${esc(r.note || "")}"></label>
    <div class="row">
      <button class="btn ok" id="e_save">${r.status === "ok" ? t("save") : t("confirm")}</button>
      ${isOwner() ? `<button class="btn bad" id="e_del">${t("delete")}</button>` : ""}
      <button class="btn light" id="e_cancel">${t("cancel")}</button>
    </div>`);
  bindSpecPickers(sh, "e");
  $("#e_cancel", sh).onclick = closeModal;
  $("#e_save", sh).onclick = async () => {
    const sp = numOrNull($("#e_spec", sh).value), rolls = numOrNull($("#e_rolls", sh).value);
    if (!sp || rolls == null) return toast(t("required"), "bad");
    const { error } = await sb.from("stock_in").update({
      entry_date: $("#e_date", sh).value, roll_spec_id: sp, rolls, party_name: $("#e_party", sh).value.trim() || null,
      note: $("#e_note", sh).value.trim() || null, status: "ok",
      checked_by: S.profile.id, checked_at: new Date().toISOString(),
    }).eq("id", r.id);
    if (error) return fail(error);
    closeModal(); toast(t("saved"), "ok"); refresh(); pingLowStock();
  };
  $("#e_del", sh)?.addEventListener("click", async () => {
    if (!confirm(t("confirmDelete"))) return;
    const { error } = await sb.from("stock_in").delete().eq("id", r.id);
    if (error) return fail(error);
    closeModal(); refresh();
  });
}

/* ---------------- GATE (photo only) ---------------- */
VIEWS.gate = async (el) => {
  loadScript(TESS_URL).catch(() => {}); // pre-load OCR engine
  const show = () => {
    el.innerHTML = `<div class="gate">
      <h2>${t("takePhoto")}</h2><p class="muted">${t("gateHelp")}</p>
      <input type="file" accept="image/*" capture="environment" id="gp" hidden>
      <button class="cam-btn" id="camBtn">📷<small>${t("takePhoto")}</small></button>
      <div id="gstat"></div></div>`;
    const fileIn = $("#gp");
    $("#camBtn").onclick = () => fileIn.click();
    fileIn.onchange = async () => {
      const f = fileIn.files[0]; if (!f) return;
      $("#camBtn").hidden = true;
      const box = $("#gstat");
      try {
        await processGatePhoto(f, progressUI(box));
        box.innerHTML = `<div class="done">✅</div><h2>${t("uploaded")}</h2>
          <button class="btn block" id="again">📷 ${t("another")}</button>`;
        $("#again").onclick = show;
      } catch (e) {
        console.error(e);
        box.innerHTML = `<div class="alert">${t("uploadFailed")}</div><button class="btn block" id="again">📷 ${t("another")}</button>`;
        $("#again").onclick = show;
      }
    };
  };
  show();
};

function progressUI(box) {
  box.innerHTML = `<div class="progress"><div></div></div><p class="muted" id="plabel"></p>`;
  const bar = $(".progress > div", box), lab = $("#plabel", box);
  return (pct, label) => { bar.style.width = Math.min(100, Math.round(pct)) + "%"; if (label) lab.textContent = `${label} ${Math.min(100, Math.round(pct))}%`; };
}

/* ---------------- gate pass photo → OCR → stock_in ---------------- */
async function prepImage(file) {
  const bmp = await createImageBitmap(file);
  const max = 2000, sc = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const color = document.createElement("canvas"); color.width = w; color.height = h;
  color.getContext("2d").drawImage(bmp, 0, 0, w, h);
  const gray = document.createElement("canvas"); gray.width = w; gray.height = h;
  const gx = gray.getContext("2d");
  gx.filter = "grayscale(1) contrast(1.5) brightness(1.05)";
  gx.drawImage(bmp, 0, 0, w, h);
  return { color, gray };
}
async function runOCR(img, lang, onp) {
  const r = await window.Tesseract.recognize(img, lang, {
    logger: (m) => { if (m.status === "recognizing text") onp(m.progress || 0); },
  });
  return r.data.text || "";
}
function normDigits(s) {
  return String(s || "")
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
}
const FROSTY_RE = /FROST|FRSTY|فراسٹ|فرسٹ|فروسٹ/i;
const PVC_RE = /P\s?\.?\s?V\s?\.?\s?C|پی\s?وی\s?سی/i;
const ROLL_RE = /^(ROLLS?|R0LLS?|ROLL\.?|رول|رولز)$/i;

function parseGatePass(raw) {
  const text = normDigits(raw);
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const specs = S.m.specs.filter((s) => s.active);
  const found = [];
  for (const line of lines) {
    const up = line.toUpperCase();
    const lineMat = FROSTY_RE.test(line) ? "frosty" : PVC_RE.test(up) ? "pvc" : null;
    // 1) printed bill table row: ... Gauge Width Length ... Qty Rolls ...
    const toks = up.replace(/[|,]/g, " ").replace(/\s+/g, " ").split(" ");
    const ri = toks.findIndex((x) => ROLL_RE.test(x));
    if (ri > 0) {
      const nums = [];
      toks.forEach((x, i) => { if (i < ri && /^\d+(\.\d+)?$/.test(x)) nums.push(parseFloat(x)); });
      if (nums.length >= 3) {
        const g = nums[0], w = nums[1], qty = nums[nums.length - 1];
        const len = nums.length >= 4 ? nums[2] : null;
        if (qty > 0 && qty < 5000 && g < 100 && w < 1000) {
          found.push({ specText: `${g}/${w}`, rolls: qty, length: len, mat: lineMat });
          continue;
        }
      }
    }
    // 2) handwritten / simple lines: "12/60 ... 10 rolls", "1260 = 10"
    let hit = false;
    for (const s of specs) {
      for (const part of s.spec.split("+")) {          // "9/60+10/60" = one combined roll
        const [g, w] = part.split("/");
        if (!w) continue;
        const re = new RegExp(`(?<![\\d.])${g}\\s*[/\\\\|\\-]?\\s*${w}(?![\\d])\\D{0,15}?(\\d{1,4}(?:\\.\\d+)?)`);
        const m = up.match(re);
        if (m) { found.push({ specText: part, rolls: parseFloat(m[1]), length: null, mat: lineMat }); hit = true; break; }
      }
      if (hit) break;
    }
  }
  const globalFrosty = FROSTY_RE.test(text), globalPvc = PVC_RE.test(text.toUpperCase());
  return found.map((r) => {
    const mat = r.mat || (globalFrosty && !globalPvc ? "frosty" : globalPvc && !globalFrosty ? "pvc" : null);
    const cands = specs.filter((s) => s.spec.split("+").includes(r.specText));
    let spec = mat ? cands.find((s) => matKey(s.material_id) === mat) : null;
    if (!spec && cands.length === 1) spec = cands[0];
    if (!spec && cands.length > 1) spec = cands.find((s) => matKey(s.material_id) === "pvc") || null;
    return { ...r, spec_id: spec?.id || null };
  });
}
function findParty(text) {
  const up = String(text || "").toUpperCase();
  const p = S.m.parties.filter((x) => x.active && x.name.replace(/[^A-Za-z]/g, "").length >= 3)
    .find((x) => up.includes(x.name.toUpperCase()));
  return p?.name || null;
}

async function processGatePhoto(file, prog) {
  prog(5, t("preparing"));
  const { color, gray } = await prepImage(file);
  const blob = await new Promise((r) => color.toBlob(r, "image/jpeg", 0.82));
  const batch = crypto.randomUUID();
  const d = today();
  const path = `${d.slice(0, 4)}/${d.slice(5, 7)}/${batch}.jpg`;
  prog(15, t("uploading"));
  const up = await sb.storage.from("gatepasses").upload(path, blob, { contentType: "image/jpeg" });
  if (up.error) throw up.error;

  prog(40, t("reading"));
  let text = "", rows = [];
  try {
    await loadScript(TESS_URL);
    text = await runOCR(gray, "eng", (p) => prog(40 + p * 40, t("reading")));
    rows = parseGatePass(text);
    if (!rows.length) {
      const ur = await runOCR(gray, "urd", (p) => prog(80 + p * 10, t("reading")));
      text += "\n----\n" + ur;
      rows = parseGatePass(ur);
    }
  } catch (e) { console.warn("OCR failed", e); }

  prog(93, t("savingG"));
  const base = { entry_date: d, source: "photo", photo_path: path, batch_id: batch,
    party_name: findParty(text), ocr_text: text.slice(0, 4000) || null };
  const recs = rows.length
    ? rows.map((r) => ({ ...base, roll_spec_id: r.spec_id, rolls: r.rolls, length_m: r.length,
        status: r.spec_id ? "unchecked" : "needs_review", note: r.spec_id ? null : `Roll ${r.specText} not in list` }))
    : [{ ...base, status: "needs_review", note: "Could not read automatically" }];
  const { error } = await sb.from("stock_in").insert(recs);
  if (error) throw error;
  prog(100, t("uploaded"));
  return recs;
}

/* ---------------- TOTALS: simple month summary + consumption + PDF ---------------- */
const GROUPS = ["frosty", "pvc", "palla", "patti"];
const GROUP_EN = { frosty: "Frosty", pvc: "PVC", palla: "Palla", patti: "Patti" };
const groupOf = (r) => (r.work_type === "palla" ? "palla" : r.work_type === "patti" ? "patti" : bookOf(r.roll_spec_id) === "frosty" ? "frosty" : bookOf(r.roll_spec_id) === "patti" ? "patti" : "pvc");
const groupName = (g) => (g === "palla" ? t("palla") : g === "patti" ? t("bookPatti") : g === "frosty" ? t("bookFrosty") : t("bookPvc"));
function monthTotals(pe) {
  const tot = {}; GROUPS.forEach((g) => (tot[g] = { rolls: 0, pcs: 0 }));
  const cons = {};
  pe.forEach((r) => {
    const g = groupOf(r);
    tot[g].rolls += Number(r.rolls_used); tot[g].pcs += Number(r.pieces);
    const item = S.m.items.find((i) => i.id === r.cut_item_id);
    const label = item?.size_label || r.size_label || (r.work_type ? t(r.work_type) : "-");
    const key = g + "|" + label;
    cons[key] ||= { g, label, rolls: 0, pcs: 0, ppr: item?.pieces_per_roll };
    cons[key].rolls += Number(r.rolls_used); cons[key].pcs += Number(r.pieces);
  });
  const consList = Object.values(cons).sort((a, b) => GROUPS.indexOf(a.g) - GROUPS.indexOf(b.g) || a.label.localeCompare(b.label, undefined, { numeric: true }));
  return { tot, consList };
}
// date-wise narration: every cutting / roll-in line, in date order
function buildNarration(data) {
  const items = [
    ...data.si.filter((r) => r.roll_spec_id).map((r) => ({ kind: "in", date: r.entry_date, ts: r.created_at, r })),
    ...data.pe.map((r) => ({ kind: "cut", date: r.entry_date, ts: r.created_at, r })),
  ].sort((x, y) => x.date.localeCompare(y.date) || String(x.ts).localeCompare(String(y.ts)));
  return items.map((x) => x.kind === "in"
    ? { ...x, g: bookOf(x.r.roll_spec_id), rolls: Number(x.r.rolls), pcs: 0,
        en: `+${fmt(x.r.rolls)} rolls in - ${specDisp(specById(x.r.roll_spec_id))}${x.r.party_name ? " (" + x.r.party_name + ")" : ""}${x.r.note ? " - " + x.r.note : ""}` }
    : { ...x, g: groupOf(x.r), rolls: Number(x.r.rolls_used), pcs: Number(x.r.pieces), en: cutText(x.r, true) });
}
const dayLabel = (d) => new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
function narrationHTML(narr, byMonth) {
  if (!narr.length) return `<p class="muted">${t("noEntries")}</p>`;
  let html = "", curM = "", curD = "", day = null;
  const flushDay = () => {
    if (!day) return;
    const parts = GROUPS.filter((g) => day[g]).map((g) => `${groupName(g)} ${fmt(day[g])}`);
    if (parts.length) html += `<div class="muted" style="text-align:end;margin:2px 0 6px">${t("dayTotal")}: ${parts.join(" · ")} ${t("pcs")}</div>`;
  };
  narr.forEach((x) => {
    const m = x.date.slice(0, 7);
    if (byMonth && m !== curM) { flushDay(); day = null; curD = ""; curM = m; html += `<h3 style="color:var(--brand);font-size:15px;margin-top:18px">📅 ${monthName(m)}</h3>`; }
    if (x.date !== curD) { flushDay(); curD = x.date; day = {}; html += `<div class="narr-date">${dayLabel(x.date)}</div>`; }
    if (x.kind === "cut") day[x.g] = (day[x.g] || 0) + x.pcs;
    html += `<div class="narr-line ${x.kind === "in" ? "narr-in" : ""}"><span class="badge">${x.kind === "in" ? t("colIn") : groupName(x.g)}</span>
      <span class="grow">${esc(x.kind === "in" ? x.en : cutText(x.r))}</span><b class="num">${x.kind === "in" ? "" : fmt(x.pcs)}</b></div>`;
  });
  flushDay();
  return html;
}
function monthlyRows(narr) {
  const map = {};
  narr.filter((x) => x.kind === "cut").forEach((x) => {
    const m = x.date.slice(0, 7);
    map[m] ||= Object.fromEntries(GROUPS.map((g) => [g, { rolls: 0, pcs: 0 }]));
    map[m][x.g].rolls += x.rolls; map[m][x.g].pcs += x.pcs;
  });
  return Object.keys(map).sort().map((m) => ({ m, ...map[m] }));
}
VIEWS.totals = async (el) => {
  S.totMonth ||= thisMonth();
  S.totMode ||= "month";
  const year = (S.totYear ||= thisMonth().slice(0, 4));
  const isYear = S.totMode === "year";
  const [a, b] = isYear ? [`${year}-01-01`, `${year}-12-31`] : monthRange(S.totMonth);
  const data = await loadBooks(a, b);
  const { tot, consList } = monthTotals(data.pe);
  const narr = buildNarration(data);
  const monthly = isYear ? monthlyRows(narr) : [];
  const months = []; let m = thisMonth(); for (let i = 0; i < 4; i++) { months.unshift(m); m = prevMonth(m); }
  const title = isYear ? `${t("yearReport")} ${year}` : monthName(S.totMonth);
  el.innerHTML = `
    <div class="card">
      <div class="chips">${months.map((x) => `<button class="chip ${!isYear && x === S.totMonth ? "on" : ""}" data-m="${x}">${monthName(x)}</button>`).join("")}
        <button class="chip ${isYear ? "on" : ""}" data-year="1">📅 ${t("yearReport")} ${year}</button></div>
      <h2>📊 ${title} — ${t("piecesTotal")}</h2>
      <div class="stats">${GROUPS.map((g) => `<div class="stat"><div class="v">${N(tot[g].pcs)}</div>
        <div class="k"><b>${groupName(g)}</b> · ${N(tot[g].rolls)} ${t("rollsWord")}</div></div>`).join("")}</div>
      <button class="btn block" id="tot_pdf" style="margin-top:14px">${t("downloadPdf")}</button>
    </div>
    ${isYear ? `<div class="card"><h2>🗓️ ${t("monthWise")}</h2>
      <div class="scroll"><table class="tbl"><thead><tr><th>${t("month")}</th>${GROUPS.map((g) => `<th class="n">${groupName(g)}</th>`).join("")}</tr></thead><tbody>
      ${monthly.map((r) => `<tr><td>${monthName(r.m)}</td>${GROUPS.map((g) => `<td class="n">${N(r[g].pcs)}<div class="muted">${N(r[g].rolls)} ${t("rollsWord")}</div></td>`).join("")}</tr>`).join("") || `<tr><td colspan="5" class="muted">${t("noEntries")}</td></tr>`}
      </tbody></table></div></div>` : ""}
    <div class="card"><h2>📝 ${t("narration")}</h2>${narrationHTML(narr, isYear)}</div>
    <div class="card"><h2>🧾 ${t("consumption")}</h2>
      ${consList.length ? `<div class="scroll"><table class="tbl"><thead><tr><th></th><th>${t("size")}</th><th class="n">${t("ppr")}</th><th class="n">${t("rolls")}</th><th class="n">${t("pieces")}</th></tr></thead><tbody>
        ${consList.map((c) => `<tr><td>${groupName(c.g)}</td><td class="num">${esc(c.label)}</td><td class="n">${c.ppr ? N(c.ppr) : "—"}</td><td class="n">${N(c.rolls)}</td><td class="n"><b>${N(c.pcs)}</b></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="muted">${t("noEntries")}</p>`}
    </div>
    <div class="card"><h2>🧻 ${t("rollsStock")}</h2>${booksSummaryHTML(data.books)}</div>`;
  $$("[data-m]", el).forEach((x) => (x.onclick = () => { S.totMode = "month"; S.totMonth = x.dataset.m; refresh(); }));
  $("[data-year]", el).onclick = () => { S.totMode = "year"; refresh(); };
  $("#tot_pdf").onclick = () => {
    const blob = makePdf(isYear ? "year" : "month", isYear ? year : monthName(S.totMonth), a, b, data.books, { tot, consList, narr, monthly });
    openPdfBlob(blob, `RollStock-${isYear ? year : S.totMonth}.pdf`);
  };
};

/* ---------------- PARTY: search a party → its totals + all entries ---------------- */
VIEWS.parties = async (el) => {
  S.pq ??= "";
  S.pRange ||= "all";
  const ranges = { all: ["2000-01-01", today()], month: [monthRange(thisMonth())[0], today()], last: monthRange(prevMonth(thisMonth())) };
  const [a, b] = ranges[S.pRange];
  const { data: pe, error } = await sb.from("production_entries").select("*").gte("entry_date", a).lte("entry_date", b)
    .order("entry_date").order("created_at");
  if (error) throw error;
  const q = S.pq.trim().toLowerCase();
  const norm = (x) => (x || "").toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]/g, "");
  const nq = norm(q);
  const itemOf = (r) => S.m.items.find((i) => i.id === r.cut_item_id);
  const pname = (r) => partyName(r.party_id || itemOf(r)?.party_id);
  const rows = q ? pe.filter((r) => [pname(r), itemOf(r)?.size_label, r.size_label, r.note].some((x) => (x || "").toLowerCase().includes(q) || (nq && norm(x).includes(nq)))) : [];
  const { tot, consList } = monthTotals(rows);
  const chipsP = S.m.parties.filter((p) => p.active);
  const d2 = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(2, 4)}`;
  el.innerHTML = `
    <div class="card"><h2>🤝 ${t("parties")}</h2>
      <div class="row" style="flex-wrap:nowrap"><input id="p_q" placeholder="${t("partySearch")}" value="${esc(S.pq)}" autocomplete="off" enterkeyhint="search">
        <button class="btn" id="p_go" style="flex:0 0 auto">🔎</button></div><div style="height:10px"></div>
      <div class="chips">${chipsP.map((p) => `<button class="chip ${q && p.name.toLowerCase() === q ? "on" : ""}" data-pq="${esc(p.name)}">${esc(p.name)}</button>`).join("")}
        <button class="chip ${q === "safwa" ? "on" : ""}" data-pq="SAFWA">SAFWA</button></div>
      <div class="tabs">${[["all", t("allTime")], ["month", t("thisMonthBtn")], ["last", t("lastMonthBtn")]].map(([k, l]) =>
        `<button data-pr="${k}" class="${S.pRange === k ? "on" : ""}">${l}</button>`).join("")}</div>
      <p class="muted">${t("partyHint")}</p>
    </div>
    ${q ? `
    <div class="card"><h2>📊 ${esc(S.pq)} — ${t("piecesTotal")}</h2>
      <div class="stats">${GROUPS.map((g) => `<div class="stat"><div class="v">${N(tot[g].pcs)}</div>
        <div class="k"><b>${groupName(g)}</b> · ${N(tot[g].rolls)} ${t("rollsWord")}</div></div>`).join("")}</div>
      <p class="muted">${t("entriesCount")}: ${N(rows.length)}</p>
    </div>
    <div class="card"><h2>🧾 ${t("consumption")}</h2>
      ${consList.length ? `<div class="scroll"><table class="tbl"><thead><tr><th></th><th>${t("size")}</th><th class="n">${t("rolls")}</th><th class="n">${t("pieces")}</th></tr></thead><tbody>
        ${consList.map((c) => `<tr><td>${groupName(c.g)}</td><td class="num">${esc(c.label)}</td><td class="n">${N(c.rolls)}</td><td class="n"><b>${N(c.pcs)}</b></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="muted">${t("noEntries")}</p>`}
    </div>
    <div class="card"><h2>📝 ${t("narration")}</h2>
      ${rows.length ? `<div class="scroll"><table class="tbl reg"><thead><tr><th>${t("date")}</th><th></th><th>${t("colCut")}</th><th class="n">${t("pieces")}</th></tr></thead><tbody>
        ${rows.map((r) => `<tr data-edit-prod="${r.id}"><td class="num">${d2(r.entry_date)}</td><td><span class="badge">${groupName(groupOf(r))}</span></td>
          <td>${esc(cutText(r))}</td><td class="n"><b>${N(r.pieces)}</b></td></tr>`).join("")}
      </tbody></table></div>${isOwner() ? `<p class="muted">${t("tapEdit")}</p>` : ""}` : `<p class="muted">${t("noEntries")}</p>`}
    </div>` : ""}`;
  const inp = $("#p_q");
  const go = () => { S.pq = inp.value; refresh(); };
  $("#p_go").onclick = go;
  inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
  $$("[data-pq]", el).forEach((x) => (x.onclick = () => { S.pq = x.dataset.pq; refresh(); }));
  $$("[data-pr]", el).forEach((x) => (x.onclick = () => { S.pRange = x.dataset.pr; refresh(); }));
  if (isOwner()) $$("tr[data-edit-prod]", el).forEach((tr) => (tr.onclick = () => editProd(pe.find((r) => r.id == tr.dataset.editProd))));
};

/* ---------------- REGISTER (same pattern as the paper stock book) ---------------- */
const bookOf = (specId) => {
  const sp = specById(specId);
  if (!sp) return "pvc";
  if (matKey(sp.material_id) === "frosty") return "frosty";
  return /^(9|10)\//.test(sp.spec) ? "patti" : "pvc";
};
function cutText(r, en) {
  const sp = specById(r.roll_spec_id), item = S.m.items.find((i) => i.id === r.cut_item_id);
  const tr = (w) => (en ? { sealer: "Sealer", thappa: "Thappa", patti: "Patti", palla: "Palla" }[w] : t(w));
  const what = item?.size_label || r.size_label || (r.work_type ? tr(r.work_type) : "");
  const party = partyName(r.party_id);
  return `${fmt(r.rolls_used)} Roll ${what}${party ? " " + party : ""}${r.note ? " (" + r.note + ")" : ""}`;
}
const BOOKS = ["frosty", "pvc", "patti"];
const BOOK_EN = { frosty: "Frosty", pvc: "PVC", patti: "Patti (9 rolls)" };
async function loadBooks(a, b) {
  const [rep, si, pe] = await Promise.all([
    sb.rpc("period_report", { p_start: a, p_end: b }),
    sb.from("stock_in").select("*").gte("entry_date", a).lte("entry_date", b).neq("status", "needs_review"),
    sb.from("production_entries").select("*").gte("entry_date", a).lte("entry_date", b),
  ]);
  for (const x of [rep, si, pe]) if (x.error) throw x.error;
  const findSpec = (mat, spec) => S.m.specs.find((x) => x.spec === spec && matById(x.material_id)?.name === mat);
  const books = {};
  BOOKS.forEach((k) => (books[k] = { opening: 0, rows: [], inSum: 0, cutSum: 0, pcs: 0, byType: {} }));
  (rep.data.specs || []).forEach((r) => { const x = findSpec(r.material, r.spec); if (x) books[bookOf(x.id)].opening += Number(r.opening); });
  const all = [
    ...si.data.filter((r) => r.roll_spec_id).map((r) => ({ kind: "in", date: r.entry_date, ts: r.created_at, r })),
    ...pe.data.map((r) => ({ kind: "cut", date: r.entry_date, ts: r.created_at, r })),
  ].sort((x, y) => x.date.localeCompare(y.date) || String(x.ts).localeCompare(String(y.ts)));
  const run = {}; BOOKS.forEach((k) => (run[k] = books[k].opening));
  all.forEach((x) => {
    const k = bookOf(x.r.roll_spec_id), bk = books[k];
    if (x.kind === "in") {
      run[k] += Number(x.r.rolls); bk.inSum += Number(x.r.rolls);
      bk.rows.push({ ...x, inRolls: Number(x.r.rolls), rem: run[k] });
    } else {
      run[k] -= Number(x.r.rolls_used); bk.cutSum += Number(x.r.rolls_used); bk.pcs += Number(x.r.pieces);
      const w = x.r.work_type || "other"; bk.byType[w] = (bk.byType[w] || 0) + Number(x.r.pieces);
      bk.rows.push({ ...x, pcs: Number(x.r.pieces), total: bk.pcs, rem: run[k] });
    }
  });
  BOOKS.forEach((k) => (books[k].closing = run[k]));
  return { books, si: si.data, pe: pe.data };
}
function booksSummaryHTML(books) {
  return `<div class="scroll"><table class="tbl"><thead><tr><th></th><th class="n">${t("openingStock")}</th><th class="n">${t("colIn")}</th>
      <th class="n">${t("used")}</th><th class="n">${t("colRem")}</th><th class="n">${t("colTotal")}</th></tr></thead><tbody>
    ${BOOKS.map((k) => `<tr><td><b>${t("book" + k[0].toUpperCase() + k.slice(1))}</b></td><td class="n">${N(books[k].opening)}</td>
      <td class="n">${N(books[k].inSum)}</td><td class="n">${N(books[k].cutSum)}</td><td class="n"><b>${N(books[k].closing)}</b></td><td class="n"><b>${N(books[k].pcs)}</b></td></tr>`).join("")}
  </tbody></table></div>`;
}
VIEWS.register = async (el) => {
  S.regBook ||= "frosty";
  S.regMonth ||= thisMonth();
  const [a, b] = monthRange(S.regMonth);
  const [low, data, push] = await Promise.all([lowBannerHTML(), loadBooks(a, b), pushCardHTML()]);
  const bk = data.books[S.regBook];
  const d2 = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
  const body = bk.rows.map((x) => x.kind === "in"
    ? `<tr class="reg-in" data-si="${x.r.id}"><td class="num">${d2(x.date)}</td><td class="n"><b>+${N(x.inRolls)}</b></td>
        <td><span class="num">${esc(specDisp(specById(x.r.roll_spec_id)))}</span>${x.r.party_name ? " (" + esc(x.r.party_name) + ")" : ""}</td>
        <td class="n">—</td><td class="n">—</td><td class="n"><b>${N(x.rem)}</b></td></tr>`
    : `<tr data-edit-prod="${x.r.id}"><td class="num">${d2(x.date)}</td><td></td><td>${esc(cutText(x.r))}</td>
        <td class="n">${N(x.pcs)}</td><td class="n">${N(x.total)}</td><td class="n"><b>${N(x.rem)}</b></td></tr>`).join("");
  el.innerHTML = `${low}
    <div class="card">
      <div class="row"><label class="f"><span>${t("month")}</span><input type="month" id="rg_month" value="${S.regMonth}" max="${thisMonth()}"></label></div>
      <h2>📊 ${monthName(S.regMonth)}</h2>
      <div class="stats">${BOOKS.map((k) => `<div class="stat"><div class="v">${N(data.books[k].pcs)}</div>
        <div class="k">${t("book" + k[0].toUpperCase() + k.slice(1))} ${t("pcs")} · ${t("colRem")}: ${N(data.books[k].closing)}</div></div>`).join("")}</div>
    </div>
    <div class="card">
      <div class="tabs">${BOOKS.map((k) => `<button data-b="${k}" class="${S.regBook === k ? "on" : ""}">${t("book" + k[0].toUpperCase() + k.slice(1))}</button>`).join("")}</div>
      <div class="scroll"><table class="tbl reg">
        <thead><tr><th>${t("date")}</th><th class="n">${t("colIn")}</th><th>${t("colCut")}</th><th class="n">${t("colDaily")}</th><th class="n">${t("colTotal")}</th><th class="n">${t("colRem")}</th></tr></thead>
        <tbody>
          <tr class="reg-open"><td class="num">${d2(a)}</td><td></td><td><b>${t("openingStock")}</b></td><td></td><td></td><td class="n"><b>${N(bk.opening)}</b></td></tr>
          ${body || `<tr><td colspan="6" class="muted">${t("noEntries")}</td></tr>`}
          <tr class="reg-total"><td></td><td class="n"><b>+${N(bk.inSum)}</b></td><td><b>${t("monthEnd")}: ${N(bk.cutSum)} ${t("rollsWord")}</b></td><td></td>
            <td class="n"><b>${N(bk.pcs)}</b></td><td class="n"><b>${N(bk.closing)}</b></td></tr>
        </tbody></table></div>
      ${Object.keys(bk.byType).length > 1 ? `<div class="stats" style="margin-top:12px">${Object.entries(bk.byType).map(([k, v]) =>
        `<div class="stat"><div class="v">${N(v)}</div><div class="k">${k === "other" ? t("manual") : t(k)} ${t("pcs")}</div></div>`).join("")}</div>` : ""}
      ${isOwner() ? `<p class="muted">${t("tapEdit")}</p>` : ""}
    </div>
    ${push ? `<div class="card">${push}</div>` : ""}`;
  $$(".tabs button", el).forEach((x) => (x.onclick = () => { S.regBook = x.dataset.b; refresh(); }));
  $("#rg_month").onchange = (e) => { if (e.target.value) { S.regMonth = e.target.value; refresh(); } };
  bindPushBtn();
  if (isOwner()) {
    $$("tr[data-edit-prod]", el).forEach((tr) => (tr.onclick = () => editProd(data.pe.find((r) => r.id == tr.dataset.editProd))));
    $$("tr[data-si]", el).forEach((tr) => (tr.onclick = () => editStockIn(data.si.find((r) => r.id == tr.dataset.si))));
  }
};

/* ---------------- FINISHED BAGS (simple: by type, no party) ---------------- */
const tLabel = (w) => t(w) + (w === "patti" ? "" : " " + t("bags").toLowerCase());
function bagTableHTML(rows) {
  const bagRows = rows.filter((r) => r.work_type !== "patti");
  const sum = (k) => bagRows.reduce((a, r) => a + Number(r[k] || 0), 0);
  return `<div class="scroll"><table class="tbl"><thead><tr><th>${t("type")}</th>
      <th class="n">${t("frostyPcs")}</th><th class="n">${t("pvcPcs")}</th>
      <th class="n">${t("bagOpening")}</th><th class="n">${t("bagsMade")}</th>
      <th class="n">${t("bagsOut")}</th><th class="n">${t("inHand")}</th></tr></thead><tbody>
    ${rows.map((r) => `<tr><td><b>${tLabel(r.work_type)}</b></td>
      <td class="n">${r.work_type === "patti" ? "—" : N(r.frosty_pcs)}</td><td class="n">${N(r.pvc_pcs)}</td>
      <td class="n">${N(Number(r.opening) + Number(r.added))}</td><td class="n">${N(r.made)}</td>
      <td class="n">${N(r.out)}</td><td class="n"><b>${N(r.closing)}</b></td></tr>`).join("")}
    ${bagRows.length > 1 ? `<tr><td><b>${t("grandTotal")} (${t("bags")})</b></td><td></td><td></td>
      <td class="n"><b>${N(sum("opening") + sum("added"))}</b></td><td class="n"><b>${N(sum("made"))}</b></td>
      <td class="n"><b>${N(sum("out"))}</b></td><td class="n"><b>${N(sum("closing"))}</b></td></tr>` : ""}
    </tbody></table></div>`;
}
function extraHTML(rows) {
  const ex = rows.filter((r) => r.work_type !== "patti" && (Number(r.extra_pvc) > 0 || Number(r.extra_frosty) > 0));
  if (!ex.length) return "";
  return `<h3>🧩 ${t("extraPcs")}</h3>${ex.map((r) => `<div class="list-item"><div class="grow"><div class="t">${tLabel(r.work_type)}</div>
    <div class="muted">${Number(r.extra_pvc) > 0 ? `PVC +${N(r.extra_pvc)} ${t("pcs")} — ${t("needFrosty")}` : ""}${Number(r.extra_frosty) > 0 ? `Frosty +${N(r.extra_frosty)} ${t("pcs")} — ${t("needPvc")}` : ""}</div></div></div>`).join("")}`;
}
function bagHomeCard(rows) {
  if (!rows.length) return "";
  return `<div class="card"><h2>🛍️ ${t("bagsInHand")}</h2>
    <div class="stats">${rows.map((r) => `<div class="stat"><div class="v">${N(r.closing)}</div><div class="k">${tLabel(r.work_type)}</div></div>`).join("")}</div>
    <p style="margin:10px 0 0"><button class="link" id="goBags">${t("open")} →</button></p></div>`;
}
function bagForm(prefix, title) {
  return `<div class="card"><h2>${title}</h2>
    ${dateInput(prefix + "_date")}
    <div class="row">
      <label class="f"><span>${t("type")}</span><select id="${prefix}_wt"><option value="sealer">${t("sealer")}</option><option value="thappa">${t("thappa")}</option><option value="patti">${t("patti")}</option><option value="palla">${t("palla")}</option></select></label>
      <label class="f"><span>${t("qty")}</span><input id="${prefix}_qty" type="number" inputmode="numeric" min="1" step="any"></label>
    </div>
    <label class="f"><span>${t("party")} / ${t("note")} ${t("optional")}</span><input id="${prefix}_note"></label>
    <button class="btn block" id="${prefix}_save">${t("save")}</button></div>`;
}
VIEWS.bags = async (el) => {
  const [a, b] = [thisMonth() + "-01", today()];
  const [bg, mv] = await Promise.all([
    sb.rpc("bag_report", { p_start: a, p_end: b }),
    sb.from("bag_moves").select("*").gte("entry_date", a).order("entry_date", { ascending: false }).order("created_at", { ascending: false }),
  ]);
  if (bg.error) throw bg.error;
  const rows = bg.data || [];
  el.innerHTML = `
    <div class="card"><h2>🛍️ ${t("bagsInHand")} <span class="muted num">${monthName(thisMonth())}</span></h2>
      ${rows.length ? bagTableHTML(rows) : `<p class="muted">${t("noEntries")}</p>`}
      <p class="muted">${t("bagHelp")}</p>
      ${extraHTML(rows)}
    </div>
    ${bagForm("bo", "📤 " + t("addOut"))}
    ${bagForm("bp", "📦 " + t("addOpening"))}
    <div class="card"><h2>🗂️ ${t("recentMoves")}</h2>
      ${(mv.data || []).map((m) => `<div class="list-item"><div class="grow">
        <div class="t">${m.kind === "out" ? "📤 " + t("bagsOut") : "📦 " + t("bagOpening")} · ${m.party_id ? esc(partyName(m.party_id)) + " · " : ""}${t(m.work_type)}</div>
        <div class="muted"><b>${N(m.qty)}</b> · <span class="num">${esc(m.entry_date)}</span>${m.note ? " · " + esc(m.note) : ""}</div></div>
        ${isOwner() ? `<button class="btn sm bad" data-delbag="${m.id}">${t("delete")}</button>` : ""}</div>`).join("") || `<p class="muted">${t("noEntries")}</p>`}
    </div>`;
  const save = async (prefix, kind) => {
    const wt = $(`#${prefix}_wt`).value, party = null, qty = numOrNull($(`#${prefix}_qty`).value);
    if (!(qty > 0)) return toast(t("required"), "bad");
    const btn = $(`#${prefix}_save`); busy(btn, true);
    const { error } = await sb.from("bag_moves").insert({ entry_date: readDate(prefix + "_date"), party_id: party,
      work_type: wt, kind, qty, note: $(`#${prefix}_note`).value.trim() || null });
    busy(btn, false);
    if (error) return fail(error);
    toast(t("saved"), "ok"); refresh();
  };
  $("#bo_save").onclick = () => save("bo", "out");
  $("#bp_save").onclick = () => save("bp", "opening");
  $$("[data-delbag]", el).forEach((x) => (x.onclick = async () => {
    if (!confirm(t("confirmDelete"))) return;
    const { error } = await sb.from("bag_moves").delete().eq("id", Number(x.dataset.delbag));
    if (error) return fail(error);
    refresh();
  }));
};

/* ---------------- RECORDS (all entries by month) ---------------- */
VIEWS.entries = async (el) => {
  if (!S.recFrom) { const [m1, m2] = monthRange(thisMonth()); S.recFrom = m1; S.recTo = today(); }
  const a = S.recFrom, b = S.recTo || S.recFrom;
  const q = S.recTab === "prod"
    ? sb.from("production_entries").select("*").gte("entry_date", a).lte("entry_date", b).order("entry_date", { ascending: false }).order("created_at", { ascending: false })
    : sb.from("stock_in").select("*").gte("entry_date", a).lte("entry_date", b).order("entry_date", { ascending: false }).order("created_at", { ascending: false });
  const { data, error } = await q;
  if (error) throw error;
  const sumR = data.reduce((s, r) => s + Number((S.recTab === "prod" ? r.rolls_used : r.rolls) || 0), 0);
  const sumP = S.recTab === "prod" ? data.reduce((s, r) => s + Number(r.pieces || 0), 0) : 0;
  el.innerHTML = `<div class="card">
      <h2>🔎 ${t("searchDates")}</h2>
      <div class="row">
        <label class="f"><span>${t("fromDate")}</span><input type="date" id="r_from" value="${a}" max="${today()}"></label>
        <label class="f"><span>${t("toDate")}</span><input type="date" id="r_to" value="${b}" max="${today()}"></label>
      </div>
      <div class="chips">
        <button class="chip" data-rq="today">${t("todayBtn")}</button>
        <button class="chip" data-rq="yesterday">${t("yesterdayBtn")}</button>
        <button class="chip" data-rq="month">${t("thisMonthBtn")}</button>
        <button class="chip" data-rq="last">${t("lastMonthBtn")}</button>
      </div>
      <div class="tabs"><button data-t="prod" class="${S.recTab === "prod" ? "on" : ""}">${t("production")}</button>
        <button data-t="si" class="${S.recTab === "si" ? "on" : ""}">${t("stockin")}</button></div>
      <p class="muted">${t("entriesCount")}: ${N(data.length)} · ${t("rolls")}: ${N(sumR)} ${S.recTab === "prod" ? `· ${t("pieces")}: ${N(sumP)}` : ""}</p>
      <div id="rlist">${data.map((r) => (S.recTab === "prod" ? prodLine(r) : siLine(r))).join("") || `<p class="muted">${t("noEntries")}</p>`}</div>
    </div>`;
  const setRange = (f, to) => { S.recFrom = f; S.recTo = to < f ? f : to; refresh(); };
  $("#r_from").onchange = (e) => { if (e.target.value) setRange(e.target.value, $("#r_to").value || e.target.value); };
  $("#r_to").onchange = (e) => { if (e.target.value) setRange($("#r_from").value || e.target.value, e.target.value); };
  $$("[data-rq]", el).forEach((x) => (x.onclick = () => {
    const td = today();
    const yd = new Date(Date.now() - 864e5).toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
    if (x.dataset.rq === "today") setRange(td, td);
    if (x.dataset.rq === "yesterday") setRange(yd, yd);
    if (x.dataset.rq === "month") setRange(monthRange(thisMonth())[0], td);
    if (x.dataset.rq === "last") { const [m1, m2] = monthRange(prevMonth(thisMonth())); setRange(m1, m2); }
  }));
  $$(".tabs button", el).forEach((x) => (x.onclick = () => { S.recTab = x.dataset.t; refresh(); }));
  bindProdEdit(el, data);
  $$("[data-si]", el).forEach((x) => (x.onclick = () => editStockIn(data.find((r) => r.id == x.dataset.si))));
};

/* ---------------- REPORTS / CLOSING ---------------- */
function reportTablesHTML(d) {
  const specs = d.specs || [];
  return `
    <h3>📦 ${t("rollsRemaining")}</h3>
    <div class="scroll"><table class="tbl"><thead><tr><th>${t("material")}</th><th>${t("roll")}</th>
      <th class="n">${t("opening")}</th><th class="n">${t("received")}</th><th class="n">${t("used")}</th><th class="n">${t("closing")}</th></tr></thead>
      <tbody>${specs.map((r) => `<tr><td>${esc(r.material)}</td><td class="num">${esc(r.spec)}</td><td class="n">${N(r.opening)}</td>
        <td class="n">${N(r.received)}</td><td class="n">${N(r.used)}</td><td class="n"><b>${N(r.closing)}</b></td></tr>`).join("")
        || `<tr><td colspan="6" class="muted">${t("noEntries")}</td></tr>`}</tbody></table></div>
    <h3>✂️ ${t("pieces")}</h3>
    <div class="stats">${(d.pieces_by_material || []).map((r) => `<div class="stat"><div class="v">${N(r.pieces)}</div><div class="k">${esc(r.material)}</div></div>`).join("")}
      <div class="stat"><div class="v">${N((d.pieces_by_material || []).reduce((s, r) => s + Number(r.pieces || 0), 0))}</div><div class="k">${t("total")}</div></div></div>
    ${(d.bags || []).length ? `<h3>🛍️ ${t("bags")}</h3>${bagTableHTML(d.bags)}` : ""}
    <p class="muted">${t("cf")}</p>`;
}

VIEWS.reports = async (el) => {
  const [stock, saved] = await Promise.all([
    sb.rpc("stock_list"),
    sb.from("month_closings").select("id, period, kind, pdf_path, created_at").order("period", { ascending: false }),
  ]);
  if (saved.error) throw saved.error;
  const dayOfMonth = Number(today().slice(8, 10));
  const defMonth = dayOfMonth <= 7 ? prevMonth(thisMonth()) : thisMonth();
  el.innerHTML = `
    <div class="card"><h2>📦 ${t("liveStock")}</h2>
      <div class="scroll"><table class="tbl"><thead><tr><th>${t("material")}</th><th>${t("roll")}</th><th class="n">${t("received")}</th><th class="n">${t("used")}</th><th class="n">${t("rollsRemaining")}</th></tr></thead>
      <tbody>${(stock.data || []).map((r) => `<tr class="${Number(r.balance) <= Number(r.low_limit) ? "low" : ""}"><td>${esc(S.lang === "ur" && r.material_ur ? r.material_ur : r.material)}</td>
        <td>${esc(specText(r.material, r.spec))}</td><td class="n">${N(r.received)}</td><td class="n">${N(r.used)}</td><td class="n"><b>${N(r.balance)}</b></td></tr>`).join("")}</tbody></table></div>
    </div>
    <div class="card"><h2>🗓️ ${t("closeMonth")}</h2>
      <div class="row"><label class="f"><span>${t("month")}</span><input type="month" id="c_month" value="${defMonth}" max="${thisMonth()}"></label>
        <button class="btn light" id="c_prev" style="flex:0 0 auto;align-self:end;margin-bottom:12px">${t("preview")}</button></div>
      <div id="c_out"></div>
    </div>
    <div class="card"><h2>📅 ${t("yearReport")}</h2>
      <div class="row"><label class="f"><span>${t("year")}</span><input type="number" id="y_year" value="${today().slice(0, 4)}" min="2024" max="2100"></label>
        <button class="btn light" id="y_prev" style="flex:0 0 auto;align-self:end;margin-bottom:12px">${t("preview")}</button></div>
      <div id="y_out"></div>
    </div>
    <div class="card"><h2>📄 ${t("savedReports")}</h2>
      ${saved.data.map((r) => `<div class="list-item"><div class="grow"><div class="t">${r.kind === "year" ? "📅" : "🗓️"} ${esc(r.kind === "year" ? r.period : monthName(r.period))}</div>
        <div class="muted num">${esc(new Date(r.created_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi" }))}</div></div>
        <button class="btn sm light" data-view="${r.id}">${t("view")}</button>
        ${isOwner() ? `<button class="btn sm bad" data-delr="${r.id}">${t("delete")}</button>` : ""}</div>`).join("") || `<p class="muted">${t("noReports")}</p>`}
    </div>`;

  const closedSet = new Set(saved.data.map((r) => r.period));
  const preview = async (kind) => {
    const period = kind === "year" ? String($("#y_year").value) : $("#c_month").value;
    if (!period) return;
    const [a, b] = kind === "year" ? [`${period}-01-01`, `${period}-12-31`] : monthRange(period);
    const out = $(kind === "year" ? "#y_out" : "#c_out");
    out.innerHTML = `<p class="muted">…</p>`;
    let bk;
    try { bk = await loadBooks(a, b); } catch (e) { out.innerHTML = ""; return fail(e); }
    const data = { start: a, end: b, summary: Object.fromEntries(BOOKS.map((k) => [k, {
      opening: bk.books[k].opening, in: bk.books[k].inSum, used: bk.books[k].cutSum, closing: bk.books[k].closing, pieces: bk.books[k].pcs }])) };
    const done = closedSet.has(period);
    out.innerHTML = booksSummaryHTML(bk.books) + `<p class="muted">${t("cf")}</p>` +
      (done ? `<div class="info">${t("alreadyClosed")}</div>` : `<button class="btn block" id="${kind}_save">${t("closeSave")}</button>`);
    const sv = $(`#${kind}_save`);
    if (sv) sv.onclick = async () => {
      busy(sv, true);
      try {
        const label = kind === "year" ? period : monthName(period);
        const blob = makePdf(kind, label, a, b, bk.books);
        const path = `${kind}-${period}.pdf`;
        const up = await sb.storage.from("reports").upload(path, blob, { contentType: "application/pdf", upsert: true });
        if (up.error) throw up.error;
        const { error: e2 } = await sb.from("month_closings").insert({ period, kind, data, pdf_path: path });
        if (e2) throw e2;
        toast(t("reportSaved"), "ok");
        openPdfBlob(blob, `RollStock-${period}.pdf`);
        refresh();
      } catch (e) { busy(sv, false); fail(e); }
    };
  };
  $("#c_prev").onclick = () => preview("month");
  $("#y_prev").onclick = () => preview("year");
  $$("[data-view]", el).forEach((b) => (b.onclick = async () => {
    const r = saved.data.find((x) => x.id == b.dataset.view);
    const { data, error } = await sb.storage.from("reports").createSignedUrl(r.pdf_path, 600);
    if (error) return fail(error);
    window.open(data.signedUrl, "_blank");
  }));
  $$("[data-delr]", el).forEach((b) => (b.onclick = async () => {
    if (!confirm(t("confirmDelete"))) return;
    const r = saved.data.find((x) => x.id == b.dataset.delr);
    if (r.pdf_path) await sb.storage.from("reports").remove([r.pdf_path]);
    const { error } = await sb.from("month_closings").delete().eq("id", r.id);
    if (error) return fail(error);
    refresh();
  }));
};

function openPdfBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function makePdf(kind, label, start, end, books, extra) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const f = (n) => Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const brand = [15, 76, 92];
  const d2 = (d) => `${d.slice(8, 10)}/${d.slice(5, 7)}/${d.slice(2, 4)}`;

  doc.setFillColor(...brand); doc.rect(0, 0, W, 74, "F");
  doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(18);
  doc.text(`${C.BUSINESS_NAME} - Roll Stock`, 40, 34);
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  doc.text(`${kind === "year" ? "Year-end closing" : "Month closing"}: ${label}    (${d2(start)} to ${d2(end)})`, 40, 56);
  doc.setTextColor(30);

  if (!extra) {
    const pes = []; BOOKS.forEach((k) => books[k].rows.forEach((x) => { if (x.kind === "cut") pes.push(x.r); }));
    extra = monthTotals(pes);
  }
  // 1. Pieces made
  const gp = GROUPS.reduce((a, g) => a + extra.tot[g].pcs, 0);
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text("1. Pieces made", 40, 100);
  doc.autoTable({
    startY: 108, head: [["", "Rolls used", "Pieces made"]],
    body: GROUPS.map((g) => [GROUP_EN[g], f(extra.tot[g].rolls), f(extra.tot[g].pcs)]),
    theme: "grid", headStyles: { fillColor: brand }, styles: { fontSize: 11, cellPadding: 6 },
    columnStyles: { 1: { halign: "right" }, 2: { halign: "right", fontStyle: "bold" } },
  });
  // 2. Consumption
  let yc = doc.lastAutoTable.finalY + 26;
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text("2. Consumption (rolls used per size)", 40, yc);
  doc.autoTable({
    startY: yc + 8, head: [["", "Size", "Pcs per roll", "Rolls", "Pieces"]],
    body: extra.consList.length ? extra.consList.map((c) => [GROUP_EN[c.g], c.label, c.ppr ? f(c.ppr) : "-", f(c.rolls), f(c.pcs)]) : [["-", "-", "-", "0", "0"]],
    theme: "grid", headStyles: { fillColor: brand }, styles: { fontSize: 10, cellPadding: 5 },
    columnStyles: { 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right", fontStyle: "bold" } },
  });
  // 3. Rolls
  let ys = doc.lastAutoTable.finalY + 26;
  if (ys > 700) { doc.addPage(); ys = 50; }
  const grand = BOOKS.reduce((a, k) => a + books[k].pcs, 0);
  doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text("3. Rolls", 40, ys);
  doc.autoTable({
    startY: ys + 8, head: [["", "Stock in hand", "In", "Used", "Remaining rolls (c/f)", "Total pcs"]],
    body: BOOKS.map((k) => [BOOK_EN[k], f(books[k].opening), f(books[k].inSum), f(books[k].cutSum), f(books[k].closing), f(books[k].pcs)]),
    theme: "grid", headStyles: { fillColor: brand }, styles: { fontSize: 10, cellPadding: 5 },
    columnStyles: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right", fontStyle: "bold" }, 5: { halign: "right", fontStyle: "bold" } },
  });

  // Month-wise totals (year report)
  if (extra.monthly && extra.monthly.length) {
    let ym = doc.lastAutoTable.finalY + 26;
    if (ym > 700) { doc.addPage(); ym = 50; }
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text("4. Month-wise totals", 40, ym);
    doc.autoTable({
      startY: ym + 8, head: [["Month", ...GROUPS.map((g) => GROUP_EN[g] + " pcs (rolls)")]],
      body: extra.monthly.map((r) => [monthName(r.m), ...GROUPS.map((g) => `${f(r[g].pcs)} (${f(r[g].rolls)})`)]),
      theme: "grid", headStyles: { fillColor: brand }, styles: { fontSize: 10, cellPadding: 5 },
      columnStyles: { 1: { halign: "right" }, 2: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" } },
    });
  }
  // Date-wise narration
  if (extra.narr && extra.narr.length) {
    let yn = doc.lastAutoTable.finalY + 26;
    if (yn > 700) { doc.addPage(); yn = 50; }
    doc.setFont("helvetica", "bold"); doc.setFontSize(13);
    doc.text(`${extra.monthly && extra.monthly.length ? "5" : "4"}. Date-wise narration`, 40, yn);
    const body = []; let curM = "", curD = "";
    extra.narr.forEach((x) => {
      const mo = x.date.slice(0, 7);
      if (kind === "year" && mo !== curM) { curM = mo; curD = ""; body.push([{ content: monthName(mo), colSpan: 5, styles: { fontStyle: "bold", fillColor: [231, 240, 242], textColor: brand } }]); }
      body.push([x.date !== curD ? d2(x.date) : "", x.kind === "in" ? "In" : GROUP_EN[x.g], x.en, x.kind === "in" ? "+" + f(x.rolls) : f(x.rolls), x.kind === "in" ? "-" : f(x.pcs)]);
      curD = x.date;
    });
    doc.autoTable({
      startY: yn + 8, head: [["Date", "", "Entry", "Rolls", "Pieces"]], body,
      theme: "grid", headStyles: { fillColor: brand }, styles: { fontSize: 9, cellPadding: 4 },
      columnStyles: { 0: { cellWidth: 58 }, 1: { cellWidth: 46 }, 3: { halign: "right", cellWidth: 46 }, 4: { halign: "right", cellWidth: 60, fontStyle: "bold" } },
    });
  }

  // One register per book — same as the paper book (month report only; the year uses the narration above)
  if (kind !== "year") BOOKS.forEach((k) => {
    const bk = books[k];
    if (!bk.rows.length && !bk.opening) return;
    let y = doc.lastAutoTable.finalY + 28;
    if (y > 720) { doc.addPage(); y = 50; }
    doc.setFont("helvetica", "bold"); doc.setFontSize(13); doc.text(`${BOOK_EN[k]} Stock`, 40, y);
    doc.autoTable({
      startY: y + 8, head: [["Date", "In", "Daily cutting", "Daily pcs", "Total pcs", "Remaining rolls"]],
      body: [
        [d2(start), "", { content: "Stock in hand", styles: { fontStyle: "bold" } }, "", "", { content: f(bk.opening), styles: { fontStyle: "bold" } }],
        ...bk.rows.map((x) => x.kind === "in"
          ? [d2(x.date), "+" + f(x.inRolls), specDisp(specById(x.r.roll_spec_id)) + (x.r.party_name ? ` (${x.r.party_name})` : ""), "-", "-", f(x.rem)]
          : [d2(x.date), "", cutText(x.r, true), f(x.pcs), f(x.total), f(x.rem)]),
        [{ content: `Month end: ${f(bk.cutSum)} rolls used`, colSpan: 2, styles: { fontStyle: "bold" } }, "",
          "", { content: f(bk.pcs), styles: { fontStyle: "bold" } }, { content: f(bk.closing), styles: { fontStyle: "bold" } }],
      ],
      theme: "grid", headStyles: { fillColor: brand }, styles: { fontSize: 9, cellPadding: 4 },
      columnStyles: { 1: { halign: "right" }, 3: { halign: "right" }, 4: { halign: "right" }, 5: { halign: "right", fontStyle: "bold" } },
    });
  });

  let y = doc.lastAutoTable.finalY + 22;
  if (y > 770) { doc.addPage(); y = 50; }
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.setTextColor(80);
  doc.text("Remaining rolls carry forward as next month's stock in hand.", 40, y);
  doc.text(`Closed by: ${S.profile.full_name || S.profile.email}   |   ${new Date().toLocaleString("en-GB", { timeZone: "Asia/Karachi" })}`, 40, y + 16);
  return doc.output("blob");
}

/* ---------------- SETUP (owners) ---------------- */
VIEWS.setup = async (el) => {
  await loadMasters();
  const specRows = S.m.specs.slice().sort((a, b) => (matById(a.material_id)?.sort ?? 0) - (matById(b.material_id)?.sort ?? 0) || a.spec.localeCompare(b.spec));
  const items = S.m.items.slice().sort((a, b) => a.material_id - b.material_id || a.roll_spec_id - b.roll_spec_id || a.work_type.localeCompare(b.work_type) || partyName(a.party_id).localeCompare(partyName(b.party_id)) || a.size_label.localeCompare(b.size_label, undefined, { numeric: true }));
  const tog = (tbl, r) => `<button class="btn sm light" data-tog="${tbl}:${r.id}:${r.active ? 0 : 1}">${r.active ? t("hide") : t("show")}</button>`;
  el.innerHTML = `
    <div class="card"><h2>🧻 ${t("rollSpecs")}</h2>
      <div class="scroll"><table class="tbl"><thead><tr><th>${t("material")}</th><th>${t("roll")}</th><th>${t("lowLimit")}</th><th></th></tr></thead><tbody>
      ${specRows.map((s) => `<tr><td>${esc(matName(s.material_id))} ${s.active ? "" : `<span class="badge">${t("hiddenTag")}</span>`}</td><td class="num">${esc(s.spec)}</td>
        <td style="width:90px"><input type="number" min="0" step="any" value="${s.low_limit}" data-limit="${s.id}" style="padding:6px 8px"></td><td class="right">${tog("roll_specs", s)}</td></tr>`).join("")}
      </tbody></table></div>
      <h3>${t("add")}</h3>
      <div class="row">
        <select id="ns_mat">${optionList(activeMats(), null, (x) => matName(x.id))}</select>
        <input id="ns_spec" placeholder="${t("specHint")}" dir="ltr">
        <input id="ns_limit" type="number" value="10" placeholder="${t("lowLimit")}">
        <button class="btn" id="ns_add" style="flex:0 0 auto">${t("add")}</button>
      </div>
    </div>

    <div class="card"><h2>✂️ ${t("cutSizes")}</h2>
      <div class="scroll"><table class="tbl"><thead><tr><th>${t("roll")}</th><th>${t("type")}</th><th>${t("party")}</th><th>${t("size")}</th><th>${t("ppr")}</th><th></th></tr></thead><tbody>
      ${items.map((i) => `<tr><td>${specHTML(i.roll_spec_id)}</td><td>${t(i.work_type)}</td><td>${esc(partyName(i.party_id) || "—")}</td>
        <td><span class="num">${esc(i.size_label)}</span>${i.note ? `<div class="muted">${esc(i.note)}</div>` : ""}${i.active ? "" : ` <span class="badge">${t("hiddenTag")}</span>`}</td>
        <td style="width:100px"><input type="number" min="1" step="any" value="${i.pieces_per_roll}" data-ppr="${i.id}" style="padding:6px 8px"></td>
        <td class="right"><button class="btn sm light" data-editname="${i.id}">✏️</button> ${tog("cut_items", i)}</td></tr>`).join("")}
      </tbody></table></div>
      <h3>${t("add")}</h3>
      ${specPickers("ni")}
      <div class="row">
        <label class="f"><span>${t("type")}</span><select id="ni_wt"><option value="thappa">${t("thappa")}</option><option value="sealer">${t("sealer")}</option><option value="patti">${t("patti")}</option><option value="palla">${t("palla")}</option></select></label>
        <label class="f"><span>${t("party")}</span><select id="ni_party">${optionList(S.m.parties.filter((p) => p.active), null, (p) => p.name)}</select></label>
      </div>
      <label class="f"><span>${t("size")}</span><input id="ni_size" placeholder="10.50 x 12" dir="ltr"></label>
      <div class="row">
        <label class="f"><span>${t("ppr")}</span><input id="ni_ppr" type="number" min="1" step="any"></label>
        <label class="f"><span>${t("note")} ${t("optional")}</span><input id="ni_note"></label>
      </div>
      <button class="btn block" id="ni_add">${t("add")}</button>
    </div>

    <div class="card"><h2>🤝 ${t("parties")}</h2>
      ${S.m.parties.map((p) => `<div class="list-item"><div class="grow t">${esc(p.name)} ${p.active ? "" : `<span class="badge">${t("hiddenTag")}</span>`}</div>${tog("parties", p)}</div>`).join("")}
      <div class="row" style="margin-top:10px"><input id="np_name" placeholder="${t("name")}"><button class="btn" id="np_add" style="flex:0 0 auto">${t("add")}</button></div>
    </div>

    <div class="card"><h2>🧱 ${t("materials")}</h2>
      ${S.m.materials.map((m) => `<div class="list-item"><div class="grow t">${esc(m.name)} <span class="muted">${esc(m.name_ur || "")}</span> ${m.active ? "" : `<span class="badge">${t("hiddenTag")}</span>`}</div>${tog("materials", m)}</div>`).join("")}
      <div class="row" style="margin-top:10px"><input id="nm_name" placeholder="${t("name")}"><input id="nm_ur" placeholder="${t("urduName")}" dir="rtl">
        <button class="btn" id="nm_add" style="flex:0 0 auto">${t("add")}</button></div>
    </div>`;

  const done = async (res) => { if (res.error) return fail(res.error); toast(t("saved"), "ok"); await loadMasters(); refresh(); };
  bindSpecPickers(el, "ni");
  $$("[data-tog]", el).forEach((b) => (b.onclick = async () => {
    const [tbl, id, v] = b.dataset.tog.split(":");
    done(await sb.from(tbl).update({ active: v === "1" }).eq("id", Number(id)));
  }));
  $$("[data-editname]", el).forEach((b) => (b.onclick = () => {
    const it = S.m.items.find((x) => x.id == b.dataset.editname);
    const sh = openModal(`<h2>✏️ ${t("editName")}</h2>
      <label class="f"><span>${t("size")} / ${t("name")}</span><input id="en_name" value="${esc(it.size_label)}"></label>
      <label class="f"><span>${t("note")} ${t("optional")}</span><input id="en_note" value="${esc(it.note || "")}"></label>
      <label class="f"><span>${t("party")} ${t("optional")}</span><select id="en_party">${optionList(S.m.parties.filter((p) => p.active), it.party_id, (p) => p.name)}</select></label>
      <label class="f"><span>${t("ppr")}</span><input id="en_ppr" type="number" min="1" step="any" value="${it.pieces_per_roll}"></label>
      <div class="row"><button class="btn" id="en_save">${t("save")}</button><button class="btn light" id="en_cancel">${t("cancel")}</button></div>`);
    $("#en_cancel", sh).onclick = closeModal;
    $("#en_save", sh).onclick = async () => {
      const name = $("#en_name", sh).value.trim(), ppr = numOrNull($("#en_ppr", sh).value);
      if (!name || !(ppr > 0)) return toast(t("required"), "bad");
      const r = await sb.from("cut_items").update({ size_label: name, note: $("#en_note", sh).value.trim() || null,
        party_id: numOrNull($("#en_party", sh).value), pieces_per_roll: ppr }).eq("id", it.id);
      if (r.error) return fail(r.error);
      closeModal(); done(r);
    };
  }));
  $$("[data-bagpart]", el).forEach((b) => (b.onclick = async () => {
    const [id, v] = b.dataset.bagpart.split(":");
    done(await sb.from("cut_items").update({ for_bag: v === "1" }).eq("id", Number(id)));
  }));
  $$("[data-limit]", el).forEach((i) => (i.onchange = async () => {
    const v = numOrNull(i.value); if (v == null) return;
    const r = await sb.from("roll_specs").update({ low_limit: v }).eq("id", Number(i.dataset.limit));
    if (r.error) return fail(r.error); toast(t("saved"), "ok"); loadMasters();
  }));
  $$("[data-ppr]", el).forEach((i) => (i.onchange = async () => {
    const v = numOrNull(i.value); if (!(v > 0)) return;
    const r = await sb.from("cut_items").update({ pieces_per_roll: v }).eq("id", Number(i.dataset.ppr));
    if (r.error) return fail(r.error); toast(t("saved"), "ok"); loadMasters();
  }));
  $("#ns_add").onclick = async () => {
    const mat = numOrNull($("#ns_mat").value), spec = $("#ns_spec").value.replace(/\s+/g, "").trim();
    if (!mat || !/^\d+(\.\d+)?\/\d+(\.\d+)?$/.test(spec)) return toast(t("required") + " (" + t("specHint") + ")", "bad");
    done(await sb.from("roll_specs").insert({ material_id: mat, spec, low_limit: numOrNull($("#ns_limit").value) ?? 10 }));
  };
  $("#ni_add").onclick = async () => {
    const mat = numOrNull($("#ni_mat").value), spec = numOrNull($("#ni_spec").value), size = $("#ni_size").value.trim(), ppr = numOrNull($("#ni_ppr").value);
    if (!mat || !spec || !size || !(ppr > 0)) return toast(t("required"), "bad");
    done(await sb.from("cut_items").insert({ material_id: mat, roll_spec_id: spec, work_type: $("#ni_wt").value, party_id: numOrNull($("#ni_party").value), size_label: size, pieces_per_roll: ppr, note: $("#ni_note").value.trim() || null }));
  };
  $("#np_add").onclick = async () => {
    const n = $("#np_name").value.trim(); if (!n) return;
    done(await sb.from("parties").insert({ name: n }));
  };
  $("#nm_add").onclick = async () => {
    const n = $("#nm_name").value.trim(); if (!n) return;
    done(await sb.from("materials").insert({ name: n, name_ur: $("#nm_ur").value.trim() || null, sort: S.m.materials.length + 1 }));
  };
};

/* ---------------- USERS (owners) ---------------- */
const ROLES = ["owner", "accountant", "supervisor", "gate"];
VIEWS.users = async (el) => {
  const { users } = await callFn("admin-users", { action: "list" });
  el.innerHTML = `
    <div class="card"><h2>👥 ${t("users")}</h2>
      ${users.map((u) => `<div class="list-item"><div class="grow">
          <div class="t">${esc(u.full_name || "-")} ${u.active ? "" : `<span class="badge bad">${t("disabledTag")}</span>`}</div>
          <div class="muted ltr">${esc(u.email)}</div>
          <div class="muted">${t("lastLogin")}: <span class="num">${u.last_sign_in_at ? esc(new Date(u.last_sign_in_at).toLocaleString("en-GB", { timeZone: "Asia/Karachi" })) : t("never")}</span></div>
          <div class="row" style="margin-top:6px">
            <select data-role="${u.id}" ${u.id === S.profile.id ? "disabled" : ""}>${ROLES.map((r) => `<option value="${r}" ${u.role === r ? "selected" : ""}>${t("role_" + r)}</option>`).join("")}</select>
            <button class="btn sm light" data-pw="${u.id}" style="flex:0 0 auto">${t("resetPw")}</button>
            ${u.id === S.profile.id ? "" : `<button class="btn sm ${u.active ? "bad" : "ok"}" data-act="${u.id}:${u.active ? 0 : 1}" style="flex:0 0 auto">${u.active ? t("disable") : t("enable")}</button>`}
          </div></div></div>`).join("")}
    </div>
    <div class="card"><h2>➕ ${t("addUser")}</h2>
      <label class="f"><span>${t("fullName")}</span><input id="nu_name"></label>
      <label class="f"><span>${t("email")}</span><input id="nu_email" type="email" dir="ltr" autocomplete="off"></label>
      <label class="f"><span>${t("password")}</span><input id="nu_pw" type="text" dir="ltr" autocomplete="off" minlength="6"></label>
      <label class="f"><span>${t("role")}</span><select id="nu_role">${ROLES.map((r) => `<option value="${r}" ${r === "supervisor" ? "selected" : ""}>${t("role_" + r)}</option>`).join("")}</select></label>
      <p class="muted" id="nu_desc">${t("roleDesc_supervisor")}</p>
      <button class="btn block" id="nu_add">${t("addUser")}</button>
    </div>`;
  $("#nu_role").onchange = (e) => ($("#nu_desc").textContent = t("roleDesc_" + e.target.value));
  const act = async (body, btn) => { busy(btn, true); try { await callFn("admin-users", body); toast(t("saved"), "ok"); refresh(); } catch (e) { busy(btn, false); fail(e); refresh(); } };
  $$("[data-role]", el).forEach((s) => (s.onchange = () => act({ action: "update", id: s.dataset.role, role: s.value })));
  $$("[data-act]", el).forEach((b) => (b.onclick = () => { const [id, v] = b.dataset.act.split(":"); act({ action: "update", id, active: v === "1" }, b); }));
  $$("[data-pw]", el).forEach((b) => (b.onclick = () => {
    const sh = openModal(`<h2>${t("resetPw")}</h2><label class="f"><span>${t("newPw")}</span><input id="pw1" type="text" dir="ltr" minlength="6"></label>
      <div class="row"><button class="btn" id="pw_ok">${t("save")}</button><button class="btn light" id="pw_c">${t("cancel")}</button></div>`);
    $("#pw_c", sh).onclick = closeModal;
    $("#pw_ok", sh).onclick = async () => {
      const p = $("#pw1", sh).value; if (p.length < 6) return toast(t("newPw"), "bad");
      try { await callFn("admin-users", { action: "reset_password", id: b.dataset.pw, password: p }); closeModal(); toast(t("saved"), "ok"); } catch (e) { fail(e); }
    };
  }));
  $("#nu_add").onclick = async () => {
    const body = { action: "create", full_name: $("#nu_name").value.trim(), email: $("#nu_email").value.trim(), password: $("#nu_pw").value, role: $("#nu_role").value };
    if (!body.email || body.password.length < 6) return toast(t("required"), "bad");
    const b = $("#nu_add"); busy(b, true);
    try { await callFn("admin-users", body); toast(t("created"), "ok"); refresh(); } catch (e) { busy(b, false); fail(e); }
  };
};

/* ---------------- start ---------------- */
sb.auth.onAuthStateChange((event) => {
  if (event === "SIGNED_OUT" && S.profile) { S.profile = null; renderLogin(); }
});
boot();
