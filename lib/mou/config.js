// Реестр шаблонов из папки «MOU» в «Автоматизации». Держим в коде, а не только
// в env: значение переменной на Vercel обратно не читается, и молчаливая ошибка
// в ней означала бы генерацию размеченного шаблона старым движком.
// engine: "v2" — шаблон с маркерами {{#if}} / {{#row}}, условия живут в документе.
// defaults — суммы сборов, которые форма подставляет при выборе шаблона; взяты из
// исходника шаблона и остаются редактируемыми (Алина, 06.09 и 13.09.2026).
// Off-plan (№1, №2): Title Deed ещё нет — в форме по умолчанию «N/A» (Даша, 04.10.2026).
// accepted — Алина проверила и приняла шаблон (27.10.2026); с 24.11 в списке все названия чёрные, отметка только для памяти.
// docTitle — имя готового файла: «<docTitle> <юнит>» (Даша, 03.10.2026).
// unitVerification — в таблице шаблона есть строка «Unit Verification / Search Certificate».
// №2 с 06.10.2026 — пересобран по чистовику Даши (docx 03.10); прежний (1VKkYr8F…) в корзине Диска с 07.10.
// №3–№6 тоже пересобраны, но в реестр войдут, когда дойдём до готовых объектов (Даша, 07.10):
// сначала доводим Off-plan. Новые ID и записи для реестра — в docs/state.md.
// Продавец C3 Garden Residence — всегда LUCKY HOLDING (комментарий Даши в эталоне: «данные по Продавцу остаются полностью»)
// partyBlock — для Commission Agreement, где платит Продавец (как в соглашениях C3); в MOU блок стоит в шаблоне (make-c3.mjs).
// Строка акционера — переносом внутри абзаца (\u000b): стороны в соглашении — нумерованный список (1), (2)…
const LUCKY_HOLDING = {
  name: "LUCKY HOLDING - F.Z.E",
  signature: "LUCKY HOLDING - F.Z.E (shareholder – Marc Glotser)",
  partyBlock: "<<LUCKY HOLDING - F.Z.E>>, Trade License <<#46879>>, Issue Date: <<13.10.2026>>, Expiry Date: <<12.10.2027>>, "
    + "Ownership rights – <<100%>>, acting through its shareholders, who are duly authorized to sign and bind the Company, namely:\u000b"
    + "• Mr. <<Marc Glotser>>, nationality: <<Germany>>, holder of Passport number: <<C3FH45JJ0>>, holder of EID Number "
    + "<<784-1993-1252785-8>>, holding <<100% ownership interest>> in the Company, represented by Mr. <<Daniyar Kussainov>> "
    + "(pursuant to a valid <<Power of Attorney)>>, nationality: <<Kazakhstan>>, holder of Passport number: <<N19034152>>, "
    + "holder of EID Number <<784-1987-6780796-3>>",
};
// у всех юнитов C3 один Project No. и тип — квартира (эталоны C3; Алина 31.10.2026: «Project No.: 2023/278930»)
const C3_PROPERTY = { projectNumber: "2023/278930", propertyType: "Apartment" };

// Порядок и номера в списке (Алина, 24.11.2026): 1–2 Off-plan, 3–4 Off-plan ready, 5–8 Ready, затем C3. В комментариях
// и в docs/state.md шаблоны называются по прежним номерам: «№3–№6» = 5–8, «№7» = 4, «№8» = 3 в списке.
const DEFAULT_TEMPLATES = [
  { id: "1qedPsMWpFLRFqjxPwuK53fXY_43AkkSC5bGc_rAXG0k", label: "1. Off-plan — cash", accepted: true, docTitle: "Off-plan Memorandum of Understanding (MOU)", engine: "v2", articles: "offplan-v2",
    defaults: { titleDeedNumber: "N/A" } },
  { id: "1tx7RSibxrjdPz3DWjCxzA7Fy_L8CHgIK4JbsJa8Fo9o", label: "2. Off-plan — mortgage", accepted: true, docTitle: "Off-plan Mortgage Memorandum of Understanding (MOU)",
    engine: "v2", articles: "offplan-mortgage-v2", mortgage: true,
    defaults: { admElectronicFee: "1,392", admValuationFee: "925.75", titleDeedNumber: "N/A" } },
  // №8 Off-plan Ready to Cash (20.11.2026): копия принятого №1, строки ADM — как в №7 (Алина 20.11): ADM Fee «2% … or as per
  // ADM valuation … by online / bank transfer after the valuation is done» и ADM Valuation Fee 1,043.75 (эталон docx
  // 1MGSsXdqVtonABR9e1H-RNFIruB8ADbYP, scripts/make-offplan-ready-cash.mjs). offplanReadyFees — ADM Fee без ADM Admin Fee,
  // в форме поля ADM Fee и ADM Valuation Fee вместо ADM Admin Fee.
  { id: "1F8YSRoF2CaMg-Xkc_qOl0tpul-Cmuj6EBh7ZIIVL-_A", label: "3. Off-plan ready ALDAR — cash", accepted: true, docTitle: "Off-plan Ready to Cash Memorandum of Understanding (MOU)",
    engine: "v2", articles: "offplan-v2", offplanReadyFees: true, noAdmElectronic: true, admValuationLabel: "ADM Valuation Fee",
    aldarFees: true,
    defaults: { admValuationFee: "1,043.75", cancellationFee: "959", titleDeedAdminFee: "925.75", titleDeedNumber: "N/A" } },
  // №3/№4 — ALDAR (Алина, 08.12.2026): в названии ALDAR, aldarFees — строки Cancellation Fee, ADM Registration Fee
  // (2% от Original Price), Title Deed Administration Fee (scripts/add-aldar-fees.mjs); строка ADM Fee удалена
  // (Алина 08.12, scripts/remove-aldar-adm-fee.mjs), поля ADM Fee в форме нет.
  // №7 Off-plan Ready to Mortgage (20.11.2026): копия принятого №2, отличия только в PAYMENT TABLE (эталон docx
  // 1UsU9DeDV8GPqrcegeZj7rHKVERSSE4su, scripts/make-offplan-ready-mortgage.mjs): ADM Fee «by online / bank transfer after the
  // valuation is done», ADM Valuation Fee 1,043.75 «on the Transfer Date by Card», без ADM Electronic Fee и ADM Verification
  // Certificate (noAdmElectronic — в форме поля нет).
  { id: "1lMSmtSr-4tQDX6ki7z8FPBHExwr6VbE0FbWI9sO4nuA", label: "4. Off-plan ready ALDAR — mortgage", accepted: true, docTitle: "Off-plan Ready to Mortgage Memorandum of Understanding (MOU)",
    engine: "v2", articles: "offplan-mortgage-v2", mortgage: true, admValuationLabel: "ADM Valuation Fee", noAdmElectronic: true,
    offplanReadyFees: true,
    aldarFees: true,
    defaults: { admValuationFee: "1,043.75", cancellationFee: "959", titleDeedAdminFee: "925.75", titleDeedNumber: "N/A" } },
  // №3 по чистовику Даши (эталон docx 1gnwGupIsGfqCCVqfqOPFfTipZRCg9CVB), на сайте с 21.10.2026; прежний — 1G8vUZTj… («УСТАРЕЛО — …»)
  { id: "1OvFwfDrZ57blOIblZCSuNa53B6xUgdfQvxsQQ-qGEbQ", label: "5. Ready — cash to cash", accepted: true, docTitle: "Cash to Cash Memorandum of Understanding (MOU)",
    engine: "v2", articles: "ready-cash-v2", ready: true,
    defaults: { admElectronicFee: "919", admValuationFee: "1,037", developerNocFee: "2,700", communityNocFee: "1,050", tasleemFee: "1,315" } },
  // №4 по чистовику Даши (эталон docx 1PF9rWkaiEcdBhlaG66pp9bLgyLsIdC9J), на сайте с 21.10.2026; прежний — 1fsVQKEK… («УСТАРЕЛО — …»)
  { id: "1OG7MFlEDx3a8RyqJbjtqBjfvhj2aMUQIplJcyaPm2Zs", label: "6. Ready — cash to mortgage", accepted: true, docTitle: "Cash to Mortgage Memorandum of Understanding (MOU)",
    engine: "v2", articles: "ready-mortgage-v2", ready: true, mortgage: true, unitVerification: true,
    defaults: { admElectronicFee: "1,392", admValuationFee: "1,037", developerNocFee: "2,700",
      communityNocFee: "1,050", unitVerificationFee: "103.50", tasleemFee: "1,315" } },
  // №5 по чистовику Даши (эталон docx 1b4vthq_LJOxddmEeWRtoAjN0khkyDIqy), на сайте с 21.10.2026 (движок v2);
  // прежний — 1hhruVEi… (старый движок, «УСТАРЕЛО — …»)
  { id: "1UTrKSLj69RrNQAgoavPCTUdU1CJ37sfK9IB9KcC6AyU", label: "7. Ready — mortgage to cash", accepted: true, docTitle: "Mortgage to Cash Memorandum of Understanding (MOU)",
    engine: "v2", articles: "ready-mortgage-cash-v2", ready: true, sellerMortgage: true,
    defaults: { admElectronicFee: "919", admValuationFee: "1,037", developerNocFee: "2,700", communityNocFee: "1,050", mortgageReleaseFee: "960", tasleemFee: "1,315" } },
  // №6 по чистовику Даши (эталон docx 1_4UtEmXwXtvikjlHmLu6t38X8Dp6mAlM), на сайте с 27.10.2026 (движок v2);
  // прежний — 1qdoj3EI… (старый движок, «УСТАРЕЛО — …»)
  { id: "1vty7EFqiiYQs2sgh8gHvxDDPexn8T63ZO4GQ3K1u8C0", label: "8. Ready — mortgage to mortgage", accepted: true, docTitle: "Mortgage to Mortgage Memorandum of Understanding (MOU)",
    engine: "v2", articles: "ready-mortgage-mortgage-v2", ready: true, mortgage: true, sellerMortgage: true,
    defaults: { admElectronicFee: "1,392", admValuationFee: "1,037", developerNocFee: "2,700", communityNocFee: "1,050", mortgageReleaseFee: "960", tasleemFee: "1,315" } },
  // C3 Garden Residence (31.10.2026, движок v2): собраны из принятых №3 / №4 по чистовикам Даши (эталоны docx
  // 1dNTgKE05qusjrDV_F4D3cPJY2oMcrLNy Cash, 1bqVyqltQq00dHCBseQ9-uWoPdK7d4TsO Mortgage), scripts/make-c3.mjs.
  // fixedSeller — Продавец закреплён шаблоном (блок LUCKY HOLDING текстом), в форме раздела Seller нет.
  // c3 — в таблице «NOC Fee» и «Admin Fee» застройщику вместо Developer / Community NOC; Tasleem Fee в C3 нет (Алина 31.10).
  // project — проект шаблона: при выборе шаблона подставляется в форму вместе с данными из PROJECTS.
  // Прежние (старый движок): 1LQ44RjV… (Cash), 1erVDJoI… (Mortgage), «УСТАРЕЛО — …».
  { id: "1PNcXp0Z7Yeh4dJ9zBInpRD3AUhPGncBXJvyS0X6UVkw", label: "C3 1. Cash — Garden Residence", accepted: true, docTitle: "Cash Memorandum of Understanding (MOU)",
    engine: "v2", articles: "ready-cash-v2", ready: true, c3: true, fixedSeller: LUCKY_HOLDING, caPropertyLabel: "C3 Garden - Unit", project: "C3 Garden Residence",
    defaults: { admElectronicFee: "925.75", admValuationFee: "1,037", developerNocFee: "5,250", developerAdminFee: "2,625",
      buyerChequeInFavourOf: LUCKY_HOLDING.name, ...C3_PROPERTY } },
  { id: "11wllgXsFKWn2eTnVic0KrW9iiwmdHmLw1JxakFmwrX0", label: "C3 2. Mortgage — Garden Residence", accepted: true, docTitle: "Mortgage Memorandum of Understanding (MOU)",
    engine: "v2", articles: "ready-mortgage-v2", ready: true, mortgage: true, unitVerification: true, c3: true, fixedSeller: LUCKY_HOLDING, caPropertyLabel: "C3 Garden - Unit",
    project: "C3 Garden Residence",
    defaults: { admElectronicFee: "1,392", admValuationFee: "1,037", developerNocFee: "5,250", developerAdminFee: "2,625",
      unitVerificationFee: "103.50", buyerChequeInFavourOf: LUCKY_HOLDING.name,
      ...C3_PROPERTY } },
];

// Убраны из выбора, файлы на месте:
// 1BsYaITx4_FvELewiKx4yquzPwkAjDYpb1SoV4bToYIo — «1.2 Off-plan — no deposit cheques».
// Шаблон №1 выдаёт тот же договор, если выключить оба security cheque, а сам №1.2
// не размечен и ушёл бы в старый пайплайн.

// Переменная окружения может только сузить или переименовать список шаблонов.
// Движок, набор статей и признак ипотеки всегда берутся из реестра в коде по id:
// иначе старое значение MOU_TEMPLATES на Vercel молча возвращало бы размеченный
// шаблон в старый пайплайн — с 27 статьями в форме и маркерами {{#if}} в договоре.
function parseTemplates() {
  const json = process.env.MOU_TEMPLATES;
  if (json) {
    try {
      const list = JSON.parse(json);
      if (Array.isArray(list) && list.length) {
        return list.map((item) => {
          const known = DEFAULT_TEMPLATES.find((t) => t.id === item.id);
          return known ? { ...item, ...known, label: item.label || known.label } : item;
        });
      }
    } catch { /* fall through to default */ }
  }
  // legacy-переменная на один шаблон: движок берём из реестра, иначе размеченный
  // шаблон уехал бы в старый пайплайн и маркеры {{#if}} попали бы в договор
  const singleId = process.env.MOU_TEMPLATE_DOC_ID;
  if (singleId) {
    const known = DEFAULT_TEMPLATES.find((t) => t.id === singleId);
    return [known || { id: singleId, label: "Standard MOU" }];
  }
  return DEFAULT_TEMPLATES;
}

export const MOU_TEMPLATES = parseTemplates();

// Шаблон для генерации по id из формы. Когда шаблонов несколько, пустой или
// неизвестный id — ошибка, а не молчаливый первый шаблон: иначе черновик готового
// объекта, загруженный без выбора шаблона, превращался в договор off-plan №1,
// а Preview показывал расчёты №1.
export const TEMPLATE_REQUIRED_ERROR = "Не выбран шаблон договора: выберите его в разделе Template.";

export function resolveTemplate(templateId, templates = MOU_TEMPLATES) {
  const found = templates.find((t) => t.id === templateId);
  if (found) return found;
  return templates.length === 1 && !templateId ? templates[0] : null;
}

export const MOU_CONFIG = {
  spreadsheetId: process.env.MOU_SPREADSHEET_ID || "168OI2_TjSLZSUpxWIkaXcCoGfgpiWa_hVh2QrN-Fzb8",
  templateDocId: MOU_TEMPLATES[0].id,
  outputFolderId: process.env.MOU_OUTPUT_FOLDER_ID || "1-gkMgBa_BQAlRC11tDacdSPElZj9vXiH",
  projectsSheet: process.env.MOU_PROJECTS_SHEET || "PROJECTS",
  listsSheet: process.env.MOU_LISTS_SHEET || "LISTS",
  logSheet: process.env.MOU_LOG_SHEET || "DRAFTS_LOG",
  rulesSheet: process.env.MOU_RULES_SHEET || "RULES",
  agentsSheet: process.env.MOU_AGENTS_SHEET || "AGENTS",
};

// Commission Agreement — отдельные шаблоны, в выбор шаблона MOU не входят.
// Копии .docx Даши (03.10): «7. … (1 agency)» и «8. … (2 agencies)» в «MOU (Prime Bridge)»
export const COMMISSION_TEMPLATES = {
  oneAgency: "13KTXRtzB0lfbjYYza4yeUBZExFQrzpO-VCHGf_aqXCA",
  twoAgencies: "1YdVvN1OhhFBtnL-Yu5WfANRDDAAKWQQkYnoXp5yQCHI",
};

export const DEFAULT_AGENT = "PRIME BRIDGE REAL ESTATE BROKERAGE - L.L.C - S.P.C";
