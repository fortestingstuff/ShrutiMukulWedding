/**
 * RSVP receiver for the wedding site.
 * Paste into Extensions > Apps Script of your RSVP Google Sheet, then
 * Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
 */
const SHEET_NAME = "RSVPs";
const HEADERS = ["Timestamp", "Name", "Phone", "Attending", "Guests", "Guest names", "Days", "Message", "Source"];
// Which invite page sent the RSVP. Anything else is stored as "other".
// e.g. "journey", "devmode", "shaadiflix-patiala" (profile the guest picked).
const SOURCE_RE = /^(shaadiflix(-[a-z]{1,12})?|devmode|journey|boarding|quest|chat|studio|times|popup|final|stars)$/;

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const clean = (v, max) => {
      let s = String(v || "").trim().slice(0, max);
      // Block spreadsheet formula injection (=, +, -, @ at the start).
      if (/^[=+\-@]/.test(s)) s = "'" + s;
      return s;
    };
    const name = clean(p.name, 80);
    const phone = clean(p.phone, 20);
    const attending = p.attending === "Yes" ? "Yes" : p.attending === "No" ? "No" : "";
    if (!name || !phone || !attending) return json({ ok: false, error: "missing fields" });

    const guests = Math.min(20, Math.max(0, parseInt(p.guests, 10) || 0));
    const guestNames = clean(p.guestNames, 1200);
    const days = clean(p.days, 40);
    const message = clean(p.message, 500);
    const source = SOURCE_RE.test(String(p.source || "")) ? p.source : "other";

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(SHEET_NAME);
      sh.appendRow(HEADERS);
      sh.setFrozenRows(1);
    }
    sh.appendRow([new Date(), name, phone, attending, guests, guestNames, days, message, source]);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
