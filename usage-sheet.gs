/**
 * Salon Studio: trial usage sheet (Google Apps Script).
 *
 * Paste this into Extensions → Apps Script of a new Google Sheet, change ADMIN_KEY,
 * then Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Each salon's app sends a usage summary here (counts and totals only, no client names
 * or phone numbers). The admin page reads it back with ADMIN_KEY.
 */
const ADMIN_KEY = 'change-me-to-a-long-random-key'; // you type this into the admin page; keep it private

const SHEET = 'Salons';
const COLS = ['id','salon','owner','phone','city','created','ends','firstSeen','lastSeen','lastChange','opens','daysActive',
  'clients','visits','visits7','rev30','revTotal','appts','apptsUpcoming','plans','members','membershipsSold',
  'rewards','redemptions','bulkSends','demoClients','lang','device'];
const SERVER_SET = ['firstSeen','lastSeen','opens','daysActive'];
const TZ = 'Asia/Kolkata';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(SHEET);
  if (!s) { s = ss.insertSheet(SHEET); s.appendRow(COLS); s.setFrozenRows(1); }
  return s;
}

function clean_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  if (typeof v === 'boolean') return v;
  v = String(v == null ? '' : v).slice(0, 120);
  // keep text as text: no formulas, and dates/phone numbers stay exactly as sent
  return /^[=+\-@]/.test(v) || /^\d{4}-\d{2}-\d{2}/.test(v) || /^\+?\d[\d\s]{7,}$/.test(v) ? "'" + v : v;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (!d.id || String(d.id).length > 40 || d.id === 'demo') return out_({ ok: false });
    const s = sheet_();
    const data = s.getDataRange().getValues();
    const now = new Date();
    const day = Utilities.formatDate(now, TZ, 'yyyy-MM-dd');
    const idx = c => COLS.indexOf(c);
    let r = -1;
    for (let i = 1; i < data.length; i++) if (String(data[i][0]) === String(d.id)) { r = i; break; }
    const row = r < 0 ? COLS.map(() => '') : data[r];
    if (r < 0) { row[idx('firstSeen')] = now; row[idx('opens')] = 0; row[idx('daysActive')] = 0; }
    const prev = row[idx('lastSeen')];
    const prevDay = prev ? Utilities.formatDate(new Date(prev), TZ, 'yyyy-MM-dd') : '';
    COLS.forEach((c, i) => { if (c in d && SERVER_SET.indexOf(c) < 0) row[i] = clean_(d[c]); });
    row[idx('lastSeen')] = now;
    if (d.ev === 'open') row[idx('opens')] = (+row[idx('opens')] || 0) + 1;
    if (prevDay !== day) row[idx('daysActive')] = (+row[idx('daysActive')] || 0) + 1;
    if (r < 0) s.appendRow(row); else s.getRange(r + 1, 1, 1, COLS.length).setValues([row]);
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  if (!e.parameter.key || e.parameter.key !== ADMIN_KEY || ADMIN_KEY.indexOf('change-me') === 0) return out_({ ok: false, error: 'key' });
  const v = sheet_().getDataRange().getValues();
  const h = v.shift();
  return out_({ ok: true, rows: v.map(r => Object.fromEntries(h.map((k, i) => [k, r[i] instanceof Date ? r[i].toISOString() : r[i]]))) });
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
