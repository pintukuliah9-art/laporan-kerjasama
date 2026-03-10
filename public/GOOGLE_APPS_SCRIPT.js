/**
 * GOOGLE APPS SCRIPT CODE
 * =======================
 * 
 * Salin kode di bawah ini ke editor Google Apps Script Anda.
 * Cara penggunaan:
 * 1. Buka https://script.google.com/
 * 2. Klik "New Project"
 * 3. Hapus semua kode yang ada, lalu tempelkan kode ini.
 * 4. Simpan project (Ctrl+S).
 * 5. Jalankan fungsi 'setup' sekali untuk membuat Sheet dan Kolom.
 *    - Pilih 'setup' dari dropdown di toolbar atas.
 *    - Klik 'Run'.
 *    - Berikan izin (Review Permissions -> Choose Account -> Advanced -> Go to ... (unsafe) -> Allow).
 * 6. Klik "Deploy" -> "New deployment".
 * 7. Pilih type "Web app".
 * 8. Description: "Backend SIMKER".
 * 9. Execute as: "Me".
 * 10. Who has access: "Anyone" (Penting agar aplikasi bisa akses).
 * 11. Klik "Deploy".
 * 12. Salin "Web app URL" yang muncul.
 * 13. Tempel URL tersebut di menu Pengaturan aplikasi SIMKER Anda.
 */

const SHEETS = {
  REPORTS: 'Reports',
  TRANSACTIONS: 'Transactions',
  SETTINGS: 'Settings'
};

// Kolom-kolom untuk setiap sheet
const COLS = {
  REPORTS: ['id', 'partnerName', 'month', 'year', 'status', 'updatedAt', 'json_data'],
  TRANSACTIONS: ['id', 'reportId', 'date', 'partnerName', 'type', 'category', 'amount', 'description'],
  SETTINGS: ['key', 'value']
};

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Setup Reports Sheet
  let reportsSheet = ss.getSheetByName(SHEETS.REPORTS);
  if (!reportsSheet) {
    reportsSheet = ss.insertSheet(SHEETS.REPORTS);
    reportsSheet.appendRow(COLS.REPORTS);
    reportsSheet.setFrozenRows(1);
  }

  // 2. Setup Transactions Sheet
  let transSheet = ss.getSheetByName(SHEETS.TRANSACTIONS);
  if (!transSheet) {
    transSheet = ss.insertSheet(SHEETS.TRANSACTIONS);
    transSheet.appendRow(COLS.TRANSACTIONS);
    transSheet.setFrozenRows(1);
  }

  // 3. Setup Settings Sheet
  let settingsSheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!settingsSheet) {
    settingsSheet = ss.insertSheet(SHEETS.SETTINGS);
    settingsSheet.appendRow(COLS.SETTINGS);
    settingsSheet.setFrozenRows(1);
  }
}

function doGet(e) {
  const data = getAllData();
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    const payload = params.data;
    
    if (action === 'SYNC_ALL') {
      // Full sync from client to server (overwrite server with client data)
      // Useful for initial sync
      saveAllData(payload);
    } else if (action === 'SAVE_REPORT') {
      saveRow(SHEETS.REPORTS, payload.id, reportToRow(payload));
    } else if (action === 'DELETE_REPORT') {
      deleteRow(SHEETS.REPORTS, payload.id);
    } else if (action === 'SAVE_TRANSACTION') {
      saveRow(SHEETS.TRANSACTIONS, payload.id, transactionToRow(payload));
    } else if (action === 'DELETE_TRANSACTION') {
      deleteRow(SHEETS.TRANSACTIONS, payload.id);
    } else if (action === 'BATCH_TRANSACTIONS') {
      // payload: { adds: [], deletes: [] }
      if (payload.deletes && payload.deletes.length > 0) {
        payload.deletes.forEach(id => deleteRow(SHEETS.TRANSACTIONS, id));
      }
      if (payload.adds && payload.adds.length > 0) {
        payload.adds.forEach(t => saveRow(SHEETS.TRANSACTIONS, t.id, transactionToRow(t)));
      }
    } else if (action === 'SAVE_SETTINGS') {
      saveSettings(payload);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: 'success' }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function getAllData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  const reports = getSheetData(ss, SHEETS.REPORTS, rowToReport);
  const transactions = getSheetData(ss, SHEETS.TRANSACTIONS, rowToTransaction);
  const settings = getSettingsData(ss);
  
  return { reports, transactions, settings };
}

function getSheetData(ss, sheetName, parserFn) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet || sheet.getLastRow() <= 1) return [];
  
  const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  return data.map(parserFn).filter(item => item !== null);
}

function getSettingsData(ss) {
  const sheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (!sheet || sheet.getLastRow() <= 1) return null;
  
  const data = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  const settings = {};
  data.forEach(row => {
    try {
      settings[row[0]] = JSON.parse(row[1]);
    } catch (e) {
      settings[row[0]] = row[1];
    }
  });
  
  // Reconstruct AppSettings object structure if needed, or just return the raw map
  // For this app, we expect specific keys.
  if (settings['app_settings']) return settings['app_settings'];
  return null;
}

// --- Helpers for Mapping ---

function reportToRow(r) {
  // ['id', 'partnerName', 'month', 'year', 'status', 'updatedAt', 'json_data']
  return [
    r.id,
    r.partnerName,
    r.month,
    r.year,
    r.status,
    r.updatedAt,
    JSON.stringify(r)
  ];
}

function rowToReport(row) {
  try {
    // Prefer the JSON data for full fidelity, but override with columns if they changed in backend
    const json = JSON.parse(row[6]);
    return {
      ...json,
      partnerName: row[1],
      month: row[2],
      year: row[3],
      status: row[4],
      updatedAt: Number(row[5])
    };
  } catch (e) {
    return null;
  }
}

function transactionToRow(t) {
  // ['id', 'reportId', 'date', 'partnerName', 'type', 'category', 'amount', 'description']
  return [
    t.id,
    t.reportId || '',
    t.date,
    t.partnerName,
    t.type,
    t.category,
    t.amount,
    t.description
  ];
}

function rowToTransaction(row) {
  return {
    id: row[0],
    reportId: row[1] || undefined,
    date: Number(row[2]),
    partnerName: row[3],
    type: row[4],
    category: row[5],
    amount: Number(row[6]),
    description: row[7]
  };
}

// --- CRUD Helpers ---

function saveRow(sheetName, id, rowData) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  
  // Find existing row by ID (column 0)
  let rowIndex = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id) {
      rowIndex = i + 1;
      break;
    }
  }
  
  if (rowIndex > 0) {
    // Update
    sheet.getRange(rowIndex, 1, 1, rowData.length).setValues([rowData]);
  } else {
    // Insert
    sheet.appendRow(rowData);
  }
}

function deleteRow(sheetName, id) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  const data = sheet.getDataRange().getValues();
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] == id) {
      sheet.deleteRow(i + 1);
      break;
    }
  }
}

function saveSettings(settings) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(SHEETS.SETTINGS);
  
  // Simple approach: just clear and rewrite the 'app_settings' key
  // Or find and update.
  const data = sheet.getDataRange().getValues();
  let found = false;
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === 'app_settings') {
      sheet.getRange(i + 1, 2).setValue(JSON.stringify(settings));
      found = true;
      break;
    }
  }
  
  if (!found) {
    sheet.appendRow(['app_settings', JSON.stringify(settings)]);
  }
}

function saveAllData(payload) {
  // Payload: { reports: [], transactions: [], settings: {} }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // 1. Reports
  const rSheet = ss.getSheetByName(SHEETS.REPORTS);
  rSheet.clearContents();
  rSheet.appendRow(COLS.REPORTS);
  if (payload.reports && payload.reports.length > 0) {
    const rRows = payload.reports.map(reportToRow);
    rSheet.getRange(2, 1, rRows.length, COLS.REPORTS.length).setValues(rRows);
  }
  
  // 2. Transactions
  const tSheet = ss.getSheetByName(SHEETS.TRANSACTIONS);
  tSheet.clearContents();
  tSheet.appendRow(COLS.TRANSACTIONS);
  if (payload.transactions && payload.transactions.length > 0) {
    const tRows = payload.transactions.map(transactionToRow);
    tSheet.getRange(2, 1, tRows.length, COLS.TRANSACTIONS.length).setValues(tRows);
  }
  
  // 3. Settings
  if (payload.settings) {
    saveSettings(payload.settings);
  }
}
