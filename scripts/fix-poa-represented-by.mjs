// POA в блоке стороны (Алина, 03.12.2026): «represented by Mr(s). <имя>» вместо «has designated Mr(s). <имя>».
// В коде (core.js buildPartyBlock, config.js LUCKY_HOLDING) — сразу; в шаблонах фраза есть только у C3 (блок LUCKY HOLDING).
//   node scripts/fix-poa-represented-by.mjs — все шаблоны MOU из реестра; где фразы нет — пропуск.
import { getBotClients } from "./google-bot.mjs";
import { applyEdits } from "./docs-edit.mjs";
import { MOU_TEMPLATES } from "../lib/mou/config.js";

const { docs } = getBotClients();
for (const t of MOU_TEMPLATES) {
  const res = await applyEdits(docs, t.id, [
    { find: "has designated", replace: "represented by", bold: false, note: "represented by" },
  ], { label: t.label, pauseMs: 300 });
  if (res.done.length) console.log(JSON.stringify(res));
}
