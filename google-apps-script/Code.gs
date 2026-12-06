/**
 * Takwaa Bazar — Google Sheets order receiver
 * Deploy as Web app: Execute as Me, Who has access: Anyone.
 * After every edit, deploy a NEW version.
 */
const SPREADSHEET_ID = '1FKCPDRI-S9qDyyhqIEymMMV4h_a4TT_kEwPMtmfQn04';
const SHEET_NAME = 'Orders';
const HEADERS = [
  'Order ID', 'Received At', 'Customer Name', 'Phone',
  'Area', 'Address', 'Items', 'Subtotal (BDT)',
  'Delivery (BDT)', 'Total (BDT)', 'Note', 'Source'
];

function getOrdersSheet_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight('bold').setBackground('#174c31').setFontColor('#ffffff');
  }
  return sheet;
}

function responsePage_(result) {
  const json = JSON.stringify(result).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><head><meta charset="utf-8"></head><body>' +
    '<script>window.parent.postMessage({type:"TAKWAA_ORDER_RESULT",payload:' + json + '},"*");</script>' +
    '<p>Request processed. You may close this frame.</p></body></html>';
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doGet() {
  try {
    const sheet = getOrdersSheet_();
    return ContentService.createTextOutput(JSON.stringify({
      ok: true,
      service: 'Takwaa Bazar order receiver',
      spreadsheetId: SPREADSHEET_ID,
      sheetName: SHEET_NAME,
      lastRow: sheet.getLastRow(),
      message: 'Connected to Google Sheet.'
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    console.error(err.stack || err);
    return ContentService.createTextOutput(JSON.stringify({ok: false, error: String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const raw = e && e.parameter && e.parameter.payload;
    if (!raw) throw new Error('Missing payload form field.');
    const data = JSON.parse(raw);
    if (!data.customerName || !data.phone || !data.items) {
      throw new Error('Missing required fields: customerName, phone, items.');
    }

    lock.waitLock(20000);
    const sheet = getOrdersSheet_();
    sheet.appendRow([
      safeText_(data.orderId), new Date(), safeText_(data.customerName),
      safeText_(data.phone), safeText_(data.area), safeText_(data.address),
      safeText_(data.items), Number(data.subtotal || 0),
      Number(data.delivery || 0), Number(data.total || 0),
      safeText_(data.note), safeText_(data.source || 'T akwa Bazar Website')
    ]);
    SpreadsheetApp.flush();
    const savedRow = sheet.getLastRow();
    return responsePage_({ok: true, orderId: data.orderId || '', savedRow: savedRow, message: 'Order saved successfully.'});
  } catch (err) {
    console.error('Order save failed: ' + (err.stack || err));
    return responsePage_({ok: false, error: String(err)});
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function safeText_(value) {
  const valueText = value == null ? '' : String(value);
  return /^[=+@-]/.test(valueText) ? "'" + valueText : valueText;
}
