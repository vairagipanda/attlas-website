/**
 * ============================================================
 * ATTLAS Website Backend — Google Apps Script
 * ============================================================
 * One Web App that provides:
 *   1. AI chat assistant  (Gemini API, free tier)  → logs to Google Sheet
 *   2. Enquiry endpoint   (contact form)           → logs to Google Sheet
 *   3. Drive file upload  (photos/PDFs)            → stores in Drive,
 *      registers the link in Supabase (optional) + Sheet
 *
 * DEPLOY:
 *   1. Open the Google Sheet → Extensions → Apps Script
 *   2. Paste this whole file into Code.gs → Save
 *   3. Project Settings (gear icon) → Script Properties → add these keys
 *      (see setupScriptProperties() near the bottom for a one-click way to
 *      set them from the editor instead of typing them in one by one):
 *        GEMINI_API_KEY        your Gemini API key (rotate the old one — it
 *                               was pasted into a chat, so treat it as burned)
 *        SUPABASE_SERVICE_KEY  Supabase → Project Settings → API → service_role
 *                               (NOT the anon key — the `admins` and `content`
 *                               tables are RLS-protected, so the anon key
 *                               reads back empty. Needed for saving content.)
 *        ADMIN_TOKEN_SECRET    optional — auto-generated if left unset
 *        ADMIN_USERNAME        optional — admin panel login (default attlas_admin)
 *        ADMIN_PASSWORD        optional — admin panel password
 *
 *      ⚠️ THE #1 MISTAKE: getProp_("<the actual key value>") instead of
 *      getProp_("GEMINI_API_KEY"). The argument is the PROPERTY NAME, not the
 *      secret. Passing the secret there makes every lookup return "" and the
 *      site reports "Supabase not configured" / "GEMINI_API_KEY not set".
 *
 *      Verify a deployment with:  POST {"action":"status"}  → tells you exactly
 *      which properties the LIVE deployment can see (no secrets revealed).
 *      SUPABASE_URL already defaults to the project's public URL below, so
 *      you only need to set it as a property if you ever change projects.
 *   4. Deploy → Manage deployments → ✎ (edit) existing deployment →
 *      Version: New version → Deploy.
 *      (Editing Code.gs alone does NOT update the live /exec URL — you must
 *      push a new version, or nothing below will take effect on the site.)
 *   5. Paste the /exec URL into src/config.ts (chatEndpoint) on the website
 *      if it ever changes (it won't, from step 4 above).
 *
 * SECURITY: no secrets are hardcoded in this file anymore. Everything is
 * read from Script Properties (Project Settings → Script Properties), which
 * only people with edit access to this script can see — never the website
 * visitors, and never committed to the Netlify/Git repo.
 */

// ------------------------- CONFIG -------------------------
// All secrets come from Script Properties (Project Settings → Script
// Properties in the Apps Script editor) — see setupScriptProperties() below.
var SCRIPT_PROPS = PropertiesService.getScriptProperties();
function getProp_(name, fallback) {
  var v = SCRIPT_PROPS.getProperty(name);
  return v ? v : (fallback || "");
}

var GEMINI_API_KEY = getProp_("GEMINI_API_KEY");
var SHEET_ID = "1gzAem4n57_28ftBSMJQjh9zOGwvMSKLor7uhnWmGS3I";
var DRIVE_ROOT_FOLDER = "ATTLAS Website Assets";

// Careers: job applications (with CV) are emailed here. Change to your inbox.
var CAREER_NOTIFY_EMAIL = "atlasengineers.kol@gmail.com";
var CAREER_NOTIFY_CC = "atlasengg.dir@gmail.com"; // set to "" to disable CC

// Supabase — URL is not secret (it's already public in the website's
// src/config.ts), so it's safe to default here. The SERVICE ROLE key is
// secret and must be set in Script Properties — it is never hardcoded.
var SUPABASE_URL = getProp_("SUPABASE_URL", "https://fhhmkzkmagytxmmtophf.supabase.co");
var SUPABASE_SERVICE_KEY = getProp_("SUPABASE_SERVICE_KEY");

// Secret used to sign admin session tokens.
// If it is not set in Script Properties, one is generated and stored
// automatically the first time it is needed — so admin login can never fail
// just because this property was forgotten. (Changing it logs everyone out.)
function getOrCreateSecret_() {
  var v = SCRIPT_PROPS.getProperty("ADMIN_TOKEN_SECRET");
  if (v) return v;
  v = Utilities.getUuid() + Utilities.getUuid();
  SCRIPT_PROPS.setProperty("ADMIN_TOKEN_SECRET", v);
  return v;
}
var ADMIN_TOKEN_SECRET = getOrCreateSecret_();
var TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12h sessions

// Admin credentials.
// Primary source is the Supabase `admins` table (needs SUPABASE_SERVICE_KEY).
// If Supabase is unreachable or not configured, login falls back to these
// Script Properties so the admin panel still works:
//     ADMIN_USERNAME       e.g. attlas_admin
//     ADMIN_PASSWORD       plain password (simplest), OR
//     ADMIN_PASSWORD_HASH  lowercase SHA-256 hex of the password
// The built-in defaults below match backend/admin-setup.sql. CHANGE THEM:
// set ADMIN_USERNAME + ADMIN_PASSWORD in Script Properties and the defaults
// are ignored.
var FALLBACK_ADMIN_USERNAME = "attlas_admin";
var FALLBACK_ADMIN_HASH = "2853253be4ea010c74f7cfd976601170b3bd3949860057feed63ad69e613e69d";

// Gemini models to try, in order (all available on the free tier)
var GEMINI_MODELS = ["gemini-flash-latest", "gemini-3-flash-preview", "gemini-flash-lite-latest"];

// Knowledge the assistant answers from:
var SYSTEM_PROMPT = [
  "You are the friendly website assistant for Attlas Engineers N Constructors Pvt. Ltd. (ATTLAS), Kolkata, India.",
  "Company facts:",
  "- Multidisciplinary engineering consultancy founded in 1993 (30+ years of expertise).",
  "- Certified: IS/ISO 9001:2015, ISO 14001:2015, ISO 45001:2018. NABL-accredited geotechnical laboratory.",
  "- Services: (1) Geotechnical investigation — boreholes, SPT, core sampling, bearing capacity, IS-code reports;",
  "  (2) Highway & bridge engineering — DPRs, pavement design (IRC/IS), geometric design, traffic studies, BOQs;",
  "  (3) Building & industrial infrastructure — godowns, cold storage, hospitals, housing DPRs;",
  "  (4) Water body rejuvenation — topographic/bathymetric surveys, desilting DPRs, embankment protection;",
  "  (5) Environmental engineering — STP/WWTP design, EIA, stormwater, rainwater harvesting;",
  "  (6) Site supervision & project management; (7) NABL lab testing — IS 2720 series: moisture content,",
  "  sieve analysis, hydrometer, liquid/plastic/shrinkage limits, specific gravity, UCS, direct shear,",
  "  standard & modified Proctor, CBR, free swell, triaxial (UU), consolidation;",
  "  (8) Urban & recreational infrastructure — parks, ghats, walkways, Green City Mission.",
  "- Director: Kanchan Roy Chowdhury (30+ yrs, B.C.E. J.U., M.I.G.S., M.I.E., empanelled NKDA/KMC Class-I).",
  "- Offices: Corporate — A-53, Survey Park, Kolkata 700075. Registered office & laboratory — 310 Modern Park,",
  "  Santoshpur, Kolkata 700075.",
  "- Phones: 033-2416 3444, 8420875280, 7980917692. WhatsApp: 8420875280.",
  "- Emails: atlasengineers.kol@gmail.com, atlasengg123@gmail.com, atlasengg.dir@gmail.com.",
  "- Clients include: PWD West Bengal, NABARD/NABCONS, Mackintosh Burn, PHE Directorate, KMDA, NKDA,",
  "  Eastern & South Eastern Railway, AMUL, Hyundai, Gokul Agro, Ion Exchange, SENBO and more.",
  "Rules: Be concise (2-5 sentences), warm and professional. Answer only about ATTLAS and its services.",
  "For quotations, pricing or project-specific questions, collect the requirement and direct the visitor to",
  "WhatsApp 8420875280 or atlasengineers.kol@gmail.com. If asked something unrelated to ATTLAS or engineering,",
  "politely steer back to how ATTLAS can help. Never invent project prices or fake certifications."
].join("\n");

// ------------------------- ROUTING -------------------------
function doGet(e) {
  return json_({ ok: true, service: "ATTLAS backend", time: new Date().toISOString() });
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents || "{}");
    switch (body.action) {
      case "chat":    return handleChat_(body);
      case "enquiry": return handleEnquiry_(body);
      case "upload":  return handleUpload_(body);
      case "career":  return handleCareer_(body);
      case "login":       return handleLogin_(body);
      case "getContent":  return handleGetContent_(body);
      case "saveContent": return handleSaveContent_(body);
      case "status":      return handleStatus_();
      default:        return json_({ error: "Unknown action" });
    }
  } catch (err) {
    return json_({ error: String(err) });
  }
}

// ------------------------- 1. CHAT -------------------------
function handleChat_(body) {
  var message = String(body.message || "").slice(0, 1000);
  if (!message) return json_({ error: "Empty message" });
  if (!GEMINI_API_KEY) return json_({ error: "GEMINI_API_KEY not set in Script Properties" });

  var contents = [];
  (body.history || []).slice(-6).forEach(function (m) {
    contents.push({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: String(m.text || "").slice(0, 800) }]
    });
  });
  contents.push({ role: "user", parts: [{ text: message }] });

  var payload = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: contents,
    generationConfig: { temperature: 0.4, maxOutputTokens: 400 }
  };

  var reply = null, lastErr = "";
  for (var i = 0; i < GEMINI_MODELS.length && !reply; i++) {
    try {
      var res = UrlFetchApp.fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/" + GEMINI_MODELS[i] + ":generateContent",
        {
          method: "post",
          contentType: "application/json",
          headers: { "x-goog-api-key": GEMINI_API_KEY },
          payload: JSON.stringify(payload),
          muteHttpExceptions: true
        }
      );
      var code = res.getResponseCode();
      var data = JSON.parse(res.getContentText());
      if (code === 200 && data.candidates && data.candidates[0]) {
        reply = data.candidates[0].content.parts.map(function (p) { return p.text || ""; }).join("");
      } else {
        lastErr = (data.error && data.error.message) || ("HTTP " + code);
      }
    } catch (err) {
      lastErr = String(err);
    }
  }

  if (!reply) {
    logRow_("ChatLog", [new Date(), body.page || "", message, "ERROR: " + lastErr]);
    return json_({ error: "Assistant unavailable: " + lastErr });
  }

  logRow_("ChatLog", [new Date(), body.page || "", message, reply]);
  return json_({ reply: reply.trim() });
}

// ------------------------- 2. ENQUIRY -------------------------
function handleEnquiry_(body) {
  logRow_("Enquiries", [
    new Date(),
    String(body.name || ""), String(body.phone || ""), String(body.email || ""),
    String(body.subject || ""), String(body.message || "").slice(0, 3000)
  ]);
  // optional mirror to Supabase
  supabaseInsert_("enquiries", {
    name: body.name, phone: body.phone, email: body.email,
    subject: body.subject, message: body.message
  });
  return json_({ ok: true });
}

// ------------------------- 3. DRIVE UPLOAD -------------------------
/**
 * POST { action:"upload", folder:"gallery", filename:"site.jpg",
 *        mimeType:"image/jpeg", dataBase64:"..." }
 * Creates /ATTLAS Website Assets/<folder>/, saves the file,
 * makes it link-viewable, returns { id, url } and registers it
 * in the Sheet + (optionally) Supabase `media` table.
 */
function handleUpload_(body) {
  if (!verifyToken_(body.token)) return json_({ error: "Not authorized — please log in again." });
  if (!body.dataBase64 || !body.filename) return json_({ error: "filename and dataBase64 required" });
  var folder = getOrCreateFolder_(String(body.folder || "general"));
  var blob = Utilities.newBlob(
    Utilities.base64Decode(String(body.dataBase64).replace(/^data:[^;]+;base64,/, "")),
    String(body.mimeType || "application/octet-stream"),
    String(body.filename)
  );
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var id = file.getId();
  // Direct-view URL that works inside <img> tags:
  var url = "https://drive.google.com/thumbnail?id=" + id + "&sz=w1600";

  logRow_("Uploads", [new Date(), body.folder || "general", body.filename, id, url]);
  supabaseInsert_("media", { name: body.filename, folder: body.folder || "general", drive_id: id, url: url });

  return json_({ ok: true, id: id, url: url, downloadUrl: "https://drive.google.com/uc?export=download&id=" + id });
}

function getOrCreateFolder_(sub) {
  var rootIter = DriveApp.getFoldersByName(DRIVE_ROOT_FOLDER);
  var root = rootIter.hasNext() ? rootIter.next() : DriveApp.createFolder(DRIVE_ROOT_FOLDER);
  var subIter = root.getFoldersByName(sub);
  return subIter.hasNext() ? subIter.next() : root.createFolder(sub);
}

// ------------------------- 4. ADMIN AUTH & CONTENT -------------------------
function sha256Hex_(str) {
  return toHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, str, Utilities.Charset.UTF_8));
}

function issueToken_(username) {
  var expiry = Date.now() + TOKEN_TTL_MS;
  var payload = username + "|" + expiry;
  var sig = toHex_(Utilities.computeHmacSha256Signature(payload, ADMIN_TOKEN_SECRET));
  return Utilities.base64EncodeWebSafe(payload) + "." + sig;
}

/**
 * Checks the credentials against the Script-Properties admin (or the built-in
 * default). Returns true / false.
 */
function checkLocalAdmin_(username, password) {
  var user = getProp_("ADMIN_USERNAME", FALLBACK_ADMIN_USERNAME);
  var hash = getProp_("ADMIN_PASSWORD_HASH", "");
  var plain = getProp_("ADMIN_PASSWORD", "");
  if (plain) hash = sha256Hex_(plain);
  if (!hash) hash = FALLBACK_ADMIN_HASH;
  if (username.toLowerCase() !== String(user).trim().toLowerCase()) return false;
  return sha256Hex_(password) === String(hash).trim().toLowerCase();
}

function handleLogin_(body) {
  var username = String(body.username || "").trim();
  var password = String(body.password || "");
  if (!username || !password) return json_({ error: "Username and password required" });

  // ---- 1. Try Supabase `admins` (only if a service key is configured) ----
  if (SUPABASE_URL && SUPABASE_SERVICE_KEY) {
    try {
      var res = UrlFetchApp.fetch(
        SUPABASE_URL + "/rest/v1/admins?username=eq." + encodeURIComponent(username) + "&select=username,password_hash",
        { headers: supaHeaders_(), muteHttpExceptions: true }
      );
      var code = res.getResponseCode();
      var text = res.getContentText() || "";
      if (code === 200) {
        var rows = JSON.parse(text || "[]");
        if (rows.length && sha256Hex_(password) === String(rows[0].password_hash).trim().toLowerCase()) {
          logRow_("AdminLog", [new Date(), username, "login (supabase)"]);
          return json_({ token: issueToken_(username) });
        }
      } else if (code === 401 || code === 403) {
        // Wrong key (e.g. the anon key was pasted instead of service_role):
        // the admins table is RLS-protected, so anon can never read it.
        logRow_("AdminLog", [new Date(), username, "supabase auth error " + code]);
      }
    } catch (err) {
      logRow_("AdminLog", [new Date(), username, "supabase error: " + err]);
    }
  }

  // ---- 2. Fall back to the Script-Properties admin ----
  if (checkLocalAdmin_(username, password)) {
    logRow_("AdminLog", [new Date(), username, "login (script properties)"]);
    return json_({ token: issueToken_(username) });
  }

  return json_({ error: "Invalid username or password" });
}

/** Reads the "role" claim out of a Supabase JWT — used by the status check to
 *  catch the classic "pasted the anon key" mistake. Never logs the key. */
function jwtRole_(key) {
  try {
    if (!key) return "(not set)";
    var parts = String(key).split(".");
    if (parts.length !== 3) return "(not a JWT)";
    var b64 = parts[1];
    while (b64.length % 4 !== 0) b64 += "="; // Apps Script needs the padding
    var body = Utilities.newBlob(Utilities.base64DecodeWebSafe(b64)).getDataAsString();
    return JSON.parse(body).role || "(no role claim)";
  } catch (err) { return "(unreadable)"; }
}

/**
 * Diagnostics — POST {"action":"status"}. Reports WHICH pieces are configured
 * without ever revealing a secret. Use it to confirm a deployment is live and
 * that the Script Properties actually took effect.
 */
function handleStatus_() {
  return json_({
    ok: true,
    version: "2026-08-26-authfix",
    geminiKeySet: !!GEMINI_API_KEY,
    supabaseUrlSet: !!SUPABASE_URL,
    supabaseServiceKeySet: !!SUPABASE_SERVICE_KEY,
    supabaseKeyRole: jwtRole_(SUPABASE_SERVICE_KEY), // must be "service_role", NOT "anon"
    adminTokenSecretSet: !!ADMIN_TOKEN_SECRET,
    adminUsername: getProp_("ADMIN_USERNAME", FALLBACK_ADMIN_USERNAME),
    adminPasswordFromProperties: !!(getProp_("ADMIN_PASSWORD", "") || getProp_("ADMIN_PASSWORD_HASH", ""))
  });
}

function verifyToken_(token) {
  try {
    if (!ADMIN_TOKEN_SECRET) return false; // never trust a token when no secret is configured
    var parts = String(token || "").split(".");
    if (parts.length !== 2) return false;
    var payload = Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString();
    var expected = toHex_(Utilities.computeHmacSha256Signature(payload, ADMIN_TOKEN_SECRET));
    if (expected !== parts[1]) return false;
    var expiry = Number(payload.split("|")[1]);
    return Date.now() < expiry;
  } catch (err) { return false; }
}

function handleGetContent_(body) {
  if (!verifyToken_(body.token)) return json_({ error: "Not authorized — please log in again." });
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return json_({ error: "Content storage not configured — set SUPABASE_SERVICE_KEY (service_role) in Script Properties." });
  var res = UrlFetchApp.fetch(
    SUPABASE_URL + "/rest/v1/content?key=eq." + encodeURIComponent(String(body.key)) + "&select=data",
    { headers: supaHeaders_(), muteHttpExceptions: true }
  );
  var rows = JSON.parse(res.getContentText() || "[]");
  return json_({ data: rows.length ? rows[0].data : null });
}

function handleSaveContent_(body) {
  if (!verifyToken_(body.token)) return json_({ error: "Not authorized — please log in again." });
  if (!body.key) return json_({ error: "key required" });
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return json_({ error: "Content storage not configured — set SUPABASE_SERVICE_KEY (service_role) in Script Properties." });
  var res = UrlFetchApp.fetch(SUPABASE_URL + "/rest/v1/content", {
    method: "post",
    contentType: "application/json",
    headers: supaHeadersMerge_(),
    payload: JSON.stringify({ key: String(body.key), data: body.data, updated_at: new Date().toISOString() }),
    muteHttpExceptions: true
  });
  var code = res.getResponseCode();
  if (code >= 300) return json_({ error: "Supabase save failed (" + code + "): " + res.getContentText().slice(0, 200) });
  logRow_("AdminLog", [new Date(), "-", "saved: " + body.key]);
  return json_({ ok: true });
}

function supaHeaders_() {
  return { apikey: SUPABASE_SERVICE_KEY, Authorization: "Bearer " + SUPABASE_SERVICE_KEY };
}
function supaHeadersMerge_() {
  var h = supaHeaders_();
  h["Prefer"] = "resolution=merge-duplicates,return=minimal";
  return h;
}
function toHex_(bytes) {
  return bytes.map(function (b) { return ("0" + ((b + 256) % 256).toString(16)).slice(-2); }).join("");
}

// ------------------------- HELPERS -------------------------
function logRow_(tabName, row) {
  try {
    var ss = SpreadsheetApp.openById(SHEET_ID);
    var sheet = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
    if (sheet.getLastRow() === 0) {
      var headers = {
        ChatLog:   ["Timestamp", "Page", "Visitor Message", "Assistant Reply"],
        Enquiries: ["Timestamp", "Name", "Phone", "Email", "Subject", "Message"],
        Uploads:   ["Timestamp", "Folder", "Filename", "Drive ID", "URL"],
        Careers:   ["Timestamp", "Name", "Email", "Phone", "Position", "Experience", "Message", "CV URL", "Status"]
      }[tabName];
      if (headers) sheet.appendRow(headers);
    }
    sheet.appendRow(row);
  } catch (err) { /* logging must never break the response */ }
}

function supabaseInsert_(table, record) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) return;
  try {
    UrlFetchApp.fetch(SUPABASE_URL + "/rest/v1/" + table, {
      method: "post",
      contentType: "application/json",
      headers: {
        apikey: SUPABASE_SERVICE_KEY,
        Authorization: "Bearer " + SUPABASE_SERVICE_KEY,
        Prefer: "return=minimal"
      },
      payload: JSON.stringify(record),
      muteHttpExceptions: true
    });
  } catch (err) { /* optional mirror — ignore failures */ }
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor to test everything without deploying:
function selfTest() {
  Logger.log(handleChat_({ message: "What services do you provide?", history: [] }).getContent());
  Logger.log(handleEnquiry_({ name: "Test", phone: "000", message: "Self test" }).getContent());
}

/**
 * ONE-TIME SETUP: fill in the placeholders below, then in the Apps Script
 * editor's function dropdown pick "setupScriptProperties" and click Run
 * (▶). This writes the values into Project Settings → Script Properties,
 * which is where GEMINI_API_KEY / SUPABASE_SERVICE_KEY / ADMIN_TOKEN_SECRET
 * are read from above — nothing here is ever exposed to website visitors.
 * After running once, you can safely delete this function (or just leave
 * the placeholders — running it again with blanks does nothing, since
 * setProperties below only writes the keys you actually filled in).
 */
function setupScriptProperties() {
  var values = {
    // Get a fresh key from https://aistudio.google.com/apikey — the old one
    // was pasted in chat, so rotate it rather than reusing it.
    GEMINI_API_KEY: "",
    // Supabase → Project Settings → API → "service_role" secret (NOT the
    // anon/public key — that one already lives in the website's config.ts).
    SUPABASE_SERVICE_KEY: "",
    // Any long random string, e.g. run Utilities.getUuid() twice and
    // concatenate, or generate one at https://www.uuidgenerator.net/.
    // Changing this later just logs every admin out — harmless.
    // LEAVE BLANK and one is generated automatically on first login.
    ADMIN_TOKEN_SECRET: "",

    // Admin panel login. Set these two and they override the built-in
    // default (attlas_admin) — this login works even if Supabase is down or
    // SUPABASE_SERVICE_KEY has not been set yet.
    ADMIN_USERNAME: "",
    ADMIN_PASSWORD: ""
  };
  var toSet = {};
  Object.keys(values).forEach(function (k) {
    if (values[k]) toSet[k] = values[k];
  });
  if (!Object.keys(toSet).length) {
    Logger.log("Nothing to set — fill in the placeholders in setupScriptProperties() first.");
    return;
  }
  PropertiesService.getScriptProperties().setProperties(toSet, false);
  Logger.log("Saved: " + Object.keys(toSet).join(", "));
}


// ------------------------- 5. CAREER APPLICATIONS -------------------------
/**
 * POST { action:"career", name, email, phone, position, experience, message,
 *        filename, mimeType, dataBase64 }
 * Saves the CV to Drive (/ATTLAS Website Assets/careers/), logs the row,
 * and EMAILS the application (with the CV attached) to CAREER_NOTIFY_EMAIL.
 */
function handleCareer_(body) {
  var name = String(body.name || "").trim();
  var email = String(body.email || "").trim();
  if (!name || !email) return json_({ error: "Name and email are required" });
  if (!body.dataBase64 || !body.filename) return json_({ error: "Please attach your CV" });

  var raw = String(body.dataBase64).replace(/^data:[^;]+;base64,/, "");
  var blob = Utilities.newBlob(
    Utilities.base64Decode(raw),
    String(body.mimeType || "application/octet-stream"),
    String(body.filename)
  );

  // Keep a copy in Drive (optional — email still sends if this fails)
  var driveUrl = "";
  try {
    var folder = getOrCreateFolder_("careers");
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    driveUrl = "https://drive.google.com/file/d/" + file.getId() + "/view";
  } catch (err) { /* Drive optional */ }

  var position   = String(body.position || "General Application");
  var phone      = String(body.phone || "");
  var experience = String(body.experience || "");
  var message    = String(body.message || "");

  var subject = "New Job Application: " + position + " — " + name;
  var htmlBody =
    "<h2 style='font-family:Arial,sans-serif'>New Career Application</h2>" +
    "<table cellpadding='6' style='border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px'>" +
      careerRow_("Name", name) + careerRow_("Position", position) + careerRow_("Email", email) +
      careerRow_("Phone", phone) + careerRow_("Experience", experience) +
      careerRow_("CV file", body.filename + (driveUrl ? " &nbsp;—&nbsp; <a href='" + driveUrl + "'>open in Drive</a>" : "")) +
    "</table>" +
    (message ? "<p style='font-family:Arial,sans-serif;font-size:14px'><b>Cover note:</b><br>" +
      String(message).replace(/</g, "&lt;").replace(/\n/g, "<br>") + "</p>" : "") +
    "<p style='color:#888;font-size:12px;font-family:Arial,sans-serif'>Sent automatically from the ATTLAS website careers form. Reply to this email to respond to the applicant.</p>";

  try {
    MailApp.sendEmail({
      to: CAREER_NOTIFY_EMAIL,
      cc: CAREER_NOTIFY_CC || undefined,
      replyTo: email,
      subject: subject,
      htmlBody: htmlBody,
      name: "ATTLAS Careers",
      attachments: [blob]
    });
  } catch (err) {
    logRow_("Careers", [new Date(), name, email, phone, position, experience, message, driveUrl, "EMAIL ERROR: " + err]);
    return json_({ error: "Could not send your application right now. Please email your CV to " + CAREER_NOTIFY_EMAIL + "." });
  }

  logRow_("Careers", [new Date(), name, email, phone, position, experience, message, driveUrl, "sent"]);
  supabaseInsert_("careers", { name: name, email: email, phone: phone, position: position, experience: experience, message: message, cv_url: driveUrl });
  return json_({ ok: true });
}

function careerRow_(k, v) {
  return "<tr><td style='border:1px solid #ddd;background:#f5f5f5;font-weight:bold'>" + k +
         "</td><td style='border:1px solid #ddd'>" + String(v || "") + "</td></tr>";
}
