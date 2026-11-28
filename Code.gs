/**
 * Wedding Cost Simulator - lead capture.
 * Paste into Extensions > Apps Script of a Google Sheet, then
 * Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
 * Put the web-app URL into LEAD_ENDPOINT at the top of the page script.
 */
const COLUMNS = ['ts','event','name','phone','email','role','tier','guests','style','months',
                 'income','savings','total','need','loan','emi','tenure','daaru','honeymoon','gold_g'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
    // Leading apostrophe stops Sheets from running anything a visitor typed as a formula.
    sheet.appendRow(COLUMNS.map(function (k) {
      const v = data[k] == null ? '' : data[k];
      return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
    }));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
