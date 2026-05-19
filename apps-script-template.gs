const SPREADSHEET_ID = "COLE_AQUI_O_ID_DA_PLANILHA";

function doGet(e) {
  const action = e.parameter.action || "dashboard";
  const profileId = e.parameter.profile_id;

  if (action === "dashboard") {
    return jsonResponse(getDashboard(profileId));
  }

  return jsonResponse({ error: "acao_invalida" });
}

function getDashboard(profileId) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);

  return {
    kpis: rowsByProfile(ss, "Indicadores", profileId),
    funnel: rowsByProfile(ss, "Funil", profileId),
    billing: rowsByProfile(ss, "Faturamento", profileId),
    quartiles: rowsByProfile(ss, "Quartil", profileId),
    digital: rowsByProfile(ss, "Digital", profileId),
    insights: rowsByProfile(ss, "Insights", profileId)
  };
}

function rowsByProfile(ss, sheetName, profileId) {
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];

  const values = sheet.getDataRange().getValues();
  const headers = values.shift();
  const profileIndex = headers.indexOf("perfil_id");

  return values
    .filter((row) => !profileId || row[profileIndex] === profileId)
    .map((row) =>
      headers.reduce((item, header, index) => {
        item[header] = row[index];
        return item;
      }, {})
    );
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}
