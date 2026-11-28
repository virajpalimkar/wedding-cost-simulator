/** @OnlyCurrentDoc */
/**
 * Wedding Cost Simulator - lead capture.
 * Bound to the "Lead Masterbase" Google Sheet. Deployed as a Web app
 * (Execute as: Me, Who has access: Anyone). The game POSTs one JSON row per event.
 */
const COLUMNS = ['ts','event','ver','name','phone','email','role','tier','guests','style','months',
                 'income','savings','total','need','loan','emi','tenure','daaru','honeymoon','gold_g','title'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
    // A leading apostrophe stops Sheets from running anything a visitor typed as a formula.
    sheet.appendRow(COLUMNS.map(function (k) {
      const v = data[k] == null ? '' : data[k];
      return typeof v === 'string' && /^[=+\-@]/.test(v) ? "'" + v : v;
    }));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('Wedding Cost Simulator lead endpoint is live.');
}
