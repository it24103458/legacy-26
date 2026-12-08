/**
 * LEGACY ’26 — Registration receiver (Google Apps Script)
 *
 * Saves every website registration as a row in this Google Sheet,
 * and every uploaded photo as a private file in a Google Drive folder.
 * A column is added automatically for any new form field, so you never
 * need to touch this script when the form questions change.
 *
 * Setup: see legacy-site/README.md → "Registration storage".
 */

const SHEET_NAME = 'Registrations';
const FOLDER_NAME = 'Legacy 26 — Registration photos';
const MAX_PHOTO_BYTES = 8 * 1024 * 1024; // per photo, after the website compresses it
const MAX_PHOTOS_PER_FIELD = 10;

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(25000);
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (!data.fields || typeof data.fields !== 'object') {
      return json_({ ok: false, error: 'The submission was empty.' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    const code = uniqueCode_(sheet, clean_(data.code));

    const row = { 'Submitted at': new Date(), 'Confirmation code': code };
    Object.keys(data.fields).forEach(function (key) {
      row[key] = cell_(data.fields[key]);
    });

    const photos = data.photos || {};
    const keys = Object.keys(photos);
    if (keys.length) {
      const folder = folder_();
      keys.forEach(function (field) {
        const list = (photos[field] || []).slice(0, MAX_PHOTOS_PER_FIELD);
        const links = list.map(function (p, i) {
          const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/.exec((p && p.dataUrl) || '');
          if (!m) throw new Error('One of the photos could not be read. Please try a different image.');
          const bytes = Utilities.base64Decode(m[2]);
          if (bytes.length > MAX_PHOTO_BYTES) throw new Error('One of the photos is too large.');
          const ext = m[1].split('/')[1].replace('jpeg', 'jpg');
          const name = code + '_' + field + '_' + (i + 1) + '.' + ext;
          return folder.createFile(Utilities.newBlob(bytes, m[1], name)).getUrl();
        });
        row[field] = links.join('\n');
      });
    }

    append_(sheet, row);
    return json_({ ok: true, code: code });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}

/** Visiting the Web App URL in a browser shows this — handy to check the deployment works. */
function doGet() {
  return json_({ ok: true, service: 'Legacy 26 registrations', time: new Date().toISOString() });
}

/* ───────── helpers ───────── */

function append_(sheet, row) {
  const keys = Object.keys(row);
  let headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
  const missing = keys.filter(function (k) {
    return headers.indexOf(k) === -1;
  });
  if (missing.length) {
    sheet.getRange(1, headers.length + 1, 1, missing.length).setValues([missing]);
    headers = headers.concat(missing);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#18215D').setFontColor('#D4AF37');
    sheet.setFrozenRows(1);
  }
  sheet.appendRow(
    headers.map(function (h) {
      return row.hasOwnProperty(h) ? row[h] : '';
    }),
  );
}

function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PHOTO_FOLDER_ID');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (ignore) {}
  }
  const it = DriveApp.getFoldersByName(FOLDER_NAME);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('PHOTO_FOLDER_ID', folder.getId());
  return folder;
}

function uniqueCode_(sheet, wanted) {
  const existing = {};
  const last = sheet.getLastRow();
  if (last > 1) {
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const col = headers.indexOf('Confirmation code') + 1;
    if (col > 0) {
      sheet
        .getRange(2, col, last - 1, 1)
        .getValues()
        .forEach(function (r) {
          existing[r[0]] = true;
        });
    }
  }
  let code = /^LG26-[A-Z0-9]{5}$/.test(wanted) ? wanted : make_();
  while (existing[code]) code = make_();
  return code;
}

function make_() {
  const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let s = 'LG26-';
  for (let i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length));
  return s;
}

function clean_(v) {
  return String(v == null ? '' : v).trim().slice(0, 40);
}

/** Text for a cell — trimmed, length-limited, and never interpreted as a formula. */
function cell_(v) {
  let s = String(v == null ? '' : v).slice(0, 5000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
