/** @OnlyCurrentDoc */
/**
 * Wedding Cost Simulator - lead capture + anonymous funnel counts.
 * Bound to the "Lead Masterbase" Google Sheet. Deployed as a Web app
 * (Execute as: Me, Who has access: Anyone).
 *   - Leads: the game POSTs one JSON row per lead, into the first tab.
 *   - Funnel: the game POSTs {kind:'funnel', rows:[...]} with no name, phone, email,
 *     income or amounts. Rows go to the "Funnel" tab; "Funnel summary" counts them.
 */
const COLUMNS = ['ts','event','ver','name','phone','email','role','tier','guests','style','months',
                 'income','savings','total','need','loan','emi','tenure','daaru','honeymoon','gold_g','title'];
const SUMMARY_VER = 'v2';   // bump to make the script rebuild the "Funnel summary" tab
const FUNNEL = ['ts','sid','ver','event','step','fast','sec','returning','days_since_first','mobile','tier'];

// A leading apostrophe stops Sheets from running anything a visitor typed as a formula.
function safe(v) {
  if (v == null) return '';
  if (typeof v === 'string') { v = v.slice(0, 200); return /^[=+\-@]/.test(v) ? "'" + v : v; }
  return typeof v === 'number' || typeof v === 'boolean' ? v : '';
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (data.kind === 'funnel') {
      const rows = (Array.isArray(data.rows) ? data.rows : []).slice(0, 40)
        .filter(function (r) { return Array.isArray(r); })
        .map(function (r) { return FUNNEL.map(function (_, i) { return safe(r[i]); }); });
      const sh = funnelSheet_(ss);
      if (rows.length) sh.getRange(sh.getLastRow() + 1, 1, rows.length, FUNNEL.length).setValues(rows);
      return ContentService.createTextOutput('ok');
    }
    const sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(COLUMNS);
    sheet.appendRow(COLUMNS.map(function (k) { return safe(data[k]); }));
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function funnelSheet_(ss) {
  let sh = ss.getSheetByName('Funnel');
  if (!sh) {
    sh = ss.insertSheet('Funnel', ss.getNumSheets());
    sh.appendRow(FUNNEL);
    sh.setFrozenRows(1);
  }
  const sm = ss.getSheetByName('Funnel summary');
  if (!sm || sm.getRange('G1').getValue() !== SUMMARY_VER) summarySheet_(ss);
  return sh;
}

// One row per stage: how many separate visits got there, overall and per version.
function summarySheet_(ss) {
  const sm = ss.getSheetByName('Funnel summary') || ss.insertSheet('Funnel summary', ss.getNumSheets());
  sm.clear();
  const uniq = function (cond, ver) {
    // FILTER errors when nothing matches; ROWS(UNIQUE(...)) passes that error on so IFERROR can turn it into 0.
    return '=IFERROR(ROWS(UNIQUE(FILTER(Funnel!B2:B,' + cond + (ver ? ',Funnel!C2:C="' + ver + '"' : '') + '))),0)';
  };
  const ev = function (name) { return 'Funnel!D2:D="' + name + '"'; };
  const st = function (n) { return 'Funnel!D2:D="step",Funnel!E2:E>=' + n; };
  const stages = [
    ['Page khola', ev('open')],
    ['Shuru kiya', ev('start')],
    ['Sawaal 2: kitni badi shaadi', st(2)],
    ['Bill dekha (level 8)', st(8)],
    ['Jeb ya loan (level 9)', st(9)],
    ['Report dekhi', st(11)],
    ['Share dabaya', ev('share')],
    ['Lead diya', ev('lead')],
    ['Loan "budget se bahar" dikha', ev('gate')],
    ['"Budget me fit karo" dabaya', ev('fix')],
    ['Bill ghatane wala button dabaya', ev('lever')],
    ['Bharne wala badla', ev('pay')],
    ['"Har cheez khud chuno" dabaya', ev('tune')]
  ];
  const out = [['Stage', 'Visits (sab)', '3D', '2D', 'Shuru karne walon ka %']];
  stages.forEach(function (s, i) {
    const r = i + 2;
    out.push([s[0], uniq(s[1]), uniq(s[1], '3d'), uniq(s[1], '2d'), '=IF($B$3>0,B' + r + '/$B$3,"")']);
  });
  out.push(['', '', '', '', '']);
  out.push(['Bill tak pahunchne ka beech ka samay (second)', '=IFERROR(MEDIAN(FILTER(Funnel!G2:G,Funnel!D2:D="step",Funnel!E2:E=8)),"")', '', '', '']);
  out.push(['Report tak pahunchne ka beech ka samay (second)', '=IFERROR(MEDIAN(FILTER(Funnel!G2:G,Funnel!D2:D="step",Funnel!E2:E=11)),"")', '', '', '']);
  out.push(['Phone se aaye visits', uniq('Funnel!J2:J=1'), '', '', '']);
  out.push(['Dobara aaye visits (7+ din baad)', uniq('Funnel!I2:I>=7'), '', '', '']);
  out.push(['Dobara aaye visits (30+ din baad)', uniq('Funnel!I2:I>=30'), '', '', '']);
  sm.getRange(1, 1, out.length, 5).setValues(out);
  sm.getRange(1, 1, 1, 5).setFontWeight('bold');
  sm.getRange(2, 5, stages.length, 1).setNumberFormat('0%');
  sm.setColumnWidth(1, 330);
  sm.setFrozenRows(1);
  sm.getRange('G1').setValue(SUMMARY_VER).setFontColor('#bbbbbb');
}

function doGet() {
  return ContentService.createTextOutput('Wedding Cost Simulator lead endpoint is live.');
}
