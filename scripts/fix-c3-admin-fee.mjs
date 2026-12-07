// C3, строка Admin Fee (Алина, 07.12.2026): «AED 2,625 / (AED 2,500 + 5% VAT) to be paid by the Buyer to the Developer by Bank
// Transfer or Card». В шаблоне: «(AED {{developer_admin_fee_net}} + 5% VAT) » перед «to be paid» и «the » перед «Developer», обычным шрифтом;
// сумма по умолчанию 2,625 — в реестре (config.js). Оба шаблона C3. Повтор безопасен.
import { getBotClients } from "./google-bot.mjs";
import { MOU_TEMPLATES } from "../lib/mou/config.js";

const { docs } = getBotClients();
function* paras(content) {
  for (const b of content || []) {
    if (b.paragraph) yield b;
    if (b.table) for (const r of b.table.tableRows) for (const c of r.tableCells) yield* paras(c.content);
  }
}
for (const t of MOU_TEMPLATES.filter((x) => x.c3)) {
  const d = (await docs.documents.get({ documentId: t.id })).data;
  const p = [...paras(d.body.content)].find((b) => b.paragraph.elements.some((e) => e.textRun?.content.includes("{{developer_admin_fee}}")));
  if (!p) throw new Error(`${t.label}: нет строки Admin Fee`);
  const text = p.paragraph.elements.map((e) => e.textRun?.content || "").join("");
  if (text.includes("5% VAT")) { console.log(t.label, "уже сделано"); continue; }
  // первая версия (07.12): «(VAT inclusive) » → «(AED {{developer_admin_fee_net}} + 5% VAT) » (Алина: «лучше так»)
  if (text.includes("(VAT inclusive) ")) {
    const i = p.startIndex + text.indexOf("(VAT inclusive) ");
    const s = "(AED {{developer_admin_fee_net}} + 5% VAT) ";
    await docs.documents.batchUpdate({ documentId: t.id, requestBody: { requests: [
      { deleteContentRange: { range: { startIndex: i, endIndex: i + "(VAT inclusive) ".length } } },
      { insertText: { location: { index: i }, text: s } },
      { updateTextStyle: { range: { startIndex: i, endIndex: i + s.length }, textStyle: { bold: false, backgroundColor: {} }, fields: "bold,backgroundColor" } },
    ] } });
    console.log(t.label, "Admin Fee: (AED … + 5% VAT)");
    continue;
  }
  const at = (s) => { const i = text.indexOf(s); if (i === -1) throw new Error(`${t.label}: нет «${s}»`); return p.startIndex + i; };
  const dev = at(" to Developer") + " to ".length;
  const paid = at("to be paid by the ");
  const plain = (index, s) => [
    { insertText: { location: { index }, text: s } },
    { updateTextStyle: { range: { startIndex: index, endIndex: index + s.length }, textStyle: { bold: false, backgroundColor: {} }, fields: "bold,backgroundColor" } },
  ];
  // сначала дальняя вставка — ближняя не сдвигается
  await docs.documents.batchUpdate({ documentId: t.id, requestBody: { requests: [...plain(dev, "the "), ...plain(paid, "(AED {{developer_admin_fee_net}} + 5% VAT) ")] } });
  console.log(t.label, "Admin Fee: (VAT inclusive), the Developer");
}
