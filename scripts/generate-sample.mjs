// Боевая генерация локально, ботовыми ключами: node scripts/generate-sample.mjs <templateId> [сценарий] [--mortgage]
// Гоняет ровно тот же код, что и сайт (formForTemplate, createMouDocument, engine v2).
// --mortgage — шаблон №2 (Off-plan mortgage): ADM-сборы ипотеки, 18 статей.
// --no-logo — как «Without logo» в разделе Template: логотип из колонтитула убирается.
import { getBotClients } from "./google-bot.mjs";
import { createMouDocument } from "../lib/google/docs.js";
import { normalizeForm, calculate, buildFlags, buildReplacementsV2, buildDraftTitle, formForTemplate } from "../lib/mou/core.js";
import { buildArticleNumbers, getArticleDefsForTemplate } from "../lib/mou/articles.js";
import { templateFor, MORTGAGE_FIELDS } from "./batch-scenarios.mjs";
import { MOU_TEMPLATES } from "../lib/mou/config.js";

const BASE = {
  agreementDate: "30/08/2026", reservationDeadline: "30/09/2026",
  projectName: "GARDENIA BAY", unitStatus: "Off-plan",
  developerName: "ALDAR DEVELOPMENT L.L.C – O.P.C",
  developerLegalName: "ALDAR PROPERTIES PJSC",
  escrowAccountName: "GARDENIA ESCROW ACCOUNT",
  propertyLocation: "Yas Island, Abu Dhabi", bedrooms: "2", areaM2: "95.5",
  propertyType: "Apartment", unitNumber: "GB-1204", parkingSpaces: "1",
  titleDeedNumber: "—",
  sellingPrice: "1,670,000", originalPrice: "1,494,050",
  paidAmountToDeveloper: "373,512.50", transferThresholdPercent: "25",
  admAdminFee: "575", transferFee: "4,000", transferFeeLabel: "Transfer Fee",
  buyerDefaultPenaltyAmount: "167,000", sellerDefaultPenaltyAmount: "167,000",
  agencyFeeSeller: "33,400", agencyFeeBuyer: "33,400",
  sellers: [{ salutation: "Mr.", name: "Ivan Petrov", nationality: "Russian Federation",
    passport: "722334455", eid: "784-1985-1234567-1", ownershipPercent: "100" }],
  buyers: [{ salutation: "Ms.", name: "Anna Ivanova", nationality: "Russian Federation",
    passport: "755667788", eid: "784-1990-7654321-2", ownershipPercent: "100" }],
  sellerAgentEnabled: "Yes", buyerAgentEnabled: "Yes",
  sellerAgentName: "PRIME BRIDGE REAL ESTATE BROKERAGE - L.L.C - S.P.C",
  sellerAgentRepresentative: "Mikhail Slobodchikov", sellerAgentLicense: "CN-6410679",
  sellerAgentAddress: "Office 6, Ar Raha 8 St, MUSAFFAH, Abu Dhabi, 20335",
  buyerAgentName: "S Q F REALTY REAL ESTATE MANAGEMENT - L.L.C - S.P.C",
  buyerAgentRepresentative: "Irina Germanovna Meidman", buyerAgentLicense: "CN-0000000",
  buyerAgentAddress: "Office 6, Ar Raha 8 St, MUSAFFAH, Abu Dhabi, 20335",
  buyerDepositEnabled: "Yes", buyerDepositCalcType: "percent", buyerDepositPercent: "10",
  buyerChequeNumber: "000123", buyerChequeDate: "30/08/2026",
  buyerChequeBank: "Emirates NBD", buyerChequeDrawnBy: "Anna Ivanova",
  buyerChequeInFavourOf: "PRIME BRIDGE REAL ESTATE BROKERAGE - L.L.C - S.P.C",
  sellerDepositEnabled: "Yes", sellerDepositCalcType: "percent", sellerDepositPercent: "10",
  sellerChequeNumber: "000456", sellerChequeDate: "30/08/2026",
  sellerChequeBank: "First Abu Dhabi Bank", sellerChequeDrawnBy: "Ivan Petrov",
  sellerChequeInFavourOf: "S Q F REALTY REAL ESTATE MANAGEMENT - L.L.C - S.P.C",
};

const SCENARIOS = {
  full: {},
  "no-deposits": { buyerDepositEnabled: "No", sellerDepositEnabled: "No" },
  "no-agents": { sellerAgentEnabled: "No", buyerAgentEnabled: "No" },
  "seller-agent-only": { buyerAgentEnabled: "No" },
  "buyer-deposit-only": { sellerDepositEnabled: "No" },
  "seller-deposit-only": { buyerDepositEnabled: "No" },
  // обе стороны по доверенности: «represented by Mr(s). …» (Алина, 03.12.2026)
  poa: {
    sellers: [{ ...BASE.sellers[0], hasPoa: "Yes", poaSalutation: "Mr.", poaName: "Sergey Smirnov",
      poaNationality: "Russian Federation", poaPassport: "733445566", poaHasEid: "Yes", poaEid: "784-1980-2345678-3" }],
    buyers: [{ ...BASE.buyers[0], hasPoa: "Yes", poaSalutation: "Mrs.", poaName: "Elena Volkova",
      poaNationality: "Kazakhstan", poaPassport: "N12345678" }],
  },
};

const MORTGAGE = process.argv.includes("--mortgage");
const [templateId, key = "full"] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
// описание шаблона — из реестра сайта (там и имя файла docTitle), для черновика вне реестра — по флагу
const TEMPLATE = MOU_TEMPLATES.find((t) => t.id === templateId) || templateFor(MORTGAGE);
if (!templateId) throw new Error("укажи ID шаблона");
if (!SCENARIOS[key]) throw new Error(`сценарии: ${Object.keys(SCENARIOS).join(", ")}`);

const { docs, drive } = getBotClients();
// суммы сборов по умолчанию из реестра — как их подставляет форма сайта (Tasleem, NOC, ADM…)
const form = { ...(TEMPLATE.defaults || {}), ...BASE, ...(MORTGAGE ? MORTGAGE_FIELDS : {}), ...SCENARIOS[key] };
const data = normalizeForm(formForTemplate(form, TEMPLATE));
const calc = calculate(data);
const flags = buildFlags(data, calc);
const numbers = buildArticleNumbers(data, [], getArticleDefsForTemplate(TEMPLATE));
const replacements = buildReplacementsV2(data, calc, numbers);

const doc = await createMouDocument({
  drive, docs, title: `ТЕСТ ${key} — ${buildDraftTitle(data, TEMPLATE)}`,
  data, rules: [], replacements, flags, templateId, engine: "v2", highlightValues: true,
  withoutLogo: process.argv.includes("--no-logo"),
});

console.log("сценарий:", key);
console.log("документ:", doc.url);
console.log(doc.remainingPlaceholders.length
  ? "НЕ ПОДСТАВЛЕНО: " + doc.remainingPlaceholders.join(", ")
  : "все плейсхолдеры подставлены");
