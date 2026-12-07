import test from "node:test";
import assert from "node:assert/strict";
import { buildCommission, commissionForm, validateCommission } from "../lib/mou/commission.js";
import { COMMISSION_TEMPLATES } from "../lib/mou/config.js";
import { stripValueMarks } from "../lib/mou/helpers.js";

const PB = { name: "PRIME BRIDGE REAL ESTATE BROKERAGE - L.L.C - S.P.C", position: "Manager",
  representative: "Mikhail Slobodchikov", license: "CN-6410679", address: "Office 6, Ar Raha 8 St, MUSAFFAH, Abu Dhabi, 20335" };
const base = {
  agreementDate: "29/11/2026", unitNumber: "Manarat-B1-01-00", projectName: "Manarat Living", sellingPrice: "1,000,000",
  sellers: [{ salutation: "Mr.", name: "Petr Petrov", nationality: "Egyptian", passport: "A1", eid: "784-1", ownershipPercent: "100" }],
  buyers: [{ salutation: "Ms.", name: "Anna Ivanova", ownershipPercent: "100" }],
};

test("Commission: Продавец платит одному агентству, 2,1% по умолчанию", () => {
  const b = buildCommission({ ...base, caAgencies: [PB] });
  assert.equal(b.templateId, COMMISSION_TEMPLATES.oneAgency);
  assert.equal(b.replacements.agency1_fee, "21,000");
  assert.equal(b.replacements.agency1_fee_words, "Twenty-one thousand dirhams");
  assert.equal(b.replacements.payer_role, "Seller");
  assert.equal(b.replacements.payer_name, "Petr Petrov");
  assert.match(b.replacements.ca_date, /^\d{2}\/\d{2}\/\d{4}$/); // пусто — сегодня
  assert.notEqual(b.replacements.ca_date, "29/11/2026");
  assert.equal(buildCommission({ ...base, caDate: "05/12/2026", caAgencies: [PB] }).replacements.ca_date, "05/12/2026");
  assert.equal(b.replacements.mou_date, "29/11/2026");
  assert.equal(buildCommission({ ...base, caDate: "05/12/2026", caAgencies: [PB] }).replacements.ca_date_header, "5 December, 2026");
  assert.equal(b.replacements.payment_term, "full on the day of transfer");
  assert.equal(b.flags.payer_is_company, false);
  assert.equal(stripValueMarks(b.replacements.first_party_signature), "<<Name:>> Petr Petrov   <<Signature:>> ________________\u000b<<Date:>>");
  assert.equal(stripValueMarks(b.replacements.second_party_signature),
    "<<Name:>> Manager Mikhail Slobodchikov   <<Signature:>> ________________\u000b<<Date:>>\u000b<<Company Stamp>>");
});

test("Commission: Покупатель, два агентства, сумма вручную, срок 2 дня", () => {
  const b = buildCommission({ ...base, caPayer: "Buyer", caPaymentTerm: "two_days",
    caAgencies: [{ ...PB, name: "OTHER REAL ESTATE", fee: "23,625" }, PB] });
  assert.equal(b.templateId, COMMISSION_TEMPLATES.twoAgencies);
  assert.equal(b.replacements.payer_name, "Anna Ivanova");
  assert.equal(b.replacements.agency1_fee, "23,625");
  assert.equal(b.replacements.agency2_fee, "21,000");
  assert.equal(b.replacements.payment_term, "full within 2 (two) business days following the Transfer Date");
  const five = buildCommission({ ...base, caPaymentTerm: "within_days", caPaymentDays: "5", caAgencies: [PB] });
  assert.equal(five.replacements.payment_term, "full within 5 (five) business days following the Transfer Date");
  assert.ok(b.replacements.third_party_signature);
});

test("Commission: компания платит компании — одно агентство, без роли Seller/Buyer", () => {
  const b = buildCommission({ ...base, caPayer: "Company", caPayerCompany: { ...PB, name: "OTHER REAL ESTATE", license: "#CN-1" },
    caAgencies: [PB, PB] });
  assert.equal(b.templateId, COMMISSION_TEMPLATES.oneAgency);
  assert.equal(b.flags.payer_is_company, true);
  assert.match(stripValueMarks(b.replacements.payer_party_block), /^<<OTHER REAL ESTATE>>, represented by the Manager Mikhail Slobodchikov, authorized by the Economic license #CN-1,/);
  assert.match(b.replacements.first_party_signature, /<<Company Stamp>>/);
});

test("Commission: проверка обязательных полей", () => {
  assert.equal(validateCommission({ ...base, caAgencies: [PB] }).ok, true);
  const bad = validateCommission({ ...base, unitNumber: "", caAgencies: [{ name: "" }] });
  assert.equal(bad.ok, false);
  assert.ok(bad.errors.some((e) => e.includes("Unit Number")));
});

test("Имена файлов: у проектов из списка «<договор> <проект> <юнит>», у остальных «<договор> Unit <юнит>» — и MOU, и Commission", async () => {
  const { buildDraftTitle, normalizeForm } = await import("../lib/mou/core.js");
  const { MOU_TEMPLATES } = await import("../lib/mou/config.js");
  const data = normalizeForm({ unitNumber: "Manarat-B1-01-00" });
  assert.equal(buildDraftTitle(data, MOU_TEMPLATES[0]), "Off-plan Memorandum of Understanding (MOU) Unit Manarat-B1-01-00");
  assert.equal(buildDraftTitle(normalizeForm({ unitNumber: "GB-1204", projectName: "Gardenia Bay" }), MOU_TEMPLATES[0]),
    "Off-plan Memorandum of Understanding (MOU) Unit GB-1204");
  assert.equal(buildDraftTitle(normalizeForm({ unitNumber: "R21-0504", projectName: "the arthouse " }), MOU_TEMPLATES[0]),
    "Off-plan Memorandum of Understanding (MOU) The Arthouse R21-0504");
  assert.equal(buildCommission({ ...base, caAgencies: [PB] }).title, "Commission Agreement Manarat Living Manarat-B1-01-00");
});

test("Commission: значения в блоке компании и подписях помечены для жёлтой подсветки", () => {
  const b = buildCommission({ ...base, caAgencies: [PB] });
  assert.ok(b.replacements.second_party_signature.includes("\u27E6"));
});

test("Commission: ещё соглашения к тому же MOU берут поля из caExtra (caSlot: 2, 3…)", () => {
  const BUYER_AGENCY = { ...PB, name: "D D A REAL ESTATE L.L.C", fee: "20,475" };
  const form = { ...base, caPayer: "Seller", caAgencies: [PB], caExtra: [
    { caPayer: "Buyer", caAgencies: [BUYER_AGENCY], caWithLogo: "No" },
    { caPayer: "Company", caAgencies: [{ ...PB, fee: "5,000" }] },
  ] };
  assert.equal(commissionForm(form), form); // без caSlot — первое
  const second = commissionForm({ ...form, caSlot: 2 });
  assert.equal(second.caPayer, "Buyer");
  assert.equal(second.caWithLogo, "No");
  const b = buildCommission(second);
  assert.equal(b.replacements.payer_role, "Buyer");
  assert.equal(b.replacements.payer_name, "Anna Ivanova");
  assert.equal(b.replacements.agency1_fee, "20,475");
  assert.equal(commissionForm({ ...form, caSlot: 3 }).caPayer, "Company");
  assert.equal(commissionForm({ ...form, caSlot: 4 }).caPayer, "Seller"); // такого нет — форма как есть
});

test("Commission: процент комиссии без VAT, к сумме VAT 5%", () => {
  const b = buildCommission({ ...base, caAgencies: [{ ...PB, feePercent: "1,5" }] });
  assert.equal(b.replacements.agency1_fee, "15,750"); // 1,5% + VAT 5% от 1,000,000
  const manual = buildCommission({ ...base, caAgencies: [{ ...PB, feePercent: "1.5", fee: "12,000" }] });
  assert.equal(manual.replacements.agency1_fee, "12,000");
});

test("Commission для C3: Продавец из MOU — LUCKY HOLDING (блок, имя, подпись), без раздела Seller в форме", async () => {
  const { MOU_TEMPLATES } = await import("../lib/mou/config.js");
  const c3 = MOU_TEMPLATES.find((t) => t.fixedSeller);
  const form = { ...base, sellers: [], templateId: c3.id, caPayer: "Seller", caAgencies: [PB] };
  assert.ok(validateCommission(form).ok, validateCommission(form).errors.join("; "));
  const b = buildCommission(form);
  assert.equal(b.replacements.payer_name, "LUCKY HOLDING - F.Z.E");
  assert.match(b.replacements.payer_party_block, /^<<LUCKY HOLDING - F\.Z\.E>>, Trade License <<#46879>>/);
  assert.match(stripValueMarks(b.replacements.first_party_signature), /LUCKY HOLDING - F\.Z\.E \(shareholder – Marc Glotser\)/);
  // платит Покупатель — как обычно, из формы
  assert.equal(buildCommission({ ...form, caPayer: "Buyer" }).replacements.payer_name, "Anna Ivanova");
});

test("Commission: объект в первом абзаце — у C3 «C3 Garden - Unit N», у остальных номер юнита", async () => {
  const { MOU_TEMPLATES } = await import("../lib/mou/config.js");
  const c3 = MOU_TEMPLATES.find((t) => t.fixedSeller);
  assert.equal(buildCommission({ ...base, caAgencies: [PB] }).replacements.property_ref, "Manarat-B1-01-00");
  const c3ca = buildCommission({ ...base, unitNumber: "113", projectName: "C3 Garden Residence", templateId: c3.id, caAgencies: [PB] });
  assert.equal(c3ca.replacements.property_ref, "C3 Garden - Unit 113");
  // без templateId (сайт его раньше не присылал) — C3 узнаём по проекту
  const byProject = buildCommission({ ...base, unitNumber: "106", projectName: "C3 Garden Residence", caAgencies: [PB] });
  assert.equal(byProject.replacements.property_ref, "C3 Garden - Unit 106");
  assert.equal(c3ca.title, "Commission Agreement C3 Garden Residence Unit 113");
  assert.equal(buildCommission({ ...base, caAgencies: [PB] }).title, "Commission Agreement Manarat Living Manarat-B1-01-00");
  const { buildDraftTitle } = await import("../lib/mou/core.js");
  assert.equal(buildDraftTitle({ unitNumber: "113", projectName: "C3 Garden Residence" }, c3), "Cash Memorandum of Understanding (MOU) C3 Garden Residence Unit 113");
});
