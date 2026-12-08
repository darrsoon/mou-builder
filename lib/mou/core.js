import { amountToWords } from "./amount-words.js";
import { DEFAULT_AGENT } from "./config.js";
import {
  bool,
  boolDefault,
  EID_PATTERN,
  formatArea,
  markValue as mv,
  formatPropertyLocation,
  money,
  moneyNoDecimals,
  n,
  parsePercent,
  partyHasEid,
  poaHasEid,
  percent,
  feeByPercent,
  s,
  sanitizeFileName,
} from "./helpers.js";
import { articleSummary, buildArticleNumbers, getArticleDefs, getArticleDefsForTemplate, DEFAULT_RULES } from "./articles.js";
import {
  SELLER_OUTSTANDING_NOC_PHRASE,
  DEPOSIT_RETURN_BOTH,
  DEPOSIT_RETURN_BUYER_ONLY,
  DEPOSIT_RETURN_SELLER_ONLY,
} from "./texts.js";

export function createEmptyParty() {
  return {
    salutation: "",
    name: "",
    nationality: "",
    passport: "",
    hasEid: false,
    eid: "",
    ownershipPercent: "100",
    hasPoa: false,
    poaSalutation: "",
    poaName: "",
    poaNationality: "",
    poaPassport: "",
    poaHasEid: false,
    poaEid: "",
  };
}

export function normalizePartyList(list) {
  const source = Array.isArray(list) ? list : [];
  const normalized = source
    .map((item) => ({
      salutation: s(item.salutation),
      name: s(item.name),
      nationality: s(item.nationality),
      passport: s(item.passport),
      // без галочки Emirates ID номер в договор не идёт, даже если остался в поле
      hasEid: partyHasEid(item),
      eid: partyHasEid(item) ? s(item.eid) : "",
      ownershipPercent: s(item.ownershipPercent),
      hasPoa: bool(item.hasPoa),
      poaSalutation: s(item.poaSalutation),
      poaName: s(item.poaName),
      poaNationality: s(item.poaNationality),
      poaPassport: s(item.poaPassport),
      poaHasEid: poaHasEid(item),
      poaEid: poaHasEid(item) ? s(item.poaEid) : "",
    }))
    .filter((item) => item.name || item.passport || item.eid);

  return normalized.length ? normalized : [createEmptyParty()];
}

export function normalizeForm(form = {}) {
  const buyerDepositEnabled = bool(form.buyerDepositEnabled);
  const sellerDepositEnabled = bool(form.sellerDepositEnabled);
  const includeArticle6 = buyerDepositEnabled || sellerDepositEnabled
    ? boolDefault(form.includeArticle6, true)
    : false;
  const unitStatus = s(form.unitStatus);
  const transferFeeLabelRaw = s(form.transferFeeLabel);
  const transferFeeLabel = unitStatus.toLowerCase() === "ready"
    ? "NOC Fee"
    : transferFeeLabelRaw;

  return {
    agreementDate: s(form.agreementDate),
    reservationDeadline: s(form.reservationDeadline),
    projectName: s(form.projectName),
    unitStatus,
    developerName: s(form.developerName),
    developerLegalName: s(form.developerLegalName),
    escrowAccountName: s(form.escrowAccountName),
    admAdminFee: n(form.admAdminFee),
    // Ready: два NOC-сбора фиксированы, но их можно поменять руками (Алина, 06.09.2026)
    developerNocFee: n(form.developerNocFee),
    communityNocFee: n(form.communityNocFee),
    unitVerificationFee: n(form.unitVerificationFee),
    // C3 Garden Residence: «Admin Fee» застройщику вместо Community NOC (эталон C3, 525 — «остаётся неизменной»)
    developerAdminFee: n(form.developerAdminFee),
    // Продавец, закреплённый шаблоном (C3: LUCKY HOLDING) — подпись в договоре (formForTemplate)
    fixedSellerSignature: s(form.fixedSellerSignature),
    // Tasleem Fee — у всех готовых, сумма неизменная (1,315), платит Покупатель (Алина, 28.10.2026)
    tasleemFee: n(form.tasleemFee),
    // №5, ипотека Продавца: сбор за снятие ипотеки и банк Продавца (Алина, 13.09.2026)
    mortgageReleaseFee: n(form.mortgageReleaseFee),
    sellerBankName: s(form.sellerBankName),
    // деньги Покупателя: свои (по умолчанию) или с кредитом / Equity Release
    buyerFunds: form.buyerFunds === "financing" ? "financing" : "own_funds",
    projectNumber: s(form.projectNumber),
    // объект свободен или сдан в аренду — в шаблоне Ready оба варианта статьи 12
    propertyRented: bool(form.propertyRented),
    annualRent: n(form.annualRent),
    tenancyEndDate: s(form.tenancyEndDate),
    // ипотечный off-plan (№2): ADM Fee вводится/правится вручную, плюс две
    // отдельные строки — электронный сбор и сертификат оценки (ответ Миши, 04.09.2026)
    admFee: n(form.admFee),
    admElectronicFee: n(form.admElectronicFee),
    admValuationFee: n(form.admValuationFee),
    // №3/№4 ALDAR (Алина, 08.12.2026): строки из SOA Aldar; ADM Registration Fee пусто — 2% от Original Price
    cancellationFee: n(form.cancellationFee),
    admRegistrationFee: n(form.admRegistrationFee),
    titleDeedAdminFee: n(form.titleDeedAdminFee),
    transferFeeLabel,
    // нет Title Deed — в договор «N/A», во всех шаблонах (Даша, 06.10.2026)
    // «N/A» по умолчанию — только не у готовых: у готового объекта номер Title Deed есть всегда (Алина, 21.10.2026);
    // «N/A» в готовом не принимаем — validateMou
    titleDeedNumber: s(form.titleDeedNumber) || (s(form.unitStatus).toLowerCase() === "ready" ? "" : "N/A"),
    propertyLocation: s(form.propertyLocation),
    bedrooms: s(form.bedrooms),
    areaM2: formatArea(s(form.areaM2)),
    propertyType: s(form.propertyType),
    unitNumber: s(form.unitNumber),
    additionalInformation: s(form.additionalInformation),
    parkingSpaces: s(form.parkingSpaces),
    sellers: normalizePartyList(form.sellers),
    buyers: normalizePartyList(form.buyers),
    originalPrice: n(form.originalPrice),
    sellingPrice: n(form.sellingPrice),
    paidAmountToDeveloper: n(form.paidAmountToDeveloper),
    amountToSeller: n(form.amountToSeller),
    amountToSellerPaymentMethod: s(form.amountToSellerPaymentMethod),
    amountToSellerChequeInFavourOf: s(form.amountToSellerChequeInFavourOf),
    transferThresholdPercent: n(form.transferThresholdPercent),
    thresholdTopUpAmount: n(form.thresholdTopUpAmount),
    remainingDeveloperBalance: n(form.remainingDeveloperBalance),
    remainingBalancePercent: n(form.remainingBalancePercent),
    transferFee: n(form.transferFee),
    agencyFeeSeller: n(form.agencyFeeSeller),
    agencyFeeBuyer: n(form.agencyFeeBuyer),
    // процент комиссии: пусто — 2,1%; сумма, вписанная руками, важнее процента
    agencyFeeSellerPercent: parsePercent(form.agencyFeeSellerPercent),
    agencyFeeBuyerPercent: parsePercent(form.agencyFeeBuyerPercent),
    sellerAgentEnabled: boolDefault(form.sellerAgentEnabled, true),
    buyerAgentEnabled: boolDefault(form.buyerAgentEnabled, true),
    sellerAgentName: s(form.sellerAgentName) || DEFAULT_AGENT,
    buyerAgentName: s(form.buyerAgentName) || DEFAULT_AGENT,
    sellerAgentFeeEnabled: boolDefault(form.sellerAgentFeeEnabled, true),
    buyerAgentFeeEnabled: boolDefault(form.buyerAgentFeeEnabled, true),
    sellerAgentRepresentative: s(form.sellerAgentRepresentative),
    sellerAgentPosition: s(form.sellerAgentPosition),
    sellerAgentLicense: s(form.sellerAgentLicense),
    sellerAgentAddress: s(form.sellerAgentAddress),
    buyerAgentRepresentative: s(form.buyerAgentRepresentative),
    buyerAgentPosition: s(form.buyerAgentPosition),
    buyerAgentLicense: s(form.buyerAgentLicense),
    buyerAgentAddress: s(form.buyerAgentAddress),
    buyerChequeThirdParty: bool(form.buyerChequeThirdParty),
    sellerChequeThirdParty: bool(form.sellerChequeThirdParty),
    buyerDepositEnabled,
    buyerDepositCalcType: s(form.buyerDepositCalcType),
    buyerDepositPercent: n(form.buyerDepositPercent),
    buyerDepositFixedAmount: n(form.buyerDepositFixedAmount),
    buyerDefaultPenaltyAmount: n(form.buyerDefaultPenaltyAmount),
    buyerChequeNumber: s(form.buyerChequeNumber),
    buyerChequeDate: s(form.buyerChequeDate),
    buyerChequeBank: s(form.buyerChequeBank),
    buyerChequeDrawnBy: s(form.buyerChequeDrawnBy),
    buyerChequeInFavourOf: s(form.buyerChequeInFavourOf),
    buyerChequeTiming: s(form.buyerChequeTiming),
    buyerChequeDays: s(form.buyerChequeDays),
    sellerDepositEnabled,
    sellerDepositCalcType: s(form.sellerDepositCalcType),
    sellerDepositPercent: n(form.sellerDepositPercent),
    sellerDepositFixedAmount: n(form.sellerDepositFixedAmount),
    sellerDefaultPenaltyAmount: n(form.sellerDefaultPenaltyAmount),
    sellerChequeNumber: s(form.sellerChequeNumber),
    sellerChequeDate: s(form.sellerChequeDate),
    sellerChequeBank: s(form.sellerChequeBank),
    sellerChequeDrawnBy: s(form.sellerChequeDrawnBy),
    sellerChequeInFavourOf: s(form.sellerChequeInFavourOf),
    sellerChequeTiming: s(form.sellerChequeTiming),
    sellerChequeDays: s(form.sellerChequeDays),
    // дату подписи в договор не ставим (Даша, 06.10.2026) — блок Signatures убран из формы,
    // даже если в старом черновике дата осталась, она не печатается
    sellerSignatureDate: "",
    buyerSignatureDate: "",
    includeArticle6,
    includeArticle7: boolDefault(form.includeArticle7, true),
    includeArticle8: boolDefault(form.includeArticle8, true),
    includeArticle9: includeArticle6 ? boolDefault(form.includeArticle9, true) : false,
    includeArticle18: boolDefault(form.includeArticle18, true),
    excludedArticleKeys: normalizeExcludedArticles(form.excludedArticleKeys),
  };
}

function normalizeExcludedArticles(value) {
  const arr = Array.isArray(value) ? value : [];
  return Array.from(new Set(arr.map((item) => s(item)).filter(Boolean)));
}

// Ипотечный шаблон и готовый объект: ADM Fee — это ровно 2% от Selling Price
// или оценка ADM,
// админ-часть в нём отдельной строкой нет. Проект из справочника подставляет
// admAdminFee (обычно 575) в скрытое поле формы, и без этой очистки она молча
// приплюсовывалась к ADM Fee.
export function formForTemplate(form, template) {
  // №7, №8 (Off-plan ready): ADM Fee — 2% или оценка ADM, без ADM Admin Fee, как в ипотечных (Алина, 20.11.2026)
  let out = template?.mortgage || template?.ready || template?.offplanReadyFees ? { ...form, admAdminFee: "" } : form;

  // Off-plan: у строящегося объекта Title Deed нет — пустое поле уходит в договор как «N/A»
  // (только шаблоны с таким умолчанием в реестре — №1 и №2; у №5, №6, C3 признака ready нет)
  // в форме у Off-plan поле только для чтения (07.10.2026) — «N/A» всегда, даже если в черновике остался номер
  if (template?.defaults?.titleDeedNumber) {
    out = { ...out, titleDeedNumber: template.defaults.titleDeedNumber };
  }

  // Ready: в шаблоне зашит Manager's Cheque, выбора способа оплаты нет (Алина, 06.09.2026).
  if (template?.ready) {
    // и статус объекта — всегда Ready (от него Type of Area «Residential - Household Living», NOC), даже если в форме
    // или черновике осталось Off-Plan (21.10.2026)
    out = { ...out, unitStatus: "Ready", amountToSellerPaymentMethod: "manager_cheque", amountToSellerChequeInFavourOf: "" };
    // «N/A» в Title Deed у готового — как пустое поле (например, остался в старом черновике)
    if (/^n\s*\/?\s*a$/i.test(String(out.titleDeedNumber || "").trim())) out = { ...out, titleDeedNumber: "" };
  }

  // Продавец закреплён шаблоном (C3 Garden Residence — LUCKY HOLDING, Алина 31.10.2026): блок Продавца в шаблоне
  // текстом, в форме раздела Seller нет. Имя — для чека «in favour of», журнала и проверок; депозит только у Покупателя.
  if (template?.fixedSeller) {
    const seller = template.fixedSeller;
    out = {
      ...out,
      sellers: [{ salutation: "", name: seller.name, nationality: "", passport: "", ownershipPercent: "100" }],
      fixedSellerSignature: seller.signature,
      sellerDepositEnabled: "No",
      buyerChequeInFavourOf: String(out.buyerChequeInFavourOf || "").trim() || seller.name,
    };
  }

  // Движок v2: набор статей задан самим шаблоном. Убрать можно только те статьи,
  // вокруг которых в документе стоит условие, — это статьи про депозит, они уходят
  // по {{#if any_deposit}}. Любое другое исключение сдвигало бы нумерацию, а текст
  // статьи оставался бы в договоре: получался заголовок «Article » без номера.
  if (template?.engine === "v2") {
    const noDeposits = String(out.buyerDepositEnabled) === "No" && String(out.sellerDepositEnabled) === "No";
    out = {
      ...out,
      excludedArticleKeys: noDeposits
        ? ["article_security_deposit_number", "article_deposit_release_number"]
        : [],
      includeArticle6: !noDeposits,
      includeArticle7: true,
      includeArticle8: true,
      includeArticle9: !noDeposits,
      includeArticle18: true,
    };
  }

  return out;
}

export function calculate(data) {
  const isReady = String(data.unitStatus || "").toLowerCase() === "ready";
  const admAdminFee = data.admAdminFee !== "" ? data.admAdminFee : "";
  const admFeeBase = data.sellingPrice !== "" ? data.sellingPrice : "";

  // Ручное значение из формы перекрывает формулу. Без админ-части (ипотечный
  // шаблон, где она отдельной строкой) — чистые 2% от Selling Price.
  const admFee = data.admFee !== ""
    ? data.admFee
    : admFeeBase !== "" ? admFeeBase * 0.02 + (admAdminFee !== "" ? admAdminFee : 0) : "";

  // №3/№4 ALDAR: ADM Registration Fee — 2% от Original Price, до филса; ручное значение перекрывает
  const admRegistrationFee = data.admRegistrationFee !== ""
    ? data.admRegistrationFee
    : data.originalPrice !== "" ? Math.round(data.originalPrice * 2) / 100 : "";

  const requiredThresholdAmount = isReady ? "" :
    data.originalPrice !== "" && data.transferThresholdPercent !== ""
      ? (data.originalPrice * data.transferThresholdPercent) / 100
      : "";
  // Значение из формы тоже прижимаем к нулю: отрицательный добор порога
  // в договоре означал бы, что покупатель что-то доплачивает со знаком минус
  const thresholdTopUpAmount = isReady ? "" :
    data.thresholdTopUpAmount !== ""
      ? Math.max(data.thresholdTopUpAmount, 0)
      : requiredThresholdAmount !== "" && data.paidAmountToDeveloper !== ""
        ? Math.max(requiredThresholdAmount - data.paidAmountToDeveloper, 0)
        : "";
  const remainingDeveloperBalance = isReady ? "" :
    data.remainingDeveloperBalance !== ""
      ? Math.max(data.remainingDeveloperBalance, 0)
      : data.originalPrice !== "" && data.paidAmountToDeveloper !== "" && thresholdTopUpAmount !== ""
        ? Math.max(data.originalPrice - data.paidAmountToDeveloper - thresholdTopUpAmount, 0)
        : "";

  // процент остатка в строке «Remaining balance of N% …»: по умолчанию — доля остатка от Original Price,
  // в форме можно вписать свой (Даша, 07.10.2026); посчитанный — до целого, как в драфтах «75%» (Алина, 08.10)
  const remainingBalancePercent = isReady ? "" :
    data.remainingBalancePercent !== ""
      ? data.remainingBalancePercent
      : remainingDeveloperBalance !== "" && data.originalPrice !== "" && data.originalPrice > 0
      ? Math.round((remainingDeveloperBalance / data.originalPrice) * 100)
      : data.transferThresholdPercent !== ""
        ? 100 - data.transferThresholdPercent
        : "";
  const amountToSeller = isReady
    ? (data.sellingPrice !== "" ? data.sellingPrice : data.amountToSeller)
    : data.sellingPrice !== "" && thresholdTopUpAmount !== "" && remainingDeveloperBalance !== ""
      ? data.sellingPrice - thresholdTopUpAmount - remainingDeveloperBalance
      : data.amountToSeller;

  const agencyFeeSeller = data.agencyFeeSeller !== "" ? data.agencyFeeSeller : feeByPercent(data.sellingPrice, data.agencyFeeSellerPercent ?? "");
  const agencyFeeBuyer = data.agencyFeeBuyer !== "" ? data.agencyFeeBuyer : feeByPercent(data.sellingPrice, data.agencyFeeBuyerPercent ?? "");
  const buyerDepositAmount = calcDeposit(
    data.buyerDepositEnabled,
    data.buyerDepositCalcType,
    data.buyerDepositPercent,
    data.buyerDepositFixedAmount,
    data.sellingPrice,
  );
  const sellerDepositAmount = calcDeposit(
    data.sellerDepositEnabled,
    data.sellerDepositCalcType,
    data.sellerDepositPercent,
    data.sellerDepositFixedAmount,
    data.sellingPrice,
  );

  const buyerDefaultPenaltyAmount = data.buyerDefaultPenaltyAmount !== "" 
    ? data.buyerDefaultPenaltyAmount 
    : data.sellingPrice !== "" ? data.sellingPrice * 0.1 : "";
  const sellerDefaultPenaltyAmount = data.sellerDefaultPenaltyAmount !== "" 
    ? data.sellerDefaultPenaltyAmount 
    : data.sellingPrice !== "" ? data.sellingPrice * 0.1 : "";

  const buyerPenalty80 = buyerDefaultPenaltyAmount !== "" ? buyerDefaultPenaltyAmount * 0.8 : "";
  const buyerPenalty20 = buyerDefaultPenaltyAmount !== "" ? buyerDefaultPenaltyAmount * 0.2 : "";
  const sellerPenalty80 = sellerDefaultPenaltyAmount !== "" ? sellerDefaultPenaltyAmount * 0.8 : "";
  const sellerPenalty20 = sellerDefaultPenaltyAmount !== "" ? sellerDefaultPenaltyAmount * 0.2 : "";

  // v2: liquidated damages = свой депозит, если есть, иначе депозит другой стороны
  // Депозитов нет вообще — берём сумму штрафа за дефолт, иначе в договоре
  // осталось бы «shall pay AED  as liquidated damages» без суммы.
  const buyerLiquidatedDamages = buyerDepositAmount !== "" ? buyerDepositAmount
    : sellerDepositAmount !== "" ? sellerDepositAmount : buyerDefaultPenaltyAmount;
  const sellerLiquidatedDamages = sellerDepositAmount !== "" ? sellerDepositAmount
    : buyerDepositAmount !== "" ? buyerDepositAmount : sellerDefaultPenaltyAmount;
  const buyerLd80 = buyerLiquidatedDamages === "" ? "" : data.sellerAgentEnabled ? buyerLiquidatedDamages * 0.8 : buyerLiquidatedDamages;
  const buyerLd20 = buyerLiquidatedDamages === "" || !data.sellerAgentEnabled ? "" : buyerLiquidatedDamages * 0.2;
  const sellerLd80 = sellerLiquidatedDamages === "" ? "" : data.buyerAgentEnabled ? sellerLiquidatedDamages * 0.8 : sellerLiquidatedDamages;
  const sellerLd20 = sellerLiquidatedDamages === "" || !data.buyerAgentEnabled ? "" : sellerLiquidatedDamages * 0.2;

  return {
    admAdminFee,
    admFeeBase,
    admFee,
    admRegistrationFee,
    remainingBalancePercent,
    agencyFeeSeller,
    agencyFeeBuyer,
    requiredThresholdAmount,
    thresholdTopUpAmount,
    remainingDeveloperBalance,
    amountToSeller,
    buyerDepositAmount,
    buyerDeposit80: data.sellerAgentEnabled
      ? (buyerDepositAmount !== "" ? buyerDepositAmount * 0.8 : buyerPenalty80)
      : (buyerDepositAmount !== "" ? buyerDepositAmount : buyerDefaultPenaltyAmount),
    buyerDeposit20: data.sellerAgentEnabled
      ? (buyerDepositAmount !== "" ? buyerDepositAmount * 0.2 : buyerPenalty20)
      : "",
    sellerDepositAmount,
    sellerDeposit80: data.buyerAgentEnabled
      ? (sellerDepositAmount !== "" ? sellerDepositAmount * 0.8 : sellerPenalty80)
      : (sellerDepositAmount !== "" ? sellerDepositAmount : sellerDefaultPenaltyAmount),
    sellerDeposit20: data.buyerAgentEnabled
      ? (sellerDepositAmount !== "" ? sellerDepositAmount * 0.2 : sellerPenalty20)
      : "",
    buyerDefaultPenaltyAmount,
    sellerDefaultPenaltyAmount,
    buyerLiquidatedDamages,
    sellerLiquidatedDamages,
    buyerLd80,
    buyerLd20,
    sellerLd80,
    sellerLd20,
    sellingPriceFormatted: money(data.sellingPrice),
  };
}

export function calcDeposit(enabled, calcType, depositPercent, fixedAmount, sellingPrice) {
  if (!enabled) return "";
  const type = String(calcType || "").toLowerCase();
  if (type.includes("fixed")) return fixedAmount !== "" ? fixedAmount : "";
  if (depositPercent !== "" && sellingPrice !== "") return (sellingPrice * depositPercent) / 100;
  return "";
}

export function buildReplacements(data, calc, articleNumbers) {
  const r = { ...articleNumbers };

  r.agreement_date = data.agreementDate;
  r.agreement_date_long = formatLongDate(data.agreementDate);
  r.seller_party_block = buildPartyBlock(data.sellers);
  r.buyer_party_block = buildPartyBlock(data.buyers);
  r.seller_name = getMainPartyName(data.sellers);
  r.buyer_name = getMainPartyName(data.buyers);
  r.developer_name = data.developerName;
  r.developer_legal_name = data.developerLegalName;
  r.escrow_account_name = data.escrowAccountName;
  r.seller_agent_name = data.sellerAgentName;
  r.buyer_agent_name = data.buyerAgentName;
  r.type_of_area = getTypeOfArea(data.projectName, data.unitStatus);
  r.title_deed_number = data.titleDeedNumber;
  r.property_location = formatPropertyLocation(data.propertyLocation);
  r.bedrooms = data.bedrooms;
  r.area_m2 = data.areaM2;
  r.property_type = data.propertyType;
  r.project_name = data.projectName;
  r.unit_status = data.unitStatus;
  r.unit_number = data.unitNumber;
  r.additional_information = data.additionalInformation;
  r.parking_spaces = data.parkingSpaces;
  r.original_price = money(data.originalPrice);
  r.selling_price = money(data.sellingPrice);
  r.amount_to_seller = money(calc.amountToSeller);
  r.threshold_top_up_amount = money(calc.thresholdTopUpAmount);
  r.remaining_developer_balance = money(calc.remainingDeveloperBalance);
  r.transfer_threshold_percent = percent(data.transferThresholdPercent);
  r.remaining_balance_percent = percent(calc.remainingBalancePercent);
  r.required_threshold_amount = money(calc.requiredThresholdAmount);
  r.paid_amount_to_developer = money(data.paidAmountToDeveloper);
  r.transfer_fee_label = data.transferFeeLabel || "Transfer Fee";
  r.transfer_fee = money(data.transferFee);
  r.seller_outstanding_noc_phrase = shouldUseNoc(data) ? SELLER_OUTSTANDING_NOC_PHRASE : "";
  r.adm_fee = money(calc.admFee);
  r.adm_fee_base = money(calc.admFeeBase);
  r.adm_fee_base_label = "Selling Price";
  r.adm_admin_fee = moneyNoDecimals(calc.admAdminFee);
  r.adm_fee_payee = data.developerName || "Abu Dhabi Municipality";
  r.developer_noc_fee = money(data.developerNocFee);
  r.community_noc_fee = money(data.communityNocFee);
  r.unit_verification_fee = money(data.unitVerificationFee);
  r.tasleem_fee = money(data.tasleemFee);
  r.developer_admin_fee = money(data.developerAdminFee);
  // C3: «(AED 2,500+VAT)» — сумма без VAT из Admin Fee (Алина, 07.12.2026)
  r.developer_admin_fee_net = data.developerAdminFee === "" ? "" : money(Math.round((data.developerAdminFee / 1.05) * 100) / 100);
  r.mortgage_release_fee = money(data.mortgageReleaseFee);
  r.seller_bank_name = data.sellerBankName;
  r.project_number = data.projectNumber;
  r.annual_rent = money(data.annualRent);
  r.annual_rent_words = amountToWords(data.annualRent);
  r.tenancy_end_date = formatLongDate(data.tenancyEndDate, "en-GB");
  r.adm_electronic_fee = money(data.admElectronicFee);
  r.adm_valuation_fee = money(data.admValuationFee);
  r.cancellation_fee = money(data.cancellationFee);
  r.adm_registration_fee = money(calc.admRegistrationFee);
  r.title_deed_admin_fee = money(data.titleDeedAdminFee);
  r.agency_fee_seller = money(calc.agencyFeeSeller);
  r.agency_fee_buyer = money(calc.agencyFeeBuyer);
  r.buyer_security_deposit_table_line = buildDepositTableLine("Buyer", data, calc);
  r.seller_security_deposit_table_line = buildDepositTableLine("Seller", data, calc);
  r.buyer_security_deposit_article6_block = buildDepositArticleBlock("Buyer", data, calc);
  r.seller_security_deposit_article6_block = buildDepositArticleBlock("Seller", data, calc);
  r.security_deposit_return_block = buildDepositReturnBlock(data);
  r.buyer_deposit_80_percent_amount = money(calc.buyerDeposit80);
  r.buyer_deposit_20_percent_amount = money(calc.buyerDeposit20);
  r.seller_deposit_80_percent_amount = money(calc.sellerDeposit80);
  r.seller_deposit_20_percent_amount = money(calc.sellerDeposit20);
  r.buyer_default_penalty_amount = money(calc.buyerDefaultPenaltyAmount);
  r.seller_default_penalty_amount = money(calc.sellerDefaultPenaltyAmount);
  r.buyer_distribution_phrase = data.buyerDepositEnabled 
    ? "The forfeited <<Security Deposit>> shall be distributed as follows:" 
    : "The above amount shall be distributed as follows:";
  r.seller_distribution_phrase = data.sellerDepositEnabled 
    ? "The forfeited <<Security Deposit>> shall be distributed as follows:" 
    : "The above amount shall be distributed as follows:";
  r.reservation_deadline = data.reservationDeadline;
  // Article 5 в шаблоне пишет дату словами по-британски: «15 January 2026»
  r.reservation_deadline_long = formatLongDate(data.reservationDeadline, "en-GB");
  r.seller_signature_name = getSignatureName(data.sellers);
  r.buyer_signature_name = getSignatureName(data.buyers);
  // дату подписи в договор не ставим, пока её не ввели в разделе Signatures (03.10)
  r.seller_signature_date = data.sellerSignatureDate;
  r.buyer_signature_date = data.buyerSignatureDate;

  return r;
}

function shouldUseNoc(data) {
  const label = String(data?.transferFeeLabel || "").toLowerCase();
  const unitStatus = String(data?.unitStatus || "").toLowerCase();
  return label.includes("noc") || unitStatus === "ready";
}

export function buildDepositTableLine(side, data, calc) {
  const p = side.toLowerCase();
  if (!data[`${p}DepositEnabled`]) return "";
  const amount = calc[`${p}DepositAmount`];
  if (amount === "") return "";
  const calcType = String(data[`${p}DepositCalcType`] || "").toLowerCase();
  const depositPercent = data[`${p}DepositPercent`];
  // как в №1: жёлтым только сумма с AED, жирным сумма и термины; в шаблонах №3–№6 плейсхолдер строки
  // обычного начертания (scripts/fix-deposit-line-style.mjs), жирное — по маркерам << >> (Алина, 07.10)
  const cheque = side === "Buyer"
    ? "<<Security Deposit>> cheque issued by the <<Buyer>> in favour of the <<Seller>>"
    : "<<Security Deposit>> cheque issued by the <<Seller>> in favour of the <<Buyer>>";
  const sum = `<<${mv(`AED ${money(amount)}`)} />>`;
  if (calcType.includes("fixed")) return `${sum} (${cheque})`;
  return `${sum} (${percent(depositPercent)}% of the <<Selling Price>>, ${cheque})`;
}

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

function numberToWords(num) {
  const n = parseInt(num, 10);
  if (isNaN(n)) return "";
  if (n < 20) return WORDS[n];
  if (n < 100) {
    return TENS[Math.floor(n / 10)] + (n % 10 !== 0 ? " " + WORDS[n % 10] : "");
  }
  return String(n);
}

export function buildDepositArticleBlock(side, data, calc) {
  const p = side.toLowerCase();
  if (!data[`${p}DepositEnabled`]) return "";
  const amount = calc[`${p}DepositAmount`];
  if (amount === "") return "";
  const isDelayed = data[`${p}ChequeTiming`] === "Delayed (within X days)";
  const chequeDays = data[`${p}ChequeDays`] || "";
  
  let firstWord = "Upon signing this agreement,";
  if (side === "Seller" && data.buyerDepositEnabled) {
    firstWord = "Similarly, upon signing this agreement,";
  }

  let heldByText = "";
  if (data.buyerAgentEnabled && data.sellerAgentEnabled) {
    const agent = side === "Buyer" ? data.buyerAgentName : data.sellerAgentName;
    heldByText = `<<${agent}>> as stakeholder`;
  } else if (data.buyerAgentEnabled || data.sellerAgentEnabled) {
    const agent = data.buyerAgentEnabled ? data.buyerAgentName : data.sellerAgentName;
    heldByText = `<<${agent}>> as stakeholder`;
  } else {
    heldByText = side === "Buyer" ? "the <<Seller>>" : "the <<Buyer>>";
  }

  if (String(data[`${p}ChequeTiming`] || "").toLowerCase().includes("later")) {
    return `${firstWord} the <<${side}>> undertakes to pay a sum of <<AED ${money(amount)}>> as a holding <<Security Deposit>> cheque. This cheque is to secure the purchase of the <<Property>> and will be held by ${heldByText} until the <<Transfer Date>> in accordance with the terms of this <<MOU>>.`;
  }

  if (isDelayed) {
    return `${firstWord} the <<${side}>> undertakes to provide a sum of <<AED ${money(amount)}>> as a holding <<Security Deposit cheque>> within <<${chequeDays} (${numberToWords(chequeDays)}) calendar days>> from the date of this MOU. This cheque is to secure the purchase of the <<Property>> and will be held by ${heldByText} until the <<Transfer Date>> in accordance with the terms of this <<MOU>>.`;
  }

  return `${firstWord} the <<${side}>> undertakes to pay a sum of <<AED ${money(amount)}>> as a holding <<Security Deposit cheque>> by cheque No. <<${data[`${p}ChequeNumber`]}>> dated <<${data[`${p}ChequeDate`]}>>, issued by <<${data[`${p}ChequeBank`]}>>, drawn by <<${data[`${p}ChequeDrawnBy`]}>> in favour of <<${data[`${p}ChequeInFavourOf`]}>>. This cheque is to secure the purchase of the <<Property>> and will be held by ${heldByText} until the <<Transfer Date>> in accordance with the terms of this <<MOU>>.`;
}

export function buildDepositReturnBlock(data) {
  if (data.buyerDepositEnabled && data.sellerDepositEnabled) return DEPOSIT_RETURN_BOTH;
  if (data.buyerDepositEnabled) return DEPOSIT_RETURN_BUYER_ONLY;
  if (data.sellerDepositEnabled) return DEPOSIT_RETURN_SELLER_ONLY;
  return "";
}

export function buildPartyBlock(partyList) {
  return (partyList || [])
    .map((person) => {
      let text = "";
      const salutation = person.salutation;
      // значения из формы помечены mv(): в договоре они выделяются жёлтым
      if (person.name) text += salutation ? `${mv(salutation)} <<${mv(person.name)}>>` : `<<${mv(person.name)}>>`;
      if (person.nationality) text += `, nationality: <<${mv(person.nationality)}>>`;
      if (person.passport) text += `, holder of Passport number: <<${mv(person.passport)}>>`;
      if (person.eid) text += `, holder of EID Number <<${mv(person.eid)}>>`;
      if (person.ownershipPercent) text += `, Ownership rights – <<${mv(`${person.ownershipPercent}%`)}>>`;
      if (person.hasPoa && person.poaName) {
        // обращение POA — из формы (Mr. / Mrs. / Ms., Алина 20.11.2026); в старых черновиках его нет — «Mr(s).»
        const poaTitle = person.poaSalutation ? mv(person.poaSalutation) : "Mr(s).";
        text += `, represented by ${poaTitle} <<${mv(person.poaName)}>> (pursuant to a valid Power of Attorney)`;
        if (person.poaNationality) text += `, nationality: <<${mv(person.poaNationality)}>>`;
        if (person.poaPassport) text += `, holder of Passport number: <<${mv(person.poaPassport)}>>`;
        if (person.poaEid) text += `, holder of EID Number <<${mv(person.poaEid)}>>`;
      }
      return text;
    })
    .filter(Boolean)
    .join(", and\n");
}

export function getMainPartyName(partyList) {
  return (partyList || []).map((p) => p.name).filter(Boolean).join(" and ");
}

export function getOwnershipTotal(partyList) {
  return (partyList || []).reduce((sum, p) => {
    const parsed = n(p.ownershipPercent);
    return sum + (parsed === "" ? 0 : parsed);
  }, 0);
}

export function getSignatureName(partyList) {
  return (partyList || [])
    .map((p) => (p.hasPoa && p.poaName ? p.poaName : p.name))
    .filter(Boolean)
    .join(" and ");
}

export function getTypeOfArea(projectName, unitStatus = "") {
  const project = String(projectName || "").trim().toLowerCase();
  if (project.includes("c3") || project.includes("garden residence")) return "Residential - Household Living";
  // готовые объекты — как в эталоне №3 (Алина, 21.10.2026)
  if (String(unitStatus || "").trim().toLowerCase() === "ready") return "Residential - Household Living";
  return "Residential";
}

export function formatLongDate(value, locale = "en-US") {
  const raw = String(value || "").trim();
  const match = raw.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!match) return raw;

  const [, day, month, year] = match;
  const date = new Date(Number(year), Number(month) - 1, Number(day));
  if (Number.isNaN(date.getTime())) return raw;

  return new Intl.DateTimeFormat(locale, {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

// Имя готового файла: «Off-plan Memorandum of Understanding (MOU) <юнит>» —
// название договора из реестра шаблонов и номер юнита (Даша, 03.10.2026)
// В имени файла MOU и Commission Agreement — «Unit <юнит>», без проекта (Алина, 24.11.2026):
// «Off-plan Memorandum of Understanding (MOU) Unit GB-1204», «Commission Agreement Unit 113»
// имя файла (Алина, 28.11.2026: «название проекта+юнит, но не для всех проектов»): у проектов из списка —
// «<договор> <проект> <юнит>» («… The Arthouse R21-…»), у остальных как было — «<договор> Unit <юнит>»
export const PROJECTS_NAMED_IN_FILE = [
  "Al Naseem", "Fahid Beach House", "Fahid Beach Residences", "Fahid Beach Terraces", "Mamsha Gardens",
  "Manarat Living", "Mandarin Oriental Residences", "NOBU Residences", "Nouran Living", "The Arthouse",
  "The Row Saadiyat", "The Source", "Vida Residences", "Yas Golf Collection", "Yas Living",
];
const NAMED_IN_FILE = new Map(PROJECTS_NAMED_IN_FILE.map((p) => [p.toLowerCase(), p]));
// с проектом и словом Unit: «… C3 Garden Residence Unit 113» (Алина, 28.11.2026)
export const PROJECTS_NAMED_WITH_UNIT = ["C3 Garden Residence"];
const NAMED_WITH_UNIT = new Map(PROJECTS_NAMED_WITH_UNIT.map((p) => [p.toLowerCase(), p]));

export function fileUnitName(data) {
  if (!data?.unitNumber) return "";
  const project = String(data.projectName || "").trim();
  const key = project.toLowerCase();
  if (NAMED_WITH_UNIT.has(key)) return `${NAMED_WITH_UNIT.get(key)} Unit ${data.unitNumber}`;
  const named = NAMED_IN_FILE.get(key);
  return named ? `${named} ${data.unitNumber}` : `Unit ${data.unitNumber}`;
}

export function buildDraftTitle(data, template) {
  const docTitle = template?.docTitle || "Memorandum of Understanding (MOU)";
  return sanitizeFileName([docTitle, fileUnitName(data)].filter(Boolean).join(" "));
}

// Денежные поля формы: отрицательное значение договору не нужно ни в одном месте
const MONEY_FIELDS = [
  ["sellingPrice", "Selling Price"], ["originalPrice", "Original Price"],
  ["paidAmountToDeveloper", "Paid to Developer"], ["amountToSeller", "Amount to Seller"],
  ["thresholdTopUpAmount", "Threshold Top-up"], ["remainingDeveloperBalance", "Remaining Developer Balance"],
  ["transferFee", "Transfer / NOC Fee"], ["agencyFeeSeller", "Agency Fee Seller"], ["agencyFeeBuyer", "Agency Fee Buyer"],
  ["admFee", "ADM Fee"], ["admAdminFee", "ADM Admin Fee"], ["admElectronicFee", "ADM Electronic Fee"],
  ["admValuationFee", "ADM Valuation Certificate"], ["developerNocFee", "Developer NOC Fee"],
  ["cancellationFee", "Cancellation Fee"], ["admRegistrationFee", "ADM Registration Fee"],
  ["titleDeedAdminFee", "Title Deed Administration Fee"],
  ["communityNocFee", "Community NOC Fee"], ["unitVerificationFee", "Unit Verification / Search Certificate"],
  ["mortgageReleaseFee", "Mortgage Release Fee"], ["tasleemFee", "Tasleem Fee"], ["developerAdminFee", "Admin Fee"],
  ["annualRent", "Annual Rent"],
  ["buyerDepositPercent", "Buyer Deposit %"], ["buyerDepositFixedAmount", "Buyer Deposit Amount"],
  ["buyerDefaultPenaltyAmount", "Buyer Default Penalty"],
  ["sellerDepositPercent", "Seller Deposit %"], ["sellerDepositFixedAmount", "Seller Deposit Amount"],
  ["sellerDefaultPenaltyAmount", "Seller Default Penalty"], ["transferThresholdPercent", "Transfer Threshold %"],
];

// options.mortgage — ипотечный шаблон: способа оплаты Продавцу в нём нет,
// текст жёстко говорит про Manager's Cheque.
// options.ready — готовый объект: если он сдан, договору нужны сумма аренды и срок.
// options.sellerMortgage — квартира в ипотеке у Продавца: без банка в ст.10 остаётся дырка.
export function validateMou(data, options = {}) {
  const errors = [];
  const warnings = [];
  const required = [
    ["agreementDate", "Agreement Date"],
    ["reservationDeadline", "Reservation Deadline"],
    ["projectName", "Project"],
    ["unitStatus", "Unit Status"],
    ["unitNumber", "Unit Number"],
    ["sellerAgentName", "Seller Agent"],
    ["buyerAgentName", "Buyer Agent"],
  ];

  required.forEach(([key, label]) => {
    if (!data[key]) errors.push(`${label}: заполните поле.`);
  });

  if (!getMainPartyName(data.sellers)) errors.push("Seller: добавьте имя продавца.");
  if (!getMainPartyName(data.buyers)) errors.push("Buyer: добавьте имя покупателя.");
  if (data.sellingPrice === "") errors.push("Selling Price: введите корректную сумму.");
  if (!options.mortgage && !data.amountToSellerPaymentMethod) errors.push("Amount to Seller payment method: выберите способ оплаты.");
  if (!options.mortgage && data.amountToSellerPaymentMethod === "manager_cheque_in_favour" && !data.amountToSellerChequeInFavourOf) {
    errors.push("Amount to Seller payment method: укажите имя, в пользу кого выписан Manager's Cheque.");
  }
  if (options.ready && !data.titleDeedNumber) errors.push("Title Deed Number: у готового объекта укажите номер Title Deed.");
  if (options.ready && data.propertyRented) {
    if (data.annualRent === "") errors.push("Annual Rent: объект сдан в аренду, укажите годовую сумму.");
    if (!data.tenancyEndDate) errors.push("Tenancy Contract Until: объект сдан в аренду, укажите срок договора.");
  }
  if (options.sellerMortgage && !data.sellerBankName) errors.push("Seller's Bank: укажите банк, в котором ипотека Продавца.");
  MONEY_FIELDS.forEach(([key, label]) => {
    if (typeof data[key] === "number" && data[key] < 0) errors.push(`${label}: сумма не может быть отрицательной.`);
  });
  // у готового объекта Original Price не нужен (Алина, 21.10.2026)
  if (data.originalPrice === "" && !options.ready && String(data.unitStatus || "").toLowerCase() !== "ready") {
    warnings.push("Original Price пустой: часть расчетов может остаться пустой.");
  }
  for (const [who, list] of [["Seller", data.sellers], ["Buyer", data.buyers]]) {
    (list || []).forEach((p, i) => {
      if (p.hasEid && !EID_PATTERN.test(p.eid)) errors.push(`${who} ${i + 1}: отмечен Emirates ID — введите номер полностью (784-XXXX-XXXXXXX-X).`);
      if (p.hasPoa && p.poaHasEid && !EID_PATTERN.test(p.poaEid)) errors.push(`${who} ${i + 1}: у POA отмечен Emirates ID — введите номер полностью (784-XXXX-XXXXXXX-X).`);
    });
  }
  validateOwnership("Seller", data.sellers, errors);
  validateOwnership("Buyer", data.buyers, errors);
  validateDeposit("Buyer", data, errors);
  validateDeposit("Seller", data, errors);
  const activeSecurityArticles = [];
  if (data.includeArticle7) activeSecurityArticles.push("7");
  if (data.includeArticle8) activeSecurityArticles.push("8");
  if (data.includeArticle9) activeSecurityArticles.push("9");

  if (!data.includeArticle6 && activeSecurityArticles.length > 0) {
    warnings.push(`Article 6 и 9 отключены: проверьте, что ссылки на security deposit в статьях ${activeSecurityArticles.join("/")} уместны для этой сделки.`);
  }

  return { ok: errors.length === 0, errors, warnings };
}

function validateOwnership(label, parties, errors) {
  const total = Math.round(getOwnershipTotal(parties) * 100) / 100;
  if (total !== 100) errors.push(`${label} ownership должен быть 100%, сейчас ${total}%.`);
}

function validateDeposit(side, data, errors) {
  const p = side.toLowerCase();
  if (!data[`${p}DepositEnabled`]) return;
  const calcType = String(data[`${p}DepositCalcType`] || "").toLowerCase();
  if (calcType.includes("fixed") && data[`${p}DepositFixedAmount`] === "") {
    errors.push(`${side} Security Deposit: введите fixed amount.`);
  }
  if (!calcType.includes("fixed") && data[`${p}DepositPercent`] === "") {
    errors.push(`${side} Security Deposit: введите процент депозита.`);
  }
  // чека ещё нет (Later / Delayed) — реквизиты в договор не идут и не нужны
  if (isDelayedTiming(data[`${p}ChequeTiming`])) return;
  ["ChequeNumber", "ChequeDate", "ChequeBank", "ChequeDrawnBy", "ChequeInFavourOf"].forEach((field) => {
    if (!data[`${p}${field}`]) errors.push(`${side} Security Deposit: заполните ${field}.`);
  });
}

// ---------- Template engine v2: флаги и замены ----------

// «Later» — чека физически пока нет, срок не указан; «Delayed» — будет через N дней.
// В обоих случаях в ст.6 идёт абзац без реквизитов чека
export function isDelayedTiming(value) {
  const v = String(value || "").toLowerCase();
  return v.includes("delayed") || v.includes("later");
}

export function buildFlags(data, calc) {
  const buyerDeposit = !!data.buyerDepositEnabled;
  const sellerDeposit = !!data.sellerDepositEnabled;
  const sellerAgent = !!data.sellerAgentEnabled;
  const buyerAgent = !!data.buyerAgentEnabled;
  const sellerAgentFee = sellerAgent && data.sellerAgentFeeEnabled !== false;
  const buyerAgentFee = buyerAgent && data.buyerAgentFeeEnabled !== false;
  const topUp = calc.thresholdTopUpAmount !== "" && Number(calc.thresholdTopUpAmount) > 0;
  // Остаток застройщику: банк даёт чек на трансфере, только если остаток есть
  // (ответ Миши, 04.09.2026). При нуле строка таблицы уходит целиком.
  // Пустое значение — это нехватка данных в форме, а не закрытый остаток:
  // строку оставляем видимой, чтобы обязательство не пропало молча.
  const developerBalance = calc.remainingDeveloperBalance === ""
    || Number(calc.remainingDeveloperBalance) > 0;

  return {
    buyer_deposit: buyerDeposit,
    seller_deposit: sellerDeposit,
    both_deposits: buyerDeposit && sellerDeposit,
    any_deposit: buyerDeposit || sellerDeposit,
    buyer_cheque_details: !isDelayedTiming(data.buyerChequeTiming),
    seller_cheque_details: !isDelayedTiming(data.sellerChequeTiming),
    buyer_cheque_third_party: !!data.buyerChequeThirdParty,
    seller_cheque_third_party: !!data.sellerChequeThirdParty,
    seller_agent: sellerAgent,
    buyer_agent: buyerAgent,
    both_agents: sellerAgent && buyerAgent,
    any_agent: sellerAgent || buyerAgent,
    seller_agent_fee: sellerAgentFee,
    buyer_agent_fee: buyerAgentFee,
    any_agent_fee: sellerAgentFee || buyerAgentFee,
    noc_fee: String(data.transferFeeLabel || "").toLowerCase().includes("noc"),
    has_top_up: topUp,
    property_rented: !!data.propertyRented,
    buyer_own_funds: data.buyerFunds !== "financing",
    has_developer_balance: developerBalance,
  };
}

export function depositHolder(side, data) {
  const sellerAgent = !!data.sellerAgentEnabled;
  const buyerAgent = !!data.buyerAgentEnabled;
  // Каждая сторона отдаёт свой чек своему агентству: чек Покупателя держит
  // агентство Покупателя, чек Продавца — агентство Продавца (ответ Миши,
  // 30.08.2026). Если своего агентства нет, чек берёт второе; если агентств
  // нет вовсе — чек уходит другой стороне напрямую.
  const own = side === "Buyer" ? buyerAgent : sellerAgent;
  const other = side === "Buyer" ? sellerAgent : buyerAgent;
  // Жирное — только название держателя, «as stakeholder» обычным (редакция 03.10)
  // редакция 03.10: «the Buyer’s Agency as stakeholder», жирные агентство и stakeholder
  if (own) return side === "Buyer" ? "the <<Buyer’s Agency>> as <<stakeholder>>" : "the <<Seller’s Agency>> as <<stakeholder>>";
  if (other) return side === "Buyer" ? "the <<Seller’s Agency>> as <<stakeholder>>" : "the <<Buyer’s Agency>> as <<stakeholder>>";
  return side === "Buyer" ? "the <<Seller>>" : "the <<Buyer>>";
}

// Способ оплаты Продавцу: обычным шрифтом и без точки в конце (Даша, 06.10.2026)
// У готовых объектов (№3–№6, C3) в эталонах «Manager’s» с типографским апострофом, у Off-plan — прямой (31.10.2026)
export function amountToSellerPaymentText(data) {
  const text = paymentTextPlain(data);
  return String(data?.unitStatus || "").toLowerCase() === "ready" ? text.replace(/'/g, "’") : text;
}

function paymentTextPlain(data) {
  switch (data?.amountToSellerPaymentMethod) {
    case "manager_cheque":
      return "Manager's Cheque";
    case "cash":
      return "Cash";
    case "manager_cheque_in_favour":
      return data.amountToSellerChequeInFavourOf
        ? `Manager's Cheque issued in favour of ${data.amountToSellerChequeInFavourOf}`
        : "Manager's Cheque or Cash";
    default:
      return "Manager's Cheque or Cash";
  }
}

function signatureBlock(partyList, date) {
  return (partyList || [])
    .map((p) => (p.hasPoa && p.poaName ? p.poaName : p.name))
    .filter(Boolean)
    // жирные только подписи полей, имя обычным; Date — переносом строки внутри
    // абзаца (\u000b), без пустой строки; дата — только если её ввели вручную
    .map((name) => `<<Name:>> ${mv(name)} <<Signature:>> ________________\u000b<<Date:>>${date ? ` ${mv(date)}` : ""}`)
    // между сторонами — новый абзац без пустого: интервалов абзаца хватает (Даша, 05.10.2026)
    .join("\n");
}

export function buildReplacementsV2(data, calc, articleNumbers) {
  const r = buildReplacements(data, calc, articleNumbers);

  r.amount_to_seller_payment_text = amountToSellerPaymentText(data);

  r.buyer_liquidated_damages_amount = money(calc.buyerLiquidatedDamages);
  r.seller_liquidated_damages_amount = money(calc.sellerLiquidatedDamages);
  // v2: 80/20 считаются от liquidated damages (при отсутствии агента 80% = 100%)
  r.buyer_deposit_80_percent_amount = money(calc.buyerLd80);
  r.buyer_deposit_20_percent_amount = money(calc.buyerLd20);
  r.seller_deposit_80_percent_amount = money(calc.sellerLd80);
  r.seller_deposit_20_percent_amount = money(calc.sellerLd20);

  r.seller_deposit_intro = data.buyerDepositEnabled
    ? "Similarly, upon signing this <<Agreement>>,"
    : "Upon signing this <<Agreement>>,";
  // кому возвращаются чеки — зависит от выбранных депозитов, поэтому жёлтым (Алина, 07.10);
  // окончание «s» в «cheques» выделено жёлтым в самом шаблоне (scripts/fix-cheques-highlight.mjs)
  r.deposit_return_parties =
    data.buyerDepositEnabled && data.sellerDepositEnabled
      ? `the ${mv("<<Buyer>> and to the <<Seller>>")}`
      : data.buyerDepositEnabled
        ? `the ${mv("<<Buyer>>")}`
        : data.sellerDepositEnabled
          ? `the ${mv("<<Seller>>")}`
          : "";
  // строка Security deposit в таблице (№1): «10% of the Selling Price, » или пусто для fixed
  for (const side of ["Buyer", "Seller"]) {
    const p = side.toLowerCase();
    const fixed = String(data[`${p}DepositCalcType`] || "").toLowerCase().includes("fixed");
    r[`${p}_deposit_basis`] = !fixed && data[`${p}DepositPercent`] !== ""
      ? `${percent(data[`${p}DepositPercent`])}% of the <<Selling Price>>, ` // процент не выделяем (Алина, 07.10)
      : "";
  }
  r.buyer_deposit_holder = depositHolder("Buyer", data);
  r.seller_deposit_holder = depositHolder("Seller", data);
  // кому копия уведомлений («delivered to … for their reference») — как в эталонах №2/№3 (Алина, 21.10.2026)
  r.agencies_word = data.sellerAgentEnabled && data.buyerAgentEnabled
    ? "<<Seller’s Agency>> and <<Buyer’s Agency>>"
    : data.sellerAgentEnabled ? "<<Seller’s Agency>>" : data.buyerAgentEnabled ? "<<Buyer’s Agency>>" : "the Agency";

  r.seller_agent_representative = data.sellerAgentRepresentative;
  r.seller_agent_position = data.sellerAgentPosition || "Manager";
  r.seller_agent_license = data.sellerAgentLicense;
  r.seller_agent_address = data.sellerAgentAddress;
  r.buyer_agent_representative = data.buyerAgentRepresentative;
  r.buyer_agent_position = data.buyerAgentPosition || "Manager";
  r.buyer_agent_license = data.buyerAgentLicense;
  r.buyer_agent_address = data.buyerAgentAddress;

  r.seller_signature_block = data.fixedSellerSignature
    ? signatureBlock([{ name: data.fixedSellerSignature }], data.sellerSignatureDate)
    : signatureBlock(data.sellers, data.sellerSignatureDate);
  r.buyer_signature_block = signatureBlock(data.buyers, data.buyerSignatureDate);

  // v2: текст ст. 6 живёт в шаблоне, поэтому реквизиты чеков нужны по отдельности
  r.buyer_deposit_amount = money(calc.buyerDepositAmount);
  r.seller_deposit_amount = money(calc.sellerDepositAmount);
  for (const side of ["buyer", "seller"]) {
    const p = side === "buyer" ? "buyer" : "seller";
    r[`${side}_cheque_number`] = data[`${p}ChequeNumber`] || "";
    // дата чека в договоре — «19.05.2026» (Даша, 05.10.2026), в форме хранится как 19/05/2026
    r[`${side}_cheque_date`] = String(data[`${p}ChequeDate`] || "").replace(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/, (_, d, m, y) => `${d.padStart(2, "0")}.${m.padStart(2, "0")}.${y}`);
    r[`${side}_cheque_bank`] = data[`${p}ChequeBank`] || "";
    r[`${side}_cheque_drawn_by`] = data[`${p}ChequeDrawnBy`] || "";
    r[`${side}_cheque_in_favour_of`] = data[`${p}ChequeInFavourOf`] || "";
  }

  return r;
}

// template — запись из реестра шаблонов: от неё зависят и список статей,
// и набор значений. Без неё панель показывала бы старые 27 статей независимо
// от того, какой шаблон выбран в форме.
export function buildPreview(form, rules = DEFAULT_RULES, template) {
  const data = normalizeForm(formForTemplate(form, template));
  const calc = calculate(data);
  const articleDefs = getArticleDefsForTemplate(template, data.unitStatus);
  const articles = articleSummary(data, rules, articleDefs);
  const articleNumbers = buildArticleNumbers(data, rules, articleDefs);
  const replacements = template?.engine === "v2"
    ? buildReplacementsV2(data, calc, articleNumbers)
    : buildReplacements(data, calc, articleNumbers);
  const validation = validateMou(data, {
    mortgage: !!template?.mortgage, ready: !!template?.ready, sellerMortgage: !!template?.sellerMortgage,
  });

  return {
    data,
    calc,
    replacements,
    articles,
    validation,
    summary: {
      title: buildDraftTitle(data, template),
      seller: getMainPartyName(data.sellers),
      buyer: getMainPartyName(data.buyers),
      propertyLocation: formatPropertyLocation(data.propertyLocation),
      typeOfArea: getTypeOfArea(data.projectName, data.unitStatus),
      sellingPrice: money(data.sellingPrice),
      amountToSeller: money(calc.amountToSeller),
      thresholdTopUpAmount: money(calc.thresholdTopUpAmount),
      remainingDeveloperBalance: money(calc.remainingDeveloperBalance),
      remainingBalancePercent: percent(calc.remainingBalancePercent),
      admFee: money(calc.admFee),
      admRegistrationFee: money(calc.admRegistrationFee),
      agencyFeeSeller: money(calc.agencyFeeSeller),
      agencyFeeBuyer: money(calc.agencyFeeBuyer),
      buyerDeposit: money(calc.buyerDepositAmount),
      sellerDeposit: money(calc.sellerDepositAmount),
      buyerDefaultPenaltyAmount: money(calc.buyerDefaultPenaltyAmount),
      sellerDefaultPenaltyAmount: money(calc.sellerDefaultPenaltyAmount),
    },
  };
}
