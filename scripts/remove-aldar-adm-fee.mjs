// №3/№4 Off-plan ready ALDAR (Алина, 08.12.2026): «в шаблонах 3 и 4 убери строчки ADM fee» — строка ADM Fee из PAYMENT
// TABLE удаляется (вместо неё — ADM Registration Fee из add-aldar-fees.mjs). Бэкап перед правкой, повтор безопасен.
//   node scripts/remove-aldar-adm-fee.mjs
import { getBotClients } from "./google-bot.mjs";
import { MOU_TEMPLATES } from "../lib/mou/config.js";

const FOLDER = "1aj_s4joYlP-8QnEn8fLRTSHdFtjDs2MG";
const { docs, drive } = getBotClients();
const cellText = (cell) => cell.content.map((p) => (p.paragraph?.elements || []).map((e) => e.textRun?.content || "").join("")).join("");

for (const t of MOU_TEMPLATES.filter((x) => x.aldarFees)) {
  const d = (await docs.documents.get({ documentId: t.id })).data;
  const table = d.body.content.find((b) => b.table && JSON.stringify(b.table.tableRows[0]).includes("PAYMENT TABLE"));
  const i = table.table.tableRows.findIndex((r) => cellText(r.tableCells[0]).trim() === "ADM Fee:");
  if (i === -1) { console.log(t.label, "— строки ADM Fee уже нет"); continue; }
  const backup = await drive.files.copy({ fileId: t.id,
    requestBody: { name: `БЭКАП ${new Date().toISOString().slice(0, 10)} — ${d.title} (до удаления ADM Fee)`, parents: [FOLDER] },
    fields: "id,webViewLink" });
  console.log(t.label, "бэкап:", backup.data.webViewLink);
  await docs.documents.batchUpdate({ documentId: t.id, requestBody: { requests: [{ deleteTableRow: {
    tableCellLocation: { tableStartLocation: { index: table.startIndex }, rowIndex: i, columnIndex: 0 } } }] } });
  console.log(t.label, "− ADM Fee");
}
