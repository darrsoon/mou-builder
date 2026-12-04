// Commission Agreement, п.3 (Алина, 04.12.2026): «3. Governing Law and Jurisdiction», под ним 3.1 и 3.2 —
// как на её скриншоте: заголовок жирный, текст обычный. Оба шаблона (одно и два агентства).
//   node scripts/fix-commission-governing-law.mjs
// Повтор безопасен: если заголовок уже «… and Jurisdiction» — пропуск.
import { getBotClients } from "./google-bot.mjs";
import { COMMISSION_TEMPLATES } from "../lib/mou/config.js";

const BODY = "3.1 This Agreement shall be governed by and construed in accordance with the laws of the Emirate of Abu Dhabi "
  + "and the Federal Laws of the United Arab Emirates.\n"
  + "3.2 Subject to any mandatory provisions of applicable law, the courts of the Emirate of Abu Dhabi shall have exclusive "
  + "jurisdiction to settle any dispute, claim or controversy arising out of or in connection with this Agreement, including "
  + "any question regarding its existence, validity, interpretation, performance or termination.";

const { docs } = getBotClients();
const text = (b) => b.paragraph.elements.map((e) => e.textRun?.content || "").join("");
for (const [name, documentId] of Object.entries(COMMISSION_TEMPLATES)) {
  const paras = (await docs.documents.get({ documentId })).data.body.content.filter((b) => b.paragraph);
  const hi = paras.findIndex((b) => /^3\. Governing Law/.test(text(b)));
  if (hi === -1) throw new Error(`${name}: нет заголовка п.3`);
  if (text(paras[hi]).includes("Jurisdiction")) { console.log(name, "уже сделано"); continue; }
  const head = paras[hi];
  const body = paras[hi + 1];
  if (!text(body).startsWith("This Agreement shall be governed")) throw new Error(`${name}: после заголовка не тот абзац`);
  const bStart = body.startIndex;
  const bEnd = body.endIndex - 1; // без переноса абзаца
  const hEnd = head.endIndex - 1;
  const requests = [
    // сначала абзац ниже — индексы заголовка не сдвигаются
    { deleteContentRange: { range: { startIndex: bStart, endIndex: bEnd } } },
    { insertText: { location: { index: bStart }, text: BODY } },
    { updateTextStyle: { range: { startIndex: bStart, endIndex: bStart + BODY.length },
      textStyle: { bold: false, backgroundColor: {} }, fields: "bold,backgroundColor" } },
    { insertText: { location: { index: hEnd }, text: " and Jurisdiction" } },
    { updateTextStyle: { range: { startIndex: hEnd, endIndex: hEnd + " and Jurisdiction".length },
      textStyle: { bold: true }, fields: "bold" } },
  ];
  await docs.documents.batchUpdate({ documentId, requestBody: { requests } });
  console.log(name, "п.3 заменён");
}
