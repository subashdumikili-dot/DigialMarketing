const SHEET_NAME = "Website Leads";
const SPREADSHEET_ID = "1MqEYtrzRL_DbsU44vA2My2rQpS1aXGaYUIaEMMLkoBY";
const HEADERS = [
  "Timestamp",
  "Name",
  "Email",
  "Service",
  "Message",
  "Page URL",
  "Request ID"
];

function doGet() {
  return ContentService.createTextOutput("Contact form endpoint is running.");
}

function doPost(e) {
  const params = e && e.parameter ? e.parameter : {};
  const requestId = String(params.requestId || "");

  try {
    const name = cleanInput_(params.name, 200);
    const email = cleanInput_(params.email, 254);
    const service = cleanInput_(params.service, 100);
    const message = cleanInput_(params.message, 5000);
    const pageUrl = cleanInput_(params.pageUrl, 2000);

    if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response_(false, "Enter your name and a valid email address.", requestId);
    }

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = getLeadsSheet_();
      sheet.appendRow([
        new Date(),
        safeSheetText_(name),
        safeSheetText_(email),
        safeSheetText_(service),
        safeSheetText_(message),
        safeSheetText_(pageUrl),
        safeSheetText_(requestId)
      ]);
    } finally {
      lock.releaseLock();
    }

    return response_(true, "", requestId);
  } catch (error) {
    console.error(error);
    return response_(false, "We couldn't save your message. Please try again.", requestId);
  }
}

function getLeadsSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
  } else {
    const existingHeaders = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
    const requiredHeaders = HEADERS.slice(0, -1);
    if (requiredHeaders.some((header, index) => existingHeaders[index] !== header)) {
      throw new Error("The " + SHEET_NAME + " sheet has unexpected column headers.");
    }
    if (!existingHeaders[HEADERS.length - 1]) {
      sheet.getRange(1, HEADERS.length).setValue(HEADERS[HEADERS.length - 1]);
    } else if (existingHeaders[HEADERS.length - 1] !== HEADERS[HEADERS.length - 1]) {
      throw new Error("The " + SHEET_NAME + " sheet has unexpected column headers.");
    }
  }

  return sheet;
}

function cleanInput_(value, maxLength) {
  return String(value || "").trim().slice(0, maxLength);
}

function safeSheetText_(value) {
  return /^[\s\u0000-\u001f]*[=+\-@]/.test(value) ? "'" + value : value;
}

function response_(ok, message, requestId) {
  const payload = JSON.stringify({
    type: "contact-form-result",
    ok: ok,
    message: message,
    requestId: /^[a-zA-Z0-9_-]{1,80}$/.test(requestId) ? requestId : ""
  });
  const html = '<!doctype html><html><body><script>window.top.postMessage(' +
    payload +
    ', "*");</script></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
