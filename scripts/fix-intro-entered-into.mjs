// Первая фраза MOU (Алина, 03.12.2026): «This Agreement is entered into on the Date <дата>» вместо
// «… is signed and entered on the Date …». «Agreement» и дата уже жирные — меняется только обычный текст между ними.
//   node scripts/fix-intro-entered-into.mjs            — все шаблоны MOU из реестра
// Повтор безопасен: где фразы уже нет — пропуск.
import { getBotClients } from "./google-bot.mjs";
import { applyEdits } from "./docs-edit.mjs";
import { MOU_TEMPLATES } from "../lib/mou/config.js";

const { docs } = getBotClients();
for (const t of MOU_TEMPLATES) {
  const res = await applyEdits(docs, t.id, [
    { find: "is signed and entered on the Date", replace: "is entered into on the Date", bold: false, note: "entered into" },
  ], { label: t.label });
  console.log(JSON.stringify(res));
}
