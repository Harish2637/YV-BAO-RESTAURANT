const SHEET_NAME = 'Orders';
const SPREADSHEET_ID = '';
const HEADERS = [
  'Date & Time',
  'Order ID',
  'Name',
  'Phone No',
  'Order Type',
  'Order Instruction',
  'Item',
  'Price',
  'Quantity',
  'Total',
  'Status',
];

function getSheet_() {
  const spreadsheet = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    throw new Error('No spreadsheet found. Bind this script to the target Google Sheet or set SPREADSHEET_ID.');
  }

  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    styleHeader_(sheet);
  } else {
    const existing = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    if (HEADERS.some(function(header, index) { return existing[index] !== header; })) {
      sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
      styleHeader_(sheet);
    }
  }
  styleHeader_(sheet);
  return sheet;
}

function styleHeader_(sheet) {
  sheet.getRange(1, 1, 1, HEADERS.length)
    .setFontWeight('bold')
    .setBackground('#f3f3f3');
  sheet.setFrozenRows(1);
  [155, 165, 150, 120, 130, 300, 420, 105, 105, 105, 210].forEach(function(width, index) {
    sheet.setColumnWidth(index + 1, width);
  });
}

function setupOrdersSheet() { getSheet_(); }

function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || '';
  const payloadText = e && e.parameter && e.parameter.payload;
  if (!payloadText) {
    return json_({ ok: true, service: 'YV Restaurant GPay + COD API', ready: true });
  }
  try {
    const payload = JSON.parse(payloadText);
    if (action === 'createGpayOrder') return createGpayOrder_(payload);
    if (action === 'createCashOrder') return createCashOrder_(payload);
    return json_({ ok: false, message: 'Unknown order action.' });
  } catch (error) {
    return json_({ ok: false, message: error.message || 'Invalid request.' });
  }
}

function doPost(e) {
  try {
    const body = parseRequest_(e);
    const action = body.action || body.paymentAction || '';
    if (action === 'createGpayOrder') return createGpayOrder_(body);
    if (action === 'createCashOrder') return createCashOrder_(body);
    return json_({ ok: false, message: 'Orders must use GPay or Cash on Delivery.' });
  } catch (error) {
    return json_({ ok: false, message: error.message || 'Invalid request.' });
  }
}

function createGpayOrder_(body) {
  try {
    validateOrder_(body);
    const orderId = makeOrderId_('GPAY');
    appendOrder_(body, 'GPay - Pending Confirmation', orderId);
    return json_({
      ok: true,
      orderId: orderId,
      message: 'Order saved. Complete payment in GPay; YV Restaurant will confirm the order.',
    });
  } catch (error) {
    return json_({ ok: false, message: error.message || 'GPay order could not be saved.' });
  }
}

function createCashOrder_(body) {
  try {
    validateOrder_(body);
    const orderId = makeOrderId_('COD');
    appendOrder_(body, 'Cash on Delivery - Pending', orderId);
    return json_({
      ok: true,
      orderId: orderId,
      message: 'Cash-on-delivery order placed successfully. YV Restaurant will call to confirm.',
    });
  } catch (error) {
    return json_({ ok: false, message: error.message || 'Cash-on-delivery order could not be saved.' });
  }
}

function appendOrder_(body, status, orderId) {
  const items = Array.isArray(body.items) ? body.items : [];
  const itemNames = items.map(function(item) { return clean_(item.name); }).join('\n');
  const prices = items.map(function(item) { return Number(item.price || 0); }).join('\n');
  const quantities = items.map(function(item) { return Number(item.quantity || item.qty || 1); }).join('\n');
  const total = Number(body.total || 0);
  const sheet = getSheet_();
  const row = sheet.getLastRow() + 1;

  sheet.getRange(row, 1, 1, HEADERS.length).setValues([[
    Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm a'),
    orderId,
    clean_(body.customerName || body.name),
    "'" + clean_(body.phone || body.phoneNo),
    clean_(body.orderType) || 'Pickup',
    clean_(body.notes || body.instruction),
    itemNames,
    prices,
    quantities,
    total,
    status,
  ]]);

  sheet.getRange(row, 1, 1, HEADERS.length)
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP)
    .setVerticalAlignment('top');
  // Expand the row height automatically so every food name is readable without opening the cell.
  sheet.autoResizeRows(row, 1);
}

function validateOrder_(body) {
  if (
    !clean_(body.customerName || body.name) ||
    !clean_(body.phone || body.phoneNo) ||
    !Array.isArray(body.items) ||
    body.items.length === 0 ||
    Number(body.total || 0) <= 0
  ) {
    throw new Error('Please provide customer name, phone number, and at least one item.');
  }
}

function makeOrderId_(prefix) {
  return 'YV-' + prefix + '-' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyyMMdd-HHmmss') + '-' + Math.floor(100 + Math.random() * 900);
}

function parseRequest_(e) {
  if (e && e.postData && e.postData.contents) {
    try { return JSON.parse(e.postData.contents); } catch (error) {}
  }
  return (e && e.parameter) || {};
}

function clean_(value) {
  return String(value == null ? '' : value).trim().slice(0, 500);
}

function json_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}
