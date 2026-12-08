// №3 и №4 Off-plan ready ALDAR (Алина, 08.12.2026): в PAYMENT TABLE после строки ADM Fee (её оставляем) и перед
// ADM Valuation Fee — три строки из SOA Aldar:
//   Cancellation Fee: AED 959 / to be paid by the Seller on the Transfer Date by Card
//   ADM Registration Fee: AED … / (2% of the Original Price; any valuation adjustment is payable upon title deed
//     registration) to be paid by the Buyer to Aldar Development LLC – OPC on the Transfer Date by a Manager's Cheque
//   Title Deed Administration Fee: AED 925.75 / to be paid by the Buyer on the Transfer Date by Card
// Суммы — {{cancellation_fee}}, {{adm_registration_fee}}, {{title_deed_admin_fee}} (по умолчанию из реестра / 2% OP).
// Перед первой записью в шаблон — бэкап копией в папку шаблонов. Повтор безопасен: если строка уже есть — пропускает.
//   node scripts/add-aldar-fees.mjs
import { getBotClients } from "./google-bot.mjs";

const TEMPLATES = ["1F8YSRoF2CaMg-Xkc_qOl0tpul-Cmuj6EBh7ZIIVL-_A", "1lMSmtSr-4tQDX6ki7z8FPBHExwr6VbE0FbWI9sO4nuA"];
const FOLDER = "1aj_s4joYlP-8QnEn8fLRTSHdFtjDs2MG";
const { docs, drive } = getBotClients();
const YELLOW = { color: { rgbColor: { red: 1, green: 1 } } };

const ROWS = [
  { label: "Cancellation Fee:",
    value: [["AED {{cancellation_fee}}", true, true], [" / ", true], ["to be paid by the "], ["Seller", true], [" on the "],
      ["Transfer Date", true], [" by Card"]] },
  { label: "ADM Registration Fee:",
    value: [["AED {{adm_registration_fee}}", true, true], [" / ", true], ["(2% of the "], ["Original Price", true],
      ["; any valuation adjustment is payable upon title deed registration) to be paid by the "], ["Buyer", true], [" to "],
      ["Aldar Development LLC – OPC", true], [" on the "], ["Transfer Date", true], [" by a "], ["Manager's Cheque", true]] },
  { label: "Title Deed Administration Fee:",
    value: [["AED {{title_deed_admin_fee}}", true, true], [" / ", true], ["to be paid by the "], ["Buyer", true], [" on the "],
      ["Transfer Date", true], [" by Card"]] },
];

const cellText = (cell) => cell.content.map((p) => (p.paragraph?.elements || []).map((e) => e.textRun?.content || "").join("")).join("");

for (const documentId of TEMPLATES) {
  const loadTable = async () => {
    const c = (await docs.documents.get({ documentId })).data.body.content;
    return c.find((b) => b.table && JSON.stringify(b.table.tableRows[0]).includes("PAYMENT TABLE"));
  };
  async function setCell(rowIndex, col, segments) {
    const cell = (await loadTable()).table.tableRows[rowIndex].tableCells[col];
    const start = cell.content[0].startIndex;
    const end = cell.content[cell.content.length - 1].endIndex - 1;
    const requests = [];
    if (end > start) requests.push({ deleteContentRange: { range: { startIndex: start, endIndex: end } } });
    requests.push({ insertText: { location: { index: start }, text: segments.map(([t]) => t).join("") } });
    let at = start;
    for (const [t, bold = false, highlight = false] of segments) {
      requests.push({ updateTextStyle: { range: { startIndex: at, endIndex: at + t.length },
        textStyle: { bold, backgroundColor: highlight ? YELLOW : {} }, fields: "bold,backgroundColor" } });
      at += t.length;
    }
    await docs.documents.batchUpdate({ documentId, requestBody: { requests } });
  }

  const title = (await docs.documents.get({ documentId })).data.title;
  const labels = (await loadTable()).table.tableRows.map((r) => cellText(r.tableCells[0]).trim());
  const todo = ROWS.filter((r) => !labels.includes(r.label));
  if (!todo.length) { console.log(title, "— уже сделано"); continue; }

  const backup = await drive.files.copy({ fileId: documentId,
    requestBody: { name: `БЭКАП ${new Date().toISOString().slice(0, 10)} — ${title} (до строк Aldar)`, parents: [FOLDER] },
    fields: "id,webViewLink" });
  console.log(title, "бэкап:", backup.data.webViewLink);

  // вставляем по порядку, каждая — под предыдущей (первая — под ADM Fee)
  let prev = "ADM Fee:";
  for (const row of ROWS) {
    const table = await loadTable();
    const rows = table.table.tableRows.map((r) => cellText(r.tableCells[0]).trim());
    if (rows.includes(row.label)) { prev = row.label; continue; }
    const i = rows.indexOf(prev);
    if (i === -1) throw new Error(`${title}: нет строки «${prev}»`);
    await docs.documents.batchUpdate({ documentId, requestBody: { requests: [{ insertTableRow: {
      tableCellLocation: { tableStartLocation: { index: table.startIndex }, rowIndex: i, columnIndex: 0 }, insertBelow: true } }] } });
    await setCell(i + 1, 1, row.value);
    await setCell(i + 1, 0, [[row.label, true]]);
    console.log(title, "+", row.label);
    prev = row.label;
  }
}
