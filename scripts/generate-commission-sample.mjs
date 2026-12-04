// Тестовый Commission Agreement локально, ботовыми ключами (тот же код, что и сайт, без записи в журнал):
//   node scripts/generate-commission-sample.mjs [--two]   — --two: два агентства (шаблон twoAgencies)
import { getBotClients } from "./google-bot.mjs";
import { createMouDocument } from "../lib/google/docs.js";
import { buildCommission, validateCommission } from "../lib/mou/commission.js";

const PB = { name: "PRIME BRIDGE REAL ESTATE BROKERAGE - L.L.C - S.P.C", position: "Manager",
  representative: "Mikhail Slobodchikov", license: "CN-6410679", address: "Office 6, Ar Raha 8 St, MUSAFFAH, Abu Dhabi, 20335" };
const OTHER = { name: "S Q F REALTY REAL ESTATE MANAGEMENT - L.L.C - S.P.C", position: "Manager",
  representative: "Irina Germanovna Meidman", license: "CN-0000000", address: "Office 6, Ar Raha 8 St, MUSAFFAH, Abu Dhabi, 20335" };
const form = {
  agreementDate: "04/12/2026", projectName: "The Arthouse", unitNumber: "R21-0504", sellingPrice: "1,880,000",
  sellers: [{ salutation: "Mr.", name: "Ivan Petrov", nationality: "Russian Federation", passport: "722334455",
    eid: "784-1985-1234567-1", ownershipPercent: "100" }],
  buyers: [{ salutation: "Ms.", name: "Anna Ivanova", ownershipPercent: "100" }],
  caPayer: "Seller", caAgencies: process.argv.includes("--two") ? [PB, OTHER] : [PB],
};
const v = validateCommission(form);
if (!v.ok) throw new Error(v.errors.join("; "));
const built = buildCommission(form);
const { docs, drive } = getBotClients();
const doc = await createMouDocument({ engine: "v2", drive, docs, title: `ТЕСТ — ${built.title}`, data: {}, rules: [],
  replacements: built.replacements, flags: built.flags, templateId: built.templateId, highlightValues: true });
console.log("документ:", doc.url);
console.log(doc.remainingPlaceholders.length ? "НЕ ПОДСТАВЛЕНО: " + doc.remainingPlaceholders.join(", ") : "все плейсхолдеры подставлены");
