// BookBridge user survey -> Google Sheet.
// Paste into the sheet's Extensions > Apps Script (with Index.html beside it),
// set the TOKEN script property, and deploy as a Web app (see README.md).
//
// Two ways in, one sheet:
//  - doGet serves the survey itself (Index.html): the web app URL is the link
//    you send to participants; the page saves with google.script.run.saveRow.
//  - doPost takes rows from the site's /api/survey: {token, row}.
// A row is [{title, value}, ...]. Row 1 holds the column titles; a title seen
// for the first time gets a new column, so changing the questions never
// shifts older answers.

const SHEET_NAME = "תשובות";

function doGet() {
  return HtmlService.createHtmlOutputFromFile("Index")
    .setTitle("סקר משתמשים - BookBridge")
    .addMetaTag("viewport", "width=device-width, initial-scale=1");
}

// Called from the survey page.
function saveRow(row) {
  appendRow_(row);
  return true;
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const token = PropertiesService.getScriptProperties().getProperty("TOKEN");
    if (!token || body.token !== token) return reply({ ok: false, error: "bad_token" });
    appendRow_(body.row);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  }
}

function appendRow_(row) {
  if (!Array.isArray(row) || !row.length) throw new Error("empty row");
  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // two participants sending at the same moment
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    let titles = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
    const fresh = row.map((c) => String(c.title)).filter((t) => !titles.includes(t));
    if (fresh.length) {
      sheet.getRange(1, titles.length + 1, 1, fresh.length).setValues([fresh]).setFontWeight("bold");
      titles = titles.concat(fresh);
      sheet.setFrozenRows(1);
    }

    const out = titles.map(() => "");
    row.forEach((c) => { out[titles.indexOf(String(c.title))] = typeof c.value === "number" ? c.value : String(c.value ?? "").slice(0, 3000); });
    sheet.appendRow(out);
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
