# Состояние работ

Оперативная память проекта: что сделано, что ждём, что дальше. Общий план —
`plan.md`, правила и адреса — `project-memory.md`.

Обновлено: 27.10.2026

## Сейчас

**Порядок (Даша, 07.10): сначала до конца доводим Off-plan (№1, №2), потом готовые объекты (№3–№6).**
Вопросы по готовым шаблонам задаём Даше, только когда до них дойдём (список — «Отложенные вопросы»).

№2–№6 пересобраны 06.10 по чистовикам Даши (см. ниже). В реестр в ветке `claude/exciting-shannon-2uya7o`
вписан только новый №2; №3–№6 в реестре прежние (на сайте — прежние №3, №4 на v2, №5, №6 старым движком),
новые документы №3–№6 ждут своей очереди.

Сквозная проверка 13.09: 8 договоров (по два сценария на каждый из №1–№4) созданы
на проде через `/api/mou` и сверены с локальным рендером боевых шаблонов посимвольно,
включая жирный. Все проверки по шаблонам — 0. Найдено и исправлено: «Load Draft» не
выбирал шаблон черновика, и Create MOU молча генерировал off-plan №1; при исправлении
на несколько минут сломалось создание договоров (необъявленная переменная, c7f06df).
Проверен и путь через интерфейс: Load Draft → Create MOU. Тестовые договоры (14 шт.,
E2E-TEST) убраны в корзину Диска a.tsokur, их строки удалены из DRAFTS_LOG.
Договоры, созданные сайтом, принадлежат a.tsokur@primebridge.estate — бот их
удалить не может, только через Диск под этим аккаунтом.

После проверки GPT (13.09): Preview без выбранного шаблона тоже молча считал по №1.
Теперь `/api/preview`, как и `/api/mou`, отвечает 400 без шаблона, а форма до выбора
шаблона Preview не запрашивает и показывает «Выберите шаблон».
Маршруты Preview / Create MOU / Load Draft покрыты тестом настоящими запросами
(`test/api-routes.test.js`, подменён только Google). Проверено на проде: без шаблона 400,
договор №4 совпал с шаблоном, тестовый договор в корзине, строка журнала удалена.

Передача проекта новому владельцу: `handover.md`. GitHub передан 03.10 —
репозиторий `darrsoon/mou-builder`, локальный remote переключён. Vercel — создан код
передачи `c860d6dc-5a97-46b8-a5b9-f6e4657ce9e4` (действует 24 ч с 03.10 ~07:52),
ждём, пока Даша примет его под своим аккаунтом. Google-документы переехали 03.10:
шаблоны, таблица «MOU Builder» и папка «Готовые MOU» скопированы на d.kim@primebridge.estate
в папку «MOU (Prime Bridge)» `1aj_s4joYlP-8QnEn8fLRTSHdFtjDs2MG`; ID в коде и документах —
новые, правки шаблонов делаем только в новых копиях. Бэкапы и черновики разметки
(БЭКАП…, РАЗМЕТКА…) не копировались — их ID ниже прежние, они в старой папке у tsokuraline@gmail.com.
На Vercel удалены `MOU_TEMPLATES` и `MOU_TEMPLATE_DOC_ID` (03.10): список шаблонов
берётся только из `lib/mou/config.js`. Не заводить их снова — старое значение в них
молча вернуло бы сайт на старые копии шаблонов.

Commission Agreement для C3 (04.11, Алина: «для C3 для Commission берётся тоже из MOU»): если платит Продавец — блок
LUCKY HOLDING (как в соглашениях C3), имя и подпись из реестра (fixedSeller.partyBlock; строка акционера переносом \u000b,
чтобы не сбить нумерацию сторон (1), (2)); раньше падало «в MOU не заполнен Seller». Пример проверен.
Commission Agreement по образцу Даши (04.11, «возьми как эталон» — соглашение C3 Unit 113 `1vszzT9U…`): в шаблонах 7 и 8
пустая строка между сторонами (`scripts/fix-commission-c3.mjs`), в первом абзаце объект — {{property_ref}}: у C3
«C3 Garden - Unit N» (caPropertyLabel в реестре), у остальных — номер юнита. Код выложен раньше правки шаблонов.
Имена файлов (24.11, Алина): без проекта — «… (MOU) Unit GB-1204», «Commission Agreement Unit GB-1204», у C3 так же
(core.fileUnitName; fileUnitLabel из реестра убран). Было — Имена файлов (04.11): «<договор> <проект> Unit <юнит>» — «Off-plan … (MOU) Gardenia Bay Unit GB-1204», «Commission Agreement
Gardenia Bay Unit GB-1204»; у C3 — «C3 Unit 113» (fileUnitLabel в реестре); без проекта — только юнит (core.fileUnitName).
Load Draft (04.11, Алина): повторно созданный договор — «(v2)», «(v3)»…, как ссылки после создания. В DRAFTS_LOG новая
колонка J «Document» (MOU / Commission Agreement / Commission Agreement N); версии считаются по сделке (проект, юнит,
Seller, Buyer) отдельно для каждого вида документа. Старые строки без «Document» считаются MOU — соглашения до 04.11
попадают в версии MOU.

## Список шаблонов (24.11, Алина)

Порядок и номера в списке: 1. Off-plan — cash, 2. Off-plan — mortgage, 3. Off-plan ready — cash (в заметках ниже — «№8»),
4. Off-plan ready — mortgage («№7»), 5–8. Ready (в заметках — «№3–№6»), затем C3 1, C3 2. Все названия чёрные (зелёный для
принятых убран, accepted в реестре остался как отметка).

## №8 Off-plan Ready to Cash (20.11)

Эталон — docx «19. DRAFT Off-plan ready to Cash» `1MGSsXdqVtonABR9e1H-RNFIruB8ADbYP`. Шаблон `1F8YSRoF2CaMg-Xkc_qOl0tpul-Cmuj6EBh7ZIIVL-_A`
— копия принятого №1 + `scripts/make-offplan-ready-cash.mjs`. Строки ADM — как в №7 (Алина 20.11: «в 8 adm fee такая
формулировка и adm valuation fee»): ADM Fee «2% … or as per ADM valuation … by online / bank transfer after the valuation is done»
(сумма 2% без ADM Admin Fee — offplanReadyFees в реестре, у №7 тоже) и ADM Valuation Fee 1,043.75 «on the Transfer Date by Card».
Форма: поля ADM Fee и ADM Valuation Fee вместо ADM Admin Fee. Реестр «8. Off-plan ready — cash». Проверки: check-markup,
check-scenarios (--offplan-ready), check-article-gaps, check-combinations (--offplan-ready, 9216) — 0; №7 перепроверен — 0. Принят (Алина 20.11: «8 готов»), в списке зелёным.

## №7 Off-plan Ready to Mortgage (20.11)

Эталон — docx «18. DRAFT Off-plan ready to Mortgage» `1UsU9DeDV8GPqrcegeZj7rHKVERSSE4su` (Алина: «начинка договора вся как
off-plan mortgage, по таблице смотри новые значения; есть некоторые, которые убрали»). Шаблон `1lMSmtSr-4tQDX6ki7z8FPBHExwr6VbE0FbWI9sO4nuA`
— копия принятого №2 + `scripts/make-offplan-ready-mortgage.mjs`: ADM Fee «by online / bank transfer after the valuation is
done»; строка «ADM Valuation Fee: AED … / to be paid by the Buyer on the Transfer Date by Card» (1,043.75 по умолчанию);
строк ADM Electronic Fee и ADM Verification Certificate нет. Реестр: «7. Off-plan ready — mortgage», как №2 + admValuationLabel,
noAdmElectronic (поля ADM Electronic в форме нет). Комментарии эталона — про депозиты (движок уже умеет) и Transfer Fee 4,000
«не меняется» (из PROJECTS). Текст вне таблицы = эталон, отличия те же, что у №2. Проверки: check-markup, check-scenarios,
check-article-gaps, check-combinations (--mortgage --offplan-ready, 9216) — 0. Принят (Алина 20.11: «7 готов»), в списке зелёным.

## C3 Garden Residence — эталоны (31.10)

C3 Cash и C3 Mortgage приняты (Алина 20.11: «C3 готовы»), в списке зелёным. Все шаблоны MOU приняты.

Эталоны — чистовики Даши 03.10: Cash `1dNTgKE05qusjrDV_F4D3cPJY2oMcrLNy`, Mortgage `1bqVyqltQq00dHCBseQ9-uWoPdK7d4TsO`.
Продавец всегда LUCKY HOLDING - F.Z.E (комментарий: «данные по Продавцу остаются полностью»); новая лицензия
(`1q72pjhR…`, 31.10): №46879, выдана 13.10.2026, до 12.10.2027.
Новые шаблоны собраны из копий принятых №3 / №4 (`scripts/make-c3.mjs`): C3-1 `1PNcXp0Z7Yeh4dJ9zBInpRD3AUhPGncBXJvyS0X6UVkw`,
C3-2 `11wllgXsFKWn2eTnVic0KrW9iiwmdHmLw1JxakFmwrX0`. Отличия от №3/№4: блок Продавца LUCKY HOLDING текстом (без жёлтого,
жирное как в эталоне); в таблице «NOC Fee» и «Admin Fee» (to Developer by Bank Transfer or Card) вместо Developer /
Community NOC; в Cash ADM Electronic «by Card». Реестр: `fixedSeller` (форма без разделов Seller и депозита Продавца,
подпись «LUCKY HOLDING - F.Z.E (shareholder – Marc Glotser)», чек «in favour of LUCKY HOLDING - F.Z.E» по умолчанию),
`c3` (поля NOC Fee / Admin Fee), `project` (при выборе шаблона подставляется C3 Garden Residence и данные из PROJECTS), defaults: ADM Electronic 925.75 (Cash) / 1,392 (Mortgage), Valuation 1,037, NOC 5,250,
Admin 2,500 (было 525 по эталону; Алина 04.11: «админ фи 2,500 аед»), Unit Verification 103.50 (Mortgage), Tasleem 1,315. PROJECTS: C3 NOC Fee Ready = 5250.
Юниты C3 (31.10, Алина: «с этого листа может подтягивать информацию»): лист «C3 Garden Res» в «Объявления Абу-Даби»
(`1hgpIbNJVsfPN6RwFks_ACy643EeZr-0_w7KpIfLpiG8`), lib/mou/units.js + readProjectUnits (init → units). В C3 поле Unit Number —
список юнитов; выбор подставляет Title Deed, Bedrooms (как в LISTS), Area, Parking (пустое в таблице — пустое поле).
Project No. 2023/278930 и Property Type Apartment — умолчания C3 в реестре. Property is rented — выбор остаётся (Алина).
Таблицу сайт читает токеном вошедшего пользователя: нет доступа — список пустой, сайт работает. Без Title Deed в таблице:
201, 203, 206, 210, 212, 213.
Прежние C3 (старый движок) — «УСТАРЕЛО — …». Проверки: check-markup, check-scenarios, check-article-gaps — 0
(check-combinations C3 не знает: строки NOC/Admin Fee). Сверка с эталонами — только данные и принятые правила, кроме
решений Алины 31.10: чек Покупателя держит агентство Покупателя (как в №1–№6, не как в эталоне C3); абзацы о
service charges в C3 Mortgage остаются; «drawn by …» без «a third party, namely» — как во всех MOU.
Попутно: formForTemplate считал «депозитов нет» по исходной форме — теперь по подправленной.
Таблица п.4 C3 (Алина 31.10, по пунктам): Tasleem Fee в C3 нет (строка удалена, поля в форме нет); Agency — как в Off-plan;
«Security Deposit» с заглавной; скобка ADM Fee как в эталоне C3 («…as per ADM valuation (whatever comes higher) to be paid»);
суммы без «.00»; абзацы о service charges в C3 Mortgage убраны (как в эталоне). Всё — в make-c3.mjs.
Апостроф: у готовых (№3–№6, C3) «Manager’s Cheque» в сумме Продавцу — типографский, как в эталонах; у Off-plan — прямой.

## Приёмка (Алина, 27.10)

№1–№4 — приняты («2 готово», «перед ним все mou тоже готовы»). №6 — принят (Алина 29.10: «6 готов»). №5 — принят (Алина 29.10: «5 готов»). Все №1–№6 приняты.
Дальше (Алина 29.10: «С3 тоже будем делать, завтра»): C3 Garden Residence — 1. Cash (`1LQ44RjV…`) и 2. Mortgage
(`1erVDJoI…`), сейчас старый движок. Ждём эталоны C3 и тем же путём: сверка, разметка v2, реестр, проверки. №5 — Алина сначала написала «готово», потом
«не уверена, что 5 готов»: ждём её проверки. №6 — на сайте с 27.10, ждёт проверки Алины.
Принятые шаблоны помечены в реестре `accepted: true` — на сайте в списке шаблонов их названия зелёным
(Алина 27.10: «выделить 1-4 название зелёным, чтобы я не забыла»). Приняла следующий — добавить ему флаг.

Сверка 27.10 всех №1–№6 и 1.2 с эталонами (текст и check-style): только данные, варианты и принятые правила.
№4, Article 6: перед депозитом Продавца стоял абзац-разделитель «____» из черновика (Алина 27.10: «чёрточки не
нужны») — убран в шаблоне `1OG7MF…` и в разметке (READY_MORTGAGE.pre). Проверки №4 — 0.

Commission Agreement — сколько угодно к одному MOU (Алина 27.10: «чтобы можно было сделать ещё 1 commission agreement
в 1 MOU… даже не одно, а просто +»): кнопка «+ Add Commission Agreement» добавляет блок «Commission Agreement 2, 3…»
(по умолчанию платит Buyer, агентство — PRIME BRIDGE из AGENTS), у каждого своя кнопка Create и Remove. Поля — в
`form.caExtra[]` с теми же именами (caPayer, caAgencies…); запрос `/api/commission` с `caSlot: 2, 3…`, сервер берёт поля
через `commissionForm` (lib/mou/commission.js), в журнал — форма целиком. «Create MOU and Commission Agreement» создаёт
MOU и все соглашения. Раздел общий для всех шаблонов. Проверено в браузере (локально, Google подменён).

NOC (28.10): в PROJECTS одна колонка для NOC готовых — «NOC Fee Ready» (J, входит в таблицу «Таблица1»). Aldar — 2700
(32 проекта); прежняя «Transfer Fee Ready» влита в неё (Алина: «объедини») и удалена: AlJurf Gardens, Maysan, Reem Hills,
Sea La Vie — 5250. Подпись строки у Sea La Vie — «NOC Fee» (Transfer Fee Label). Сайт берёт Developer NOC Fee только из
NOC Fee Ready; пусто — 2,700 для Aldar (умолчание №3–№6, было 2,750), иначе вписать руками. Transfer Fee Label /
Transfer Fee Off-Plan — только для Off-plan (№1, №2). Вопрос «Gardenia Bay / Gate Towers 2700 или 2,750» закрыт: 2,700.

Tasleem Fee (28.10, Алина): во всех готовых (№3–№6) в PAYMENT TABLE строка «Tasleem Fee: AED {{tasleem_fee}} / to be
paid by the Buyer» — последней перед Security Deposit (`scripts/add-tasleem-row.mjs`, идемпотентный; после него —
apply-layout-fixes). Сумма неизменная: 1,315 — умолчание в реестре (tasleemFee), поле в форме среди сборов готовых,
обязательное. Проверки (check-combinations знает Tasleem) — 0. generate-sample теперь берёт суммы по умолчанию из реестра.

Водяной знак DRAFT (28.10, Алина: «все MOU выгружать с водяным знаком DRAFT»): Docs API водяной знак не умеет
(в discovery нет), поэтому Алина ставит его руками в шаблоны №1–№6 (Вставка → Водяной знак → Текст: DRAFT, Arial,
жирный, красный, прозрачность 85%, диагонально, за текстом). Поставлен 28.10 во все №1–№6; проверено на примерах №1
с логотипом и «Without logo» — знак переносится в договор и не снимается. В Commission Agreement DRAFT не нужен (Алина 28.10).

Вводная часть (29.10, Алина: «нет отступов у имени… возьми эталон Off-plan»): в №3 и №5 у абзацев Seller/Buyer и
агентств не было отступа первой строки. `scripts/fix-intro-indent.mjs` копирует отступы вводной части (BY AND BETWEEN …
Terms and conditions) из №1: стороны 36 pt, агентства 28,5 pt. Применён к №2–№6 (№3, №5 — по 8 абзацев, №2 — 1),
добавлен в apply-layout-fixes. Пример №5 проверен.
После PAYMENT TABLE в №5/№6 абзац «Part of the Selling Price…» стоял вплотную к таблице — интервал 12 pt
(`fix-after-payment-table.mjs`). Маркер «c.» у «Mortgage Release» в Terms №5/№6 был жирным; стиль маркера через API не
меняется, пункт пересоздаётся за предыдущим (`fix-bullet-bold.mjs`, текст и оформление слов те же). Оба — в
apply-layout-fixes; проверки №5/№6 — 0.
№5, ст.10 (29.10, Алина: «не хватает пробела перед Article 11»): варианты денег Покупателя ({{#if buyer_own_funds}} /
{{#if !buyer_own_funds}}) стояли двумя абзацами — при «своих средствах» удаление второго абзаца забирало пустую строку
перед следующей статьёй. Слиты в один абзац (шаблон `1UTrKS…` и разметка READY_MORTGAGE_CASH), строка есть в обоих
вариантах. Перебор вариантов по всем шаблонам — других таких мест нет (статьи после таблиц и абзацев с интервалом 12 pt
отделены интервалом, а не пустой строкой).
Service charges (31.10, Алина: «для cash to mortgage, mortgage to cash, mortgage to mortgage под таблицу п.4 вставить
этот текст»): в №4–№6 после «Any governmental…» — 4 абзаца («The Seller shall settle all outstanding service charges…»,
«Any service charges paid in advance…», «The Buyer shall reimburse…», «Any future service charges…»), интервал 12 pt,
жирным Seller/Buyer/Transfer date: `scripts/add-service-charges.mjs` (идемпотентный; при пересборке №4–№6 запускать).
Tasleem Fee в №4–№6 уже есть (с 28.10).
Ссылки на созданные документы (29.10): копятся, на каждый своя кнопка Open; повтор — «(v2)»; сброс при загрузке черновика.

## №6 Ready mortgage-to-mortgage — эталон (27.10)

Эталон №6 — docx `1_4UtEmXwXtvikjlHmLu6t38X8Dp6mAlM` (чистовик 03.10). Комментарии: дата — дата составления;
ADM Electronic 1,392, Mortgage Release 960, ADM Valuation 1,037 — «остаётся неизменной»; Developer NOC 2,750 —
для Aldar; Community NOC 1,050 — фикс; Article 9 — убирать без депозитов. Ещё два комментария Диска («покупает
за собственные средства», «покупает под залог», 08.08) в docx не привязаны — висят на удалённом тексте старой версии.
Пословная сверка «всё включено»: кроме данных и принятых правил (Liquidated Damages, без запятой после «purchase»,
скобка ADM Fee, аренда и третье лицо по флагам, подписи) — абзац «The Seller shall cooperate with the Buyer’s
financing bank…» в эталоне есть, у нас был убран 05.10. Возвращён, как в №4 (`fix-mortgage-coop-add.mjs`);
REMOVE_COOPERATE из разметки убран совсем. Оформление (check-style) — только наши решения.
Новый №6 подключён на сайте: реестр `1vty7E…` (ready + mortgage + sellerMortgage, articles ready-mortgage-mortgage-v2),
файл без «— НОВЫЙ», прежний `1qdoj3EI…` (старый движок) — «УСТАРЕЛО — 6. DRAFT …». Пример проверен, в корзине.
Проверки нового №6: check-markup, check-scenarios, check-combinations, check-article-gaps — 0.

## №5 Ready mortgage-to-cash — эталон (21.10)

Эталон №5 — docx `1b4vthq_LJOxddmEeWRtoAjN0khkyDIqy` (чистовик 03.10, не менялся). Комментарии: 919, 960, 1,037 —
«остаётся неизменной», 2,750 — для Aldar, 1,050 — фикс (всё в defaults реестра; Developer NOC по проекту — как
в №3/№4); Article 9 — убирать без депозитов (any_deposit); варианты денег Покупателя (свои / Personal Loan,
Equity Release) — поле Buyer Funds. Таблицы п.3/п.4 = эталон. Пословная сверка (оба варианта Buyer Funds) — только
данные и принятые правила; оформление — только наши решения (отступы Terms, шапка PAYMENT TABLE, Manager’s Cheque
обычным, статьи 7–8 из №1).
Новый №5 подключён на сайте (движок v2): реестр `1UTrKS…` (ready + sellerMortgage, articles ready-mortgage-cash-v2),
файл без «— НОВЫЙ», прежний `1hhruVEi…` (старый движок) — «УСТАРЕЛО — 5. DRAFT …». Пример проверен.
Проверки нового №5: check-markup, check-scenarios — 0; check-combinations 12288 / 0.

## №4 Ready cash-to-mortgage — эталон (21.10)

Эталон №4 — docx `1PF9rWkaiEcdBhlaG66pp9bLgyLsIdC9J` (чистовик 03.10, не менялся; Google-копию Диск отдавал с ошибкой 500 —
текст для сверки взят из docx: `docxtext.py`-подход). Комментарии: дата — дата составления; ADM Electronic 1,392 и
ADM Valuation 1,037 — «остаётся неизменной» (в реестре по умолчанию). Таблицы п.3/п.4 нового №4 = эталон.
Пословная сверка: кроме данных и принятых правил (Liquidated Damages, NOC — в эталоне определение обрезано,
у нас восстановлено; точка после «Agency» в 80/20 — без; Pre-Approval без суммы) — абзац «The Seller shall cooperate
with the Buyer’s financing bank…» в статье AML: в эталоне есть, у нас убран 05.10. Алина 21.10: «как эталон» —
возвращён (`scripts/fix-mortgage-coop-add.mjs`, только новый №4; №6 — когда дойдём).
Новый №4 подключён на сайте: реестр `1OG7MF…`, файл без «— НОВЫЙ», прежний `1fsVQKEK…` — «УСТАРЕЛО — 4. DRAFT …».
Пример проверен (Type of Area, номер статьи Vacant, NOC, абзац о банке, уведомления, Security Deposit).
Проверки нового №4 после правки: check-markup, check-scenarios — 0; check-combinations 6144 / 0.
Статья об ипотеке («The Buyer confirms that he has obtained Mortgage Pre-Approval…») — жирным как в эталоне №4
(Алина 21.10: Mortgage Pre-Approval, Article 5, MOU, Buyer; заодно Security Deposit, Buyer в конце, в №2 — Final
Mortgage Approval): `scripts/fix-mortgage-article-bold.mjs`, №2, №4, №6, в apply-layout-fixes.
«…amounts due to the Developer…» (статья об обязательствах Продавца) — «the» обычным (Алина 21.10, п.12 №4):
`scripts/fix-the-developer-bold.mjs`, №2–№6, в apply-layout-fixes.
В №4 перед «Article 15» (Developer Approval) не было пустой строки — добавлена (Алина 21.10: «между пунктами пробел»).
Новая проверка `scripts/check-article-gaps.mjs` — перед каждым Article пустая строка или интервал; все 6 шаблонов — ок.
Перед «THE SELLER» — одна пустая строка (Алина 21.10: «между п.19 и THE SELLER 1 строка»; было две по драфту 1 от 09.10):
`fix-signature-layout.mjs` (константа BLANKS = 1), применено к 6 рабочим шаблонам.
Ст.10 (ипотека Покупателя): «Mortgage Pre-Approval for an amount equal to the agreed Selling Price» — вернули, как в
эталонах №2 и №4 (Алина 21.10; раньше убирали — Миша 04.09, Алина 13.09): `scripts/fix-preapproval-amount.mjs` (№2, №4,
№6, в apply-layout-fixes), правила удаления в `scripts/markup/*-deals.mjs` убраны. Абзац о содействии банку Покупателя
в разметке №4 больше не удаляется (решение 21.10); в №6 — тоже, по эталону №6 (27.10).
Сверка 21.10 (вечер) с обновлёнными эталонами №2 (`1dFoxeFe…`, изм. 21.10 15:05) и №4 (`1PF9rWka…`, 14:44):
текст — только данные и принятые правила (Liquidated Damages, NOC, подпись Transfer Fee по проекту, без точки
после «Agency» в 80/20, в №4 скобка ADM Fee, аренда — по флагу); оформление (check-style) — только наши решения:
заголовок 13 pt, отступы Terms как в №1, шапка PAYMENT TABLE, «the Developer» без жирного «the» (21.10),
«Manager’s Cheque» в строке суммы Продавцу обычным (правило 06.10). Текст ст.10 и абзац о банке — как в эталонах.
Проверки после правок ст.10 и пустой строки перед THE SELLER: №1–№6 — check-markup, check-scenarios, check-combinations — 0.

## №3 Ready cash-to-cash — эталон (21.10) — ГОТОВ (Алина 21.10: «все ок, готово»)

Эталон №3 — docx `1gnwGupIsGfqCCVqfqOPFfTipZRCg9CVB` (тот же чистовик от 03.10, по нему собран новый №3 `1OvFwf…`).
Таблицы п.3 и п.4 нового №3 совпадают с эталоном: всё выделенное в эталоне подставляется из формы. Исключения
(не ошибки): скобка ADM Fee «…valuation, whatever comes higher)», в строке Security deposit эталона по ошибке
текст Agency Fee. На сайте пока прежний №3 (`1G8vUZ…`) — его таблицы тоже совпадают, кроме «The Buyer’s Agency».
Комментарии в эталоне: ADM Electronic 919 и ADM Valuation 1,037 — «остаётся неизменной», Developer NOC 2,750 —
«остаётся неизменной для Aldar», Community NOC 1,050 — «фикс цена», Article 9 — «удаляем, если нет депозитов»
(в №3 уже под any_deposit). Сделано: Developer NOC 2,750 форма подставляет только если застройщик — Aldar
(по Developer Name из PROJECTS), для остальных поле пустое и обязательное.
Решения Алины 21.10 по №3 (и общие):
- Type of Area в готовых объектах — «Residential - Household Living» (getTypeOfArea по статусу Ready; C3 — как было);
  formForTemplate для ready-шаблонов теперь всегда ставит unitStatus Ready;
- уведомления «delivered to … for their reference» — как в эталонах №2/№3: оба агентства «Seller’s Agency and Buyer’s
  Agency» (жирным), одно — только его название (`agencies_word`, все шаблоны);
- «Security Deposit:» с заглавной (`scripts/fix-security-deposit-label.mjs`: новый №3, прежние №3 и №4);
- новый №3 подключён на сайте: в реестре `1OvFwf…`, файл переименован (без «— НОВЫЙ»), прежний `1G8vUZ…` —
  «УСТАРЕЛО — 3. DRAFT Cash to cash…». Пример договора по новому №3 проверен (номер статьи Vacant on Transfer,
  Type of Area, NOC Aldar, уведомления).
- Title Deed у готовых: «N/A» не подставляется и не принимается (Алина 21.10: «в готовых всегда есть номер»).
  normalizeForm даёт «N/A» по умолчанию только не-Ready; formForTemplate для ready превращает «N/A» в пусто;
  validateMou (ready) — ошибка без номера; в форме «N/A» подсвечивается и считается незаполненным. Тест в mou-core.
Проверки после правок 21.10 (№1, №2, новый №3, №4 на сайте, новые №4–№6) — check-markup, check-scenarios, check-combinations — 0.
- Готовые объекты, форма (Алина 21.10): поле «Transfer / NOC Fee» скрыто и не обязательно (в готовых шаблонах строки
  нет, NOC — строками Developer / Community NOC Fee); Developer NOC Fee — по проекту: колонка «Transfer Fee Ready»
  в PROJECTS (Gardenia Bay, Gate Towers 2700; Sea La Vie, AlJurf, Maysan, Reem Hills 5250), если пусто — 2,750 для
  Aldar, иначе вручную; предупреждение «Original Price пустой» для готовых убрано (поле OP у них и так скрыто).
  ⚠️ Gardenia Bay / Gate Towers (Aldar): в таблице 2700, в эталоне №3 для Aldar 2,750 — уточнить у Алины.

## Предложение после Payment Table — термины жирным (16.10)

Алина: «после п.4 нет выделений в предложении, смотри эталон». В драфте 1 в «The Selling Price, the amount payable to
the Seller, and the Agency Fee set out in the Payment Table are final and binding … Parties … Commission Agreement»
жирные все термины; в №2–№6 жирным было только «Payment Table», в №1 — кроме «Seller» в варианте без комиссии.
`scripts/fix-final-binding-bold.mjs` — все 8 шаблонов (в №5/№6 своя формулировка без «amount payable to the Seller»,
текст не трогали), в apply-layout-fixes.

## Блок подписей — по обновлённому драфту 1 (09.10)

Алина обновила драфт 1 (docx `1aX_h4yU…`, 09.10 05:20): текст и жирный не менялись, изменён только блок подписей —
перед «THE SELLER» две пустые строки, «Name: …» сразу под заголовком (без пустой строки), между блоками Seller /
Buyer / Seller’s Agency / Buyer’s Agency по одной пустой строке, интервалов до/после нет.
`scripts/fix-signature-layout.mjs` пересобирает блок от «THE SELLER» до конца по эталону (те же плейсхолдеры и
условия seller_agent / buyer_agent; перед заменой проверяет, что условия совпадают), оформление: Lora как у текста,
жирные заголовки и подписи полей, интервалы 0, 1.15, по ширине. Применено ко всем 8 шаблонам + fix-keep-with-next;
в apply-layout-fixes (после fix-signature-headings, затем fix-signature-style). check-scenarios / check-combinations
теперь не считают ошибкой две пустые строки перед «THE SELLER». Примеры (№1: оба агентства, только Продавца, без
агентств; №3) проверены в PDF. Проверки всех 8 шаблонов после пересборки — check-markup, check-scenarios, check-combinations — 0.
⚠️ Google-копия docx, сделанная сразу после сохранения, может быть промежуточной (файл сохранялся дважды за 40 с) —
сверять по копии, сделанной после последнего modifiedTime.

## Подписи и Terms and conditions — как в №1, во всех шаблонах (08.10)

Алина по №2: «проверить выделения, сделать как в шаблоне 1», «Terms and conditions — выравнивание a, b, c как в шаблоне 1».
- `scripts/fix-signature-style.mjs`: в блоке подписей значения (имя стороны, агентство, представитель, дата) — обычным
  шрифтом, как в №1 (в №2–№6 плейсхолдеры были жирными); у SELLER’S AGENCY дата — `{{seller_signature_date}}`
  (в №2, новых №3 и №4 стояла дата Покупателя). Все 8 шаблонов, в apply-layout-fixes.
- `scripts/fix-terms-indent.mjs`: пункты Terms and conditions — отступы как в №1 (буква −10.91 pt, текст 7.09 pt),
  интервалы 0/0, межстрочный 1.15 явно. Все 8 шаблонов, в apply-layout-fixes.
- №2: после удаления дубля абзаца о банке у «Any prepaid service…» снят интервал после (12 pt) — был двойной отступ
  перед Article 13 (в `fix-mortgage-coop-dup.mjs`).
Пустая строка после «THE SELLER» / «THE BUYER» — как в чистовиках (в №1 есть, в №2–№6 нет), не трогали.
Пример №2 проверен в PDF. Проверки после правок: все 8 шаблонов — check-markup, check-scenarios, check-combinations — 0.

## №2 Off-plan mortgage — повторная сверка (08.10)

Комментарии Даши в чистовике №2 (docx `1dFoxeFe…`): про чек позже, liq damages без чека, «s» / «and to the Seller» —
совпадают с правилами №1; у абзаца «The Seller shall cooperate with the Buyer’s financing bank…» — «только off plan cash».
Пословная сверка «всё включено» с чистовиком: кроме данных и принятых правил (Liquidated Damages при двух депозитах,
NOC, «Pre-Approval» без суммы) — абзац о банке стоял дважды (ст.12 и ст.15, так и в чистовике); точка после
«…Agency» в 80/20 (в чистовике есть, в №1/драфте 1 нет). Решения Алины 08.10:
- абзац о банке — убрать из статьи об обязательствах Продавца, оставить в статье о документах (AML)
  (`scripts/fix-mortgage-coop-dup.mjs`, только №2);
- точка после «Agency» — без точки, как в №1.
«any third-party reason … or any circumstances described in Articles 8 and 9» в первых абзацах статей о дефолте №2 —
как в чистовике №2 (в №1 своё, по драфту 1). Примеры №2 (всё включено, без депозитов) просмотрены в PDF.
Проверки №2 после правки: check-markup, check-scenarios — 0; check-combinations 9216 / 0 (сам скрипт обновлён: процент
остатка ожидается округлённым до целого; №1 после этого тоже 9216 / 0).
Строки таблиц могут разрываться между страницами (в №1–№6 разрыв не запрещён) — Алина 08.10: так можно, не трогаем.

## Remaining Balance % — до целого (08.10)

Алина: «нужно округлять» (69.87% → 70%, в драфтах «75%»). Посчитанный процент округляется до целого
(`Math.round` в calculate); вписанный в форме вручную — как есть. Тесты обновлены (78.43 → 78, 69.87 → 70).

## Данные юнита с платформы через AutoPost (24.11)

Алина: не через Neon, ключ владельца в mou-builder не переносим, на платформе (repo abu-dhabi-platform) ничего не делаем.
Сделано через AutoPost (repo darrsoon/real-estate-autopost): ветка `mou-units-api` — `/api/mou-units` (?projects=1, ?project=<имя>),
READY ONLY транзакция (lib/units-db/units.ts → listProjectUnitsForMou), доступ по общему секрету `MOU_UNITS_TOKEN`
(Authorization: Bearer), путь открыт в middleware. Влито в main AutoPost 24.11 (2e5df28, «вливай»); MOU_UNITS_TOKEN Алина
внесла в Vercel обоих проектов.
MOU Builder: lib/mou/units.js (fetchPlatformUnits, bedroomsFromUnitType), /api/units?project= (только вошедшим), форма:
при выборе проекта без листа юнитов (не C3) Unit Number — список с платформы, выбор или вставка номера подставляет Bedrooms,
Area, Property Type и Parking (parking_spaces из карточки юнита, через to_jsonb — запрос не падает без колонки; пустую не
подставляем). Title Deed на платформе нет — вручную. Без MOU_UNITS_TOKEN / при сбое AutoPost — пустой список, всё как раньше.
Работает с 24.11 (проверено Алиной на Sea La Vie). Первый раз был 401: значения секрета в проектах не совпадали — Алина
перевнесла в оба, оба передеплоены. Обе стороны теперь делают trim секрета; при 401 AutoPost пишет в лог только длины.
Секрет после правки в Vercel действует только после Redeploy.

## Данные юнита с платформы — снова в работе (08.10)

Алина: подтягивать Bedrooms, Area sq.m, Property Type, Unit Number, Parking Spaces (остальное уже из таблицы
PROJECTS). Это ровно версия 7b13d2f (05.10). Причина отката 05.10 по переписке той сессии не названа
(«откати все обратно»); до этого: ключ к базе был владельческий (`neondb_owner`), не только чтение; защита Claude
дважды блокировала работу с ним; на живой базе поиск не проверялся. Для возврата нужен ключ только на чтение от IT.
Отложено (08.10, «давай потом»). План: в Neon через SQL Editor (не кнопкой Roles — та даёт neon_superuser)
`CREATE ROLE mou_reader WITH LOGIN PASSWORD '…'; GRANT CONNECT ON DATABASE neondb TO mou_reader;
GRANT USAGE ON SCHEMA public TO mou_reader; GRANT SELECT ON public.units, public.projects TO mou_reader;` →
строку подключения mou_reader в Vercel mou-builder как `UNITS_DB_URL` (вносит Алина) → вернуть код 7b13d2f,
проверить на Al Sidr-SL3-V-335 и что запись ключом невозможна.

## Филсы в расчётах (08.10)

Алина прислала SOA Saadiyat Lagoons (Al Sidr SL3-V-335): «в расчётах могут быть fils». Проверено: n() разбирает
дробные, calculate() не округляет, money() показывает 2 знака, только если есть филсы (и в форме через /api/preview,
и в договоре). По SOA: OP 8,223,132.16 − paid 2,477,420.16 = 5,745,712.00 (= Balance в SOA), to Seller 2,824,288,
69.87%. С филсами (paid …420.15) → 5,745,712.01 и 2,824,287.99. Тест в `test/mou-core.test.js`.
⚠️ В шапке SOA «Price(AED) 8,223,132.15», а итог по графику — 8,223,132.16; брать итог графика (с ним Balance сходится).

## NOC / Transfer Fee — по проекту и готовности (08.10)

Правило (Алина + комментарии Даши в драфте 1, см. project-memory): NOC — готовые объекты и проекты с «NOC Fee» в
PROJECTS (Sea La Vie, C3 Garden Residence, Gate Towers). Подпись в таблице — одна из двух; при NOC в определениях
только «NOC fee is…», без NOC — только «Transfer Fee – …».
- №1, №2: «Transfer Fee – …» ушло под `{{#if !noc_fee}}` (`scripts/fix-noc-definition.mjs`, в apply-layout-fixes);
- новый №4 (`1OG7MF…`): определение было обрезано («NOC — an official document…», пункт 5 аудита) —
  восстановлено «NOC fee is a fee charged for issuing a No Objection Certificate (NOC) — …», жирный как в №3;
- №3, №5, №6, прежний №4 и C3 — только определение NOC, уже верно;
- тестовые сценарии: подпись «Transfer Fee / NOC Fee» (такой нет) заменена на «Transfer Fee»; тест флага noc_fee.
Проверено на копиях: «Transfer Fee» → только определение Transfer Fee, «NOC Fee» → только NOC.
Проверки после правки: №1, №2 (9216) и новый №4 (6144) — check-markup, check-scenarios, check-combinations — 0.

## №1 Off-plan готов — финальная сверка с эталонами (08.10)

Алина: «off-plan обычный готов». Проверки №1: check-markup, check-scenarios — 0, check-combinations 9216 / 0.
Пословная сверка (`render-text.mjs` + `dump-text.mjs` + `word-diff.py`, эталоны — Google-копии docx):
- «всё включено» ↔ драфт 1 (`1aX_h4yU…`), «без депозитов» ↔ чистовик 1.2 (`1lXf-lodo…`): отличаются только
  подставленные данные и три принятых правила:
  1) определение «Liquidated Damages –» убирается, когда оба депозита есть (`{{#if !both_deposits}}`);
  2) «Upon Buyer/Seller Default, the … shall pay AED … as liquidated damages» — только у стороны без своего
     депозита (в драфте 1 этот кусок помечен «__ … __» как вариант; с депозитом — «The forfeited Security Deposit
     shall be distributed»); без депозитов совпадает с 1.2 пословно;
  3) «Manager's Cheque or Cash» в Payment Table — без точки (решение 06.10).
- Разница по данным сделки: в 1.2 нет определения NOC fee, а метка «Transfer Fee / NOC Fee» есть; в драфте 1 есть
  оба — оставлено как в драфте 1.

## «Manager’s Cheque» в PAYMENT TABLE — жёлтым (08.10)

Алина: «Manager’s Cheque нужно выделить» (в ADM Electronic Fee №1 было без выделения, в чистовиках — вразнобой).
`scripts/fix-manager-cheque-highlight.mjs` выделяет каждое «Manager’s Cheque» в PAYMENT TABLE (все 8 шаблонов,
в apply-layout-fixes). Пример №1 проверен в PDF.

## Логотип: с ним или без (08.10)

Алина: в разделе Template — выбор «With logo / Without logo». Поле формы `withLogo` ("Yes" по умолчанию / "No").
При "No" `createMouDocument({ withoutLogo })` после сборки удаляет плавающие картинки из колонтитулов
(`removeHeaderLogo` в `lib/google/docs.js`; во всех шаблонах MOU и CA 7/8 это только логотип 153×43 pt).
MOU — поле `withLogo` в разделе Template (оба движка); Commission Agreement — отдельное поле `caWithLogo`
в его разделе (Алина: «в commission тоже нужно отдельно спросить»). `generate-sample.mjs --no-logo` — проверка;
пример №1 без логотипа проверен в PDF.

## Таблицы сжимаются, когда текста нет (07.10)

Алина: пустая ячейка Agency Fee и строка Additional Information были выше нужного.
Причин было две, обе исправлены во всех шаблонах MOU (№1, №2, №3–№6 на сайте, новые №3–№6):

- `scripts/fix-table-heights.mjs`: в таблицах PROPERTY DETAILS и PAYMENT TABLE у строк
  (кроме заголовка) снята минимальная высота (в чистовиках была до ~2 см), у абзацев в
  ячейках — интервал после (12 pt).
- `scripts/fix-fee-cells.mjs`: в ячейках Agency Fee и Security Deposit (PAYMENT TABLE)
  разделитель между частями Buyer и Seller теперь внутри условия — пустая строка появляется,
  только когда есть обе части. Ищет только внутри PAYMENT TABLE; повторный запуск — 0 правок.
  Поддерживает оба разделителя: пустая строка (`\v\v`) и просто новая строка (`\v`, прежний №4).
- Оба скрипта добавлены в `apply-layout-fixes.mjs` (значит, и в `rebuild-from-clean.sh`).

Потом Алина: «слишком плотно» — тот же `fix-table-heights.mjs` задаёт ячейкам строк (кроме шапки) отступ
3 pt сверху и снизу (было 0). Применено ко всем 8 шаблонам, повтор — 0 правок.

Шапка PAYMENT TABLE теперь как у PROPERTY DETAILS (была 11 pt и интервал сверху 1 pt → 19,5 pt и 4 pt),
это тоже делает `fix-table-heights.mjs`.

Выделения (Алина, 07.10, «вот такие должны быть выделения»): жёлтым только сумма с AED, пояснение в скобках обычным.
В коде: процент депозита (`*_deposit_basis`, `buildDepositTableLine`) и `adm_admin_fee` («+ AED 575») больше не
выделяются. В шаблонах: `scripts/fix-highlight-parens.mjs` снимает жёлтое со скобки «(» после суммы Agency Fee
(залита в чистовике), применено ко всем 8, добавлено в `apply-layout-fixes.mjs`. Пример №1 проверен в PDF.
Строка Security Deposit в готовых шаблонах (и в №2) была одним плейсхолдером `{{*_security_deposit_table_line}}`,
залитым в чистовике жёлтым и жирным, — вся строка выходила жёлтой и жирной. `scripts/fix-deposit-line-style.mjs`
снимает с плейсхолдера жирный и жёлтое (7 шаблонов, в apply-layout-fixes), а `buildDepositTableLine` размечает
как в №1: `<<⟦AED сумма⟧ />>`, жирные Selling Price / Security Deposit / Buyer / Seller. Пример №3 проверен в PDF.
Шапка таблицы не висит одна внизу страницы (Алина, 07.10: «PROPERTY DETAILS» без строк). Закреплённая шапка
(pinned header) переносила таблицу, но повторяла шапку на продолжении — Алина: «если переносишь, шапка снова не нужна»,
закрепление снято со всех 8 шаблонов. Теперь при создании договора (createMouDocumentV2, шаг 6б,
`lib/google/orphan-headers.js`) документ выгружается в PDF (`unpdf`), и если на странице с шапкой PROPERTY DETAILS /
PAYMENT TABLE нет первой строки таблицы, заголовку Article перед ней ставится «С новой страницы» (до 3 проходов).
Сбой проверки договор не ломает. +~2 с на договор. keepWithNext в ячейке шапки Google Docs не учитывает
(проверено на копии №1). Тест: `test/orphan-headers.test.js`.
Абзац о возврате чеков («the Security Deposit cheque(s) shall be returned to …») выделяется по выбранным депозитам:
стороны — кодом (`deposit_return_parties` в mv: «Buyer and to the Seller» / «Buyer» / «Seller»), окончание «s» —
жёлтым в шаблоне (`scripts/fix-cheques-highlight.mjs`, все 8, в apply-layout-fixes). Проверено на примерах №1
(оба чека и только Buyer).
«75%» в подписи Remaining balance и метка «Transfer Fee:» остаются жёлтыми — решение Алины 07.10.

Строка Additional Information остаётся в две строки: подпись «Number of Car Parking Spaces:»
не помещается в колонку ~4 см. Если нужно в одну — расширить колонку.
Проверки после правок (check-markup, check-scenarios, check-combinations): все 8 шаблонов — 0 замечаний.

## Off-plan проверен целиком (07.10)

№1 (на сайте) и новый №2 (ветка): check-markup, check-scenarios, check-combinations (9216 у каждого) — 0;
жирный №1 = драфт 1 (docx, 0 расхождений), стиль №2 = его чистовик (кроме выравнивания и ст.7–8 из №1);
№1 «всё включено» = драфт 1 и «без депозитов» = чистовик 1.2 пословно (кроме подстановок и правил).
Пакеты по 16 договоров (см. «Папки с тестовыми договорами») созданы кодом сайта и сверены
`verify-batch.mjs` — все совпадают с рендером, маркеров нет, жирный на месте.
Найдено и исправлено: в №2 «ADREC» в конце ст.4 потерял жирный после правки двойной точки.
07.10: в №1 держатель чека «{{buyer/seller_deposit_holder}}» жёлтый во всех четырёх местах (был только в
двух) — как в №2 (Даша: «с покупателем тоже»).
`generate-batch.mjs` теперь переносит договоры в папку тестов (раньше они оставались и в «Готовых MOU»).
07.10: Off-plan закрыт — решения Даши: «Manager's Cheque or Cheque» в №2 и «ADM Verification Certificate»
оставляем как в чистовике, «third party reason» в №1 — как в драфте 1. Всё в `main`. Дальше — №3–№6.

## Заголовок «Memorandum of Understanding (MOU)» — 13 pt (07.10)

Даша: шрифт 13. Был 13 pt только в №1, в №2–№6 — 10 pt. Поставлено 13 pt во всех шаблонах сайта (№1–№6)
и в новых №3–№6.

## Title Deed: №1–№2 — N/A, остальные — номер (07.10)

Даша: «в 1, 2 нужно N/A, в остальных случаях нужен номер». У шаблонов с умолчанием `titleDeedNumber: "N/A"`
в реестре (№1, №2) поле в форме только для чтения со значением N/A, formForTemplate ставит N/A всегда
(даже если в черновике остался номер). У всех остальных (№3–№6, в т.ч. старые №5/№6 и C3) Title Deed
Number обязателен: без него раздел Property — «Needs info», договор не создаётся (строгий режим).

## Off-plan: поле «Remaining Balance %» (07.10)

В Payments — поле процента в строке «Remaining balance of N% of the Original Price». Считается само:
доля Remaining Developer Balance от Original Price (1,090,666 из 1,390,666 = 78.43%); можно вписать
своё — в договор пойдёт оно (`remainingBalancePercent` в normalizeForm/calculate, summary для формы).
AutoMoneyField получил prefix/suffix (у процента — «78.43%» вместо «AED …»). Тест в mou-core.test.js.

## Commission Agreement: подсветка и правки шаблона «8» (07.10)

Подсветка вставленного — как в MOU (`highlightValues: true` в /api/commission): даты, юнит, цена,
стороны, реквизиты агентств (название, должность, представитель, лицензия, адрес — companyBlock),
комиссии и суммы прописью, срок оплаты, имена в подписях. Роль «Seller/Buyer» (payer_role) — без
подсветки. Проверено PDF тестового соглашения на 2 агентства.
Шаблон «8. Commission Agreement (2 agencies)»: «agrees to pay Third Party» → «agrees to pay the Third
Party»; абзац «…the Third Party shall / each be the sole recipient…» был разорван на два — склеен.
В «7» (1 agency) таких мест нет.
Ширина текста «7» и «8» — 16,75 см, как у MOU (07.10): `fix-text-width.mjs <id> 16.75 2.2` — поля 2,2 / 2,05 см,
текст по ширине (в «8» был по левому краю), рамка заголовка растянута. Дата в шапке была прижата табами
(в «7» после смены полей не доходила до края) — табы убраны, абзац даты по правому краю. Оба тестовых
соглашения (1 и 2 агентства) — по 2 страницы, проверено PDF.
Жирные термины в «7» и «8» (07.10, по скриншоту Даши): «Agreement» (кроме «Commission Agreement»), «MOU»,
«First/Second/Third Party», «Parties» — везде в тексте, `scripts/fix-commission-bold.mjs <id>` (повтор безопасен;
«7» — 17 мест, «8» — 20). «Broker» не жирный, как на скриншоте.
Верхнее поле «8» — 3,5 см (99.2 pt), как у «7» (было 3,0 см: на 2-й странице текст начинался вплотную
к логотипу). Тестовое соглашение на 2 агентства — по-прежнему 2 страницы.

## WHEREAS B: «agrees to purchase the Property» без запятой (07.10)

Даша: убрать запятую после «purchase» во всех №1–№6. Убрана в шаблонах сайта №1, №3, №4, №5, №6 (старые
№5/№6 — старым движком) и в новых №3, №6 (в новом №2, №4, №5 её не было). Замена сняла жирный со слова
«Property» там, где он был (№1, новые №3 и №6) — возвращён. Для пересборки по чистовикам правка
«WHEREAS B: без запятой» добавлена в READY_CASH_CLEAN и READY_MORTGAGE_MORTGAGE_CLEAN.
check-scenarios по №1, №3, №4 сайта и новым №3, №6 — 0.

## Вставленное из формы — жёлтым (07.10)

Даша: всё, что вставлено в договор, на выходе выделено жёлтым. Значения при подстановке оборачиваются
метками ⟦ ⟧ (`markValue` в lib/mou/helpers.js; символы частной области Unicode Google Docs молча
вырезает — не годятся), после подстановки и жирного генератор красит текст между метками в жёлтый
(1,1,0 — как в шаблонах) и удаляет метки (`buildValueHighlightRequests` в lib/google/docs.js).
В блоках сторон, подписей, строке депозита — только сами значения (имя, гражданство, паспорт, EID,
доля, суммы, проценты), связки вроде «, nationality:» не красятся. Не красятся служебные подстановки:
номера статей, agencies_word, вводная «Similarly…», держатель чека, кому возвращают чеки, Transfer Fee
label и т.п. (`NOT_HIGHLIGHTED`). MOU (`highlightValues: true` в /api/mou, generate-sample,
generate-batch) и Commission Agreement (/api/commission, с 07.10). Если метка осталась —
генератор пишет «value mark left» в список неподставленного. Остальная жёлтая заливка — из самих
шаблонов (например «the Seller’s Agency as stakeholder» в №1). Проверено PDF на примерах №1 и №2.

## Обязательные поля — строгий режим в форме (07.10)

Даша: все поля обязательны. Create MOU и «MOU and Commission Agreement» не создают договор, пока в разделах
есть хоть один пропуск (сумма чипов «Needs info»): справа «MOU was not created» со списком полей, форма
прокручивается к первому разделу с пропуском (mouPrecheck в app/page.js). У сторон обязательны и Title,
у представителя по POA — все поля, включая POA EID целиком. Пустые обязательные поля сторон подсвечены
тоном «Needs info»; по наведению на плашку раздела или чип — список того, чего не хватает.
Сервер по-прежнему мягкий (MOU_REQUIRE_VALIDATION не включён) — блокирует форма. Commission Agreement
отдельной кнопкой — без этой блокировки. Проверено локально (Playwright, подменены только сессия и
/api/init): запрос на создание не уходит, список и подсветка видны.

## Emirates ID — галочкой (07.10)

Даша: у Продавца и Покупателя галочка «Has Emirates ID». Отмечена — поле EID видно и обязательно
(номер целиком 784-XXXX-XXXXXXX-X, иначе на плашке раздела «Party N: EID» и ошибка в validateMou);
не отмечена — поля нет, EID в договор не идёт, даже если номер остался. Черновики без галочки:
ID есть, если номер введён (`partyHasEid` в lib/mou/helpers.js). У представителя по доверенности
(POA EID) — как раньше, необязательное поле. Тест: test/party-eid.test.js.

## Подписи: заголовок не висит один внизу страницы (07.10)

Даша: «THE SELLER» остался внизу страницы, а подпись уехала на следующую. В PDF цепочка «не отрывать
от следующего» держалась, а в редакторе Google её порвал. Теперь заголовки «THE SELLER», «THE BUYER»,
«SELLER’S AGENCY», «BUYER’S AGENCY» — один абзац со строкой подписи (перенос строки внутри абзаца),
такой абзац не разрывается. `scripts/fix-signature-headings.mjs <id>` (входит в apply-layout-fixes,
повтор безопасен): если между заголовком и подписью был интервал (№1, 12 pt) — пустая строка, если не
было (№2) — одиночный перенос. Применено к №1 и новому №2; check-scenarios, check-combinations — 0,
PDF последней страницы №1 до/после — визуально так же. №3–№6 — когда дойдём (через apply-layout-fixes).

## Форма: строка разделов закреплена (07.10)

Чипы разделов (Template, Agreement, … Articles) закреплены под верхней панелью и видны при прокрутке
(просьба Даши). Высоты панелей — CSS-переменные `--topbar-h` / `--nav-h` (`useStickyHeights` в
app/page.js); от них считаются отступ Preview и прокрутка к разделу. На телефоне чипы в одну строку
с горизонтальной прокруткой.

## Пересборка №2–№6 по чистовикам (06.10)

Чистовики Даши (docx 03.10) лежат на общем диске — бот видит их только с `supportsAllDrives`.
Google-копии в папке «MOU (Prime Bridge)» («ЧИСТОВИК N (Google-копия docx 03.10, не править)»):
№2 `1Sy4FpNvcO2ahf2uL3sU6Os-rZcI_GZEXIrvWYql56Bo`, №3 `17VDP2-Ca5DI_3FNbUkj1gYWDVEjSAg85INVhdkN4r4Y`,
№4 `1Suj6HTQxfljkzRWQ0mHmq4NJ1EECTzyDeF1dF4S3mhs`, №5 `1EREXr3_5zj_o2Lq0M0AYLB-8wvHCWaUR1fWbryingxw`,
№6 `1mB9S9exCjrUNZDK6Yj_dNs-xHfYuKMMahA69SxWxOFU`.

Новые шаблоны («N. DRAFT … — НОВЫЙ (чистовик 03.10, v2)»), в реестре `lib/mou/config.js`:

| # | Шаблон | ID | Правок | Комбинаций без замечаний |
|---|--------|----|--------|--------------------------|
| 2 | Off-plan ипотека | `1tx7RSibxrjdPz3DWjCxzA7Fy_L8CHgIK4JbsJa8Fo9o` | 162 | 9216 |
| 3 | Ready cash to cash | `1OvFwfDrZ57blOIblZCSuNa53B6xUgdfQvxsQQ-qGEbQ` | 158 | 6144 |
| 4 | Ready cash to mortgage | `1OG7MFlEDx3a8RyqJbjtqBjfvhj2aMUQIplJcyaPm2Zs` | 164 | 6144 |
| 5 | Ready mortgage to cash | `1UTrKSLj69RrNQAgoavPCTUdU1CJ37sfK9IB9KcC6AyU` | 188 | 12288 |
| 6 | Ready mortgage to mortgage | `1vty7EFqiiYQs2sgh8gHvxDDPexn8T63ZO4GQ3K1u8C0` | 168 | 6144 |

Прежние шаблоны не тронуты и служат бэкапом (кроме №2 — он в корзине с 07.10): №2 `1VKkYr8F…`, №3 `1G8vUZTj…`, №4 `1fsVQKEK…`,
№5 `1hhruVEi…`, №6 `1qdoj3EI…` (полные ID — в таблице «Шаблоны на движке v2» ниже). После слияния
в `main` — переименовать прежние в «УСТАРЕЛО — …», у новых убрать «— НОВЫЙ (…)» из имени.

Как собрано (для каждого): `markup-*.mjs` по Google-копии чистовика → `scripts/rebuild-from-clean.sh`
(жирный из чистовика `fix-bold`, статьи о дефолте из №1 `copy-default-articles`, `apply-layout-fixes`,
`fix-payment-text-plain`, `fix-signature-gap`, `fix-article4-gap`) → check-markup, check-scenarios,
check-combinations — 0 замечаний; check-style — жирный совпадает с чистовиком (расхождения только
выравнивание по ширине и отступы ст.7–8 из №1); текст «всё включено» сверен с чистовиком пословно
(`render-text.mjs` + `dump-text.mjs` + `word-diff.py`): отличаются только подстановки и правила ниже.

Правки разметки (`scripts/markup/*`): ищут уже «Agency» (`toAgency` в `offplan-edits.mjs` переводит все
find/replace), «Security Deposit:», «Upon signing this Agreement», абзац Продавца без реквизитов чека
размечается (в чистовиках он есть), образцы 000,000 / 000000 / 00.00.2026 — в конфиге `*_CLEAN`.
`article78: "copy"` — статьи 7–8 не размечаются, их целиком приносит copy-default-articles.
Новые конфиги: `OFFPLAN_MORTGAGE_CLEAN`, `READY_CASH_CLEAN`, `READY_MORTGAGE_CLEAN`,
`READY_MORTGAGE_CASH_CLEAN`, `READY_MORTGAGE_MORTGAGE_CLEAN`; dry-run: `node scripts/markup/dry-run.mjs clean-N`.

Что поправлено в чистовиках при разметке (текст Даши иначе не трогали):
- №3: в строке Security deposit стоял текст строки Agency Fee — заменён образцом строки депозита
  (её всё равно собирает движок). Подпись «Security deposit:» со строчной оставлена, как в чистовике.
- №4, №6: убран абзац «The Seller shall cooperate with the Buyer’s financing bank…» (решение 05.10;
  чистовики 03.10 его ещё содержали). В №2 он остаётся.
- №2, №4, №6: «Mortgage Pre-Approval for an amount equal to the agreed Selling Price» → без суммы
  (решение 04.09 / 13.09, как было в живых №2/№4).
- №5, №6: у подписи агентства Продавца стояла дата Покупателя; в №6 плейсхолдеры подписей
  агентств были испорчены скриптом Agency (`{{seller_Agency_name}}`) — возвращены.
- №2: точка в конце ст.4 в чистовике уже есть — старая правка её больше не добавляет.
- Скобка ADM Fee в №3–№6 по-прежнему приводится к «valuation, whatever comes higher)».

Следствие переноса статей 7–8 из №1: в №2–№6 распределение liquidated damages («This amount shall be
distributed as follows: a) 80% … b) 20%») теперь показывается и без депозитов — как в №1 (чистовик 1.2).

Движок и форма: набор статей `ready-mortgage-mortgage-v2` (20 статей) для №6; в реестре у №5
`sellerMortgage`, у №6 `ready + mortgage + sellerMortgage`, суммы по умолчанию из чистовиков
(№6: ADM Electronic 1,392, Mortgage Release Fee 960, без Unit Verification). Выбор Buyer Funds в
форме — только у №5 (в №6 у Покупателя ипотека). Проверки знают №6: флаги `--ready --mortgage --seller-mortgage`.

Вопросы по №2 (Off-plan ипотека, оставлено как в чистовике) — задать сейчас:
- «ADM Verification Certificate» вместо «ADM Valuation Certificate» (в №4–№6 — Valuation) — опечатка?
- «by Manager's Cheque or Cheque» в строке суммы Продавцу (было «by Manager's Cheque»).

### Отложенные вопросы (готовые объекты — задать, когда дойдём до №3–№6)
- ~~№3: «Security deposit:» со строчной~~ — решено 21.10: «Security Deposit:».
- (из «Ждём ответа Миши» ниже — Bailing, админ-сбор 575, Type of Area — тоже про готовые объекты.)

### Записи реестра для №3–№6 (вписать в `lib/mou/config.js`, когда дойдём)
```js
{ id: "1OvFwfDrZ57blOIblZCSuNa53B6xUgdfQvxsQQ-qGEbQ", label: "3. Ready — cash to cash", docTitle: "Cash to Cash Memorandum of Understanding (MOU)",
  engine: "v2", articles: "ready-cash-v2", ready: true,
  defaults: { admElectronicFee: "919", admValuationFee: "1,037", developerNocFee: "2,750", communityNocFee: "1,050" } },
{ id: "1OG7MFlEDx3a8RyqJbjtqBjfvhj2aMUQIplJcyaPm2Zs", label: "4. Ready — cash to mortgage", docTitle: "Cash to Mortgage Memorandum of Understanding (MOU)",
  engine: "v2", articles: "ready-mortgage-v2", ready: true, mortgage: true, unitVerification: true,
  defaults: { admElectronicFee: "1,392", admValuationFee: "1,037", developerNocFee: "2,750", communityNocFee: "1,050", unitVerificationFee: "103.50" } },
{ id: "1UTrKSLj69RrNQAgoavPCTUdU1CJ37sfK9IB9KcC6AyU", label: "5. Ready — mortgage to cash", docTitle: "Mortgage to Cash Memorandum of Understanding (MOU)",
  engine: "v2", articles: "ready-mortgage-cash-v2", ready: true, sellerMortgage: true,
  defaults: { admElectronicFee: "919", admValuationFee: "1,037", developerNocFee: "2,750", communityNocFee: "1,050", mortgageReleaseFee: "960" } },
{ id: "1vty7EFqiiYQs2sgh8gHvxDDPexn8T63ZO4GQ3K1u8C0", label: "6. Ready — mortgage to mortgage", docTitle: "Mortgage to Mortgage Memorandum of Understanding (MOU)",
  engine: "v2", articles: "ready-mortgage-mortgage-v2", ready: true, mortgage: true, sellerMortgage: true,
  defaults: { admElectronicFee: "1,392", admValuationFee: "1,037", developerNocFee: "2,750", communityNocFee: "1,050", mortgageReleaseFee: "960" } },
```

## №1: правый край текста 16,75 см (05.10)

В эталонном docx поля 2,2 см (текст 16,6 см), а таблицы 16,72 см — Payment Table вылезала за текст.
По просьбе Даши правый край всего текста — 16,75 см по линейке: левое поле 2,2 см, правое 2,05 см,
все три таблицы (шапка, Property Details, Payment Table) растянуты пропорционально до 16,75 см.
Там же правый отступ всех абзацев обнулён (было −0,07 и −0,82 см — абзацы о депозите в Article 6
вылезали за край почти на сантиметр), а 4 абзаца «по левому краю» («The Selling Price…», «Any
governmental…», «(hereinafter referred to as the … Agency)») переведены на выравнивание по ширине,
как весь текст. Скрипт `scripts/fix-text-width.mjs <id> [см]`, повторный запуск ничего не меняет.
Проверено PDF на копии.

## №1: пустая строка перед «The forfeited Security Deposit…» (05.10)

В статьях о дефолте Покупателя и Продавца пустая строка перед «The forfeited Security Deposit shall be
distributed as follows:» пропадала: движок, вырезая соседний блок {{#if !buyer_deposit}}, забирал её
как разделитель. Теперь это перенос строки (\u000b) в начале абзаца: «{{#if buyer_deposit}}\u000bThe
forfeited…». `scripts/fix-forfeited-gap.mjs <id>`. Проверено на копии: PDF + check-combinations
(9216 комбинаций, 0 замечаний).

## №1: одинаковый отступ текста в таблицах (05.10)

В Property Details было поле ячейки 0 + отступ абзаца 2 pt, в Payment Table — стандартное поле ~5 pt:
текст начинался на разном расстоянии от рамки. Теперь в обеих поле ячейки слева/справа 2 pt,
отступы абзацев в ячейках 0 (строку-заголовок не трогаем). `scripts/fix-table-padding.mjs <id> [pt]`
(заменяет 5 pt из fix-payment-table-indent.mjs). Проверено PDF на копии.
Колонтитул с подписями (таблица) — поле ячеек слева 0, ширина 16,75 см, строки начинаются по краю
текста: `scripts/fix-footer-align.mjs <id> [см]`.
Номер в ссылках «Article N» внутри текста (WHEREAS A/B, ст. 7/8) — жирный, как слово Article:
`scripts/fix-article-ref-bold.mjs <id>`.
Payment Table по колонкам как Property Details (левая 8,43 см, правая 8,32, всего 16,75 —
разделитель колонок на одной линии): `scripts/fix-payment-columns.mjs <id>`.

## Commission Agreement «7»: нижнее поле (05.10)

Нижнее поле шаблона «7» (одно агентство) было 5,7 см при пустом колонтитуле (у «8» — 2,2 см,
у MOU — 3,2 см) — с двумя продавцами последний абзац Article 2 уезжал на 2-ю страницу.
Поле уменьшено до 3,2 см (91.1 pt, как в MOU), по согласию Даши. Проверено PDF на копии её
договора The Row-B5-07-15: Article 2 целиком на 1-й странице, 2-я начинается с «3. Governing Law».

## Agency вместо Agent, Title Deed N/A, чистовики №2–№6 (06.10)

- «Agent» → «Agency» по тексту шаблонов №1–№6 (тело и колонтитулы, «the Agent», «Agents» → «Agencies»,
  «agents’» → «agencies’»): `scripts/fix-agency-wording.mjs <id>`. C3 НЕ трогать (Даша): старый движок
  (lib/google/docs.js) ищет в их тексте фразы со словом «Agent». Commission Agreement — «Agent» не было.
- Title Deed пустой — в договор «N/A» во всех шаблонах (normalizeForm). С 07.10: в №1–№2 всегда N/A, в остальных обязателен.
- Даша дала чистовики (docx, 03.10) как эталон для №2–№6: №2 `1dFoxeFeI27gIuinjKcFtRtuI_EheRH1e`,
  №3 `1gnwGupIsGfqCCVqfqOPFfTipZRCg9CVB`, №4 `1PF9rWkaiEcdBhlaG66pp9bLgyLsIdC9J`,
  №5 `1b4vthq_LJOxddmEeWRtoAjN0khkyDIqy`, №6 `1_4UtEmXwXtvikjlHmLu6t38X8Dp6mAlM`. Живые №2–№5 — старая
  редакция (~30–100 строк отличий). План: разметка (scripts/markup/*) на Google-копии чистовика — сейчас
  не находит 32–37 правок из ~180 (новые формулировки, образцы значений), поправить правки; затем
  жирный из чистовика, copy-default-articles из №1, apply-layout-fixes, проверки, замена с бэкапом.
  Порядок: №5 («да» Даши 06.10), №3, №4, №2; №6 — разметки ещё нет.
  Что мешает разметке на чистовиках (dry-run): «Agent» → «Agency» в find/replace правок; «Security Deposit:»
  с заглавной; строка депозита в таблице «…Selling Price, Security Deposit cheque issued by the Buyer in favour
  of the Seller)»; «Upon signing this Agreement» с заглавной; образцы 000,000 / 000000 / 00.00.2026 вместо
  528,013 / 174369 / 14.04.2026; абзац Продавца без реквизитов чека в чистовике уже есть (правка вставляла
  его сама); «to the Buyer’s Agency on the Transfer Date» (строчная the); «via agencies’ email»; «respective
  Agencies»; колонтитул «Seller’s Agency signature». Статьи 7/8 после разметки — copy-default-articles из №1.
- Статьи о дефолте (liquidated damages, распределение 80/20 всегда) скопированы из №1 в живые №2–№4
  (`scripts/copy-default-articles.mjs <№1> <шаблон>`), check-scenarios + check-combinations — 0 замечаний.
  В №1 там же подсветка как в чистовике: жёлтым только суммы (`scripts/fix-ld-highlight.mjs`). `scripts/markup/dry-run.mjs <ключ> [id]`
  теперь принимает документ третьим аргументом. «.00» в №5/№6 — образцы значений, уйдут с разметкой.

## №1 без депозитов — по чистовику 1.2 (06.10)

Даша: эталон для off-plan без Security cheques — чистовик 1.2 «NO DEPOSIT CHEQUES»
(`1lXf-lodoCXjaDhH8nyo7v0U3YhhMud3x`). Сверка текста варианта «Ни у кого» из №1 с ним:
- распределение liquidated damages («This amount shall be distributed as follows: a) 80% … b) 20% …»)
  было под {{#if any_deposit}} — без депозитов пропадало. Условие снято (`scripts/fix-ld-distribution.mjs`),
  проверка: check-scenarios + check-combinations (9216, 0);
- Location: «Yas Island, Abu Dhabi» → «…, Abu Dhabi, UAE» (formatPropertyLocation);
- 07.10: «purchase, the Property» уже совпадает с 1.2; «any third-party reason» в первых абзацах статей
  о дефолте → «any third party reason», как в драфте №1 (docx `1aX_h4yU…`) и 1.2 (решение 07.10).
  «third-party, or other fees» и «third-party offers» — с дефисом, как в драфте. Теперь вариант «Ни у
  кого» №1 совпадает с 1.2 пословно (кроме подстановок и строк, которые зависят от данных сделки).
В №2–№4 распределение без депозитов ещё под условием — по просьбе.

## AGENTS из формы + способ оплаты обычным шрифтом (06.10)

AGENTS: при создании MOU / Commission Agreement новые агентства и новые представители сохраняются во
вкладку (`syncAgents` в lib/google/sheets.js, тест test/agents-sync.test.js): строка = агентство +
представитель; поправленные в форме лицензия/адрес — во всех строках агентства, должность — в строке
представителя; пустые поля формы таблицу не затирают; сбой записи договор не отменяет. В форме у
Representative — список представителей выбранного агентства, выбор подставляет должность.

«Manager's Cheque or Cash» в Payment Table — обычным шрифтом и без точки (код + `fix-payment-text-plain.mjs`
для №1–№6). Правило Даши: правки оформления применять к шаблонам №1–№6.

## Пустые строки без депозитов + форма (06.10)

Тесты Off-plan (обе стороны с чеком / только Покупатель / никто) показали: без депозитов пропадали пустые
строки перед статьёй после Article 5 и после статьи о дефолте Продавца, и перед «The … shall have no
further claim». Причина — движок, вырезая блок, забирает соседнюю пустую строку, а после статьи о депозите
и статьи о возврате депозита отступ был интервалом абзаца. `scripts/fix-nodeposit-gaps.mjs` (входит в
apply-layout-fixes): пустая строка перед такой статьёй — отдельным абзацем (его и забирает блок), перед
«The … shall have no further claim» и «Upon … Default» — перенос \v. Применено к №1–№4, проверка:
check-scenarios (теперь ловит и ПРОПАВШУЮ пустую строку — сравнение с «всё включено») + check-combinations.
В №2/№4 в статье о дефолте Продавца пустых строк не было вовсе — добавлены, как в №1.

Форма: на плашках разделов считаются все поля, которые печатаются в MOU — Title Deed, парковка, Project No.
(готовые), реквизиты включённых агентств (Representative, License, Address). Блок Signatures убран, дата
подписи в договор не идёт (слово «Date:» в подписях остаётся пустым).

## Правки оформления №1 — во всех шаблонах MOU (05.10)

По просьбе Даши правки 1–10 из списка за 05.10 применены ко всем шаблонам MOU: №1, №2, №3, №4,
№5, №6, C3-1, C3-2 (1.2 убран из выбора — не трогали; Commission Agreement — другие правки).
Один прогон: `node scripts/apply-layout-fixes.mjs <id>` — поля 2,2 / 2,05 см и текст по ширине до 16,75 см
(в №2–№6 и C3 поля были 2,54 / 2,54), отступы ячеек 2 pt, колонки Payment Table как у Property Details,
колонтитул по краю текста, жирные номера в «Article N», пустые строки в статьях о дефолте,
«не отрывать от следующего». В старых шаблонах (№5, №6, C3) условий {{#if}} нет — правки 9–10 там не нужны.
Проверка: на копиях; №2–№4 — check-scenarios + check-combinations (0 замечаний), №5, №6, C3 — PDF
(ни одна страница не кончается заголовком). check-scenarios теперь ловит «пустая строка + \v» как две
пустые подряд (так поймали лишний перенос в №2 и №4 — там перед «This amount…» уже была пустая строка).
В №2 текст статей о дефолте ещё старый (не редакция №1): лишние пустые строки внутри списка a)/b),
нет пустой строки перед «Upon Seller Default» — поправить, когда Даша дойдёт до №2.

## Ничего не висит внизу страницы в одиночку (05.10)

Баги: «SELLER’S AGENCY» оставался внизу 6-й страницы без своих Company/Date/Stamp;
«WHEREAS:» и «Article 11» висели одни внизу страницы. Скрипт
`scripts/fix-keep-with-next.mjs <id>` (повторный запуск ничего не меняет), применён к №1:
- заголовки (Article …, BY AND BETWEEN:, AND, WHEREAS:) и абзацы, которые кончаются «:»
  (28 шт.), плюс пустая строка сразу после них — «Не отрывать от следующего»;
- от последнего Article (Electronic signature) до конца — «Не отрывать от следующего» и
  «Не разрывать абзац»: Article 17 переносится вместе со всеми подписями.
Внизу предыдущей страницы остаётся пустое место — раздвинуть текст по высоте Google Docs
не умеет. Проверено PDF на копии, 4 сценария: ни одна страница не кончается заголовком.
Если Даша правит шаблон и добавляет новый Article — прогнать скрипт ещё раз.
Остальные шаблоны — по просьбе Даши.

## Правки 03.10 — новая редакция №1 от Даши

Источник — docx `1aX_h4yUCAgWBJb4cZs2lwcayXZOw-VEn` (не менять). Бэкап шаблона №1 до правок —
«Копия 1. DRAFT Off-plan…» `1UueFOjh4uwaW-ACwcJaVkSBKCUODyt3nsUFtqbqcF8o`.
- `patch-template.mjs … agent-to-agency` — Agent/Agents → Agency/Agencies по всему №1 (18 мест), «Property» в ст.1 A.
- `patch-template.mjs … article6-bold` — жирный в ст.6 как в редакции; держатель чека и стороны возврата
  несут `<<жирное>>` из кода (`depositHolder`, `deposit_return_parties`).
- Строка Security deposit в таблице (код, все шаблоны): «(10% of the Selling Price, Security Deposit cheque
  issued by the Buyer in favour of the Seller)».
- Cheque Timing: новый вариант «Later» — чека пока нет, абзац ст.6 без реквизитов; при Later/Delayed
  реквизиты чека больше не обязательны.
- Агентства: по умолчанию выбирается PRIME BRIDGE ровно как в AGENTS, реквизиты подставляются сразу;
  ячейки AGENTS чистятся (`cleanAgent`: «#» у лицензии, переносы, должность в ячейке имени).
Проверки №1: check-markup, check-scenarios, check-combinations (9216) — 0; №2–№4 — 0.
Шаблоны №2–№4 по-прежнему с «Agent» — редакция пришла только для №1.

## Правки 03.10 (вечер)

- Суммы без «.00», если копеек нет (`money()` в helpers — все шаблоны и Commission Agreement); с копейками — два знака.
- «provided» → «issued» в строках депозита таблицы ст.4 в шаблонах №5, №6, C3-1, C3-2 (текст-образец),
  поиск в `scripts/markup/offplan-edits.mjs` обновлён под новый текст.
- C3-1, C3-2: строка депозита — «AED 000,000.00 / (10% of the Selling Price, Security Deposit cheque issued by the Buyer
  in favour of the Seller)», оформление как в №1 (при разметке C3 искать уже этот текст).
- Обновлённая редакция №1 (docx 1aX_h4yU…, вечер 03.10): `patch-template … redaction-1003` (20 правок текста
  и жирного), в коде — «Mr(s).» у представителя по POA, держатель «the **Buyer’s Agency** as **stakeholder**»,
  «upon signing this **Agreement**». Абзац про банк Покупателя Даша из №1 убрала — шаблон №1 совпадает с docx.
- 1.2 (no deposit cheques) `1BsYaITx…` — содержимое обновлено из docx Даши `1lXf-lodo…` (ID тот же, на сайте не
  используется). Отличия 1.2 от №1 вне депозитов: «by Credit Card» в Transfer Fee, абзац LPC с датой, «third party».
- Имена файлов: «<docTitle> <юнит>» (docTitle в реестре `lib/mou/config.js`), «Commission Agreement <юнит>».

- 04.10: из таблицы подписей в колонтитуле №1 убрана строка «Company Stamp» (`scripts/remove-footer-stamp.mjs`);
  жирный №1 сверен с docx (`scripts/sync-bold-from-docx.mjs`, 55 слов). «Company Stamp» убран из колонтитула и в №2–№4.
- 04.10: перед «THE SELLER» во всех шаблонах (1–6, C3, 1.2) ровно одна пустая строка без интервалов, в №1 убран
  интервал после «Article 9» (`scripts/fix-signature-gap.mjs`, повторный запуск безопасен).
- 04.10: движок — разделитель у удалённого блока ищется с пропуском уже удаляемых абзацев (ст.6: депозит
  только у Покупателя больше не оставляет пустую строку перед «Upon successful completion»). №1: пустая
  строка перед ст.4 заменена интервалом над заголовком (`scripts/fix-article4-gap.mjs`). check-combinations
  под новые формулировки; №1 и №2 — 9216 комбинаций без замечаний.

- 05.10: абзац «The Seller shall cooperate with the Buyer’s financing bank…» оставлен только в №2 и C3-2,
  из №4 и №6 удалён вместе с пустой строкой перед ним (по решению Даши).

- 05.10: списки — национальности Russian Federation / UAE / Kazakhstan первыми, агентства — PRIME BRIDGE первым,
  остальное по алфавиту; cleanAgent распознаёт перепутанные Position/Representative (в AGENTS 11 строк поправлены);
  дата чека в договоре dd.mm.yyyy; подписи нескольких сторон — без пустого абзаца между ними; таблица ст.4 №1–№4 —
  поля ячеек 5 пт, абзацы без отступа, строки без минимальной высоты (`scripts/fix-payment-table-indent.mjs`).

## Commission Agreement (03.10)

Отдельный документ к MOU, секция «Commission Agreement» внизу формы, кнопка Create Commission Agreement,
маршрут `/api/commission`, логика `lib/mou/commission.js`. Документ кладётся в «Готовые MOU» и пишется в DRAFTS_LOG.
- Шаблоны (копии .docx Даши `1nwKtbLm…` и `1WGHPes9…`, размечены `scripts/markup-commission.mjs`):
  7 (1 agency) `13KTXRtzB0lfbjYYza4yeUBZExFQrzpO-VCHGf_aqXCA`, 8 (2 agencies) `1YdVvN1OhhFBtnL-Yu5WfANRDDAAKWQQkYnoXp5yQCHI`.
- Стороны: Seller (обычно) или Buyer из MOU + 1–2 агентства; или компания + одна компания (шаблон 7,
  флаг `payer_is_company`). Если платят обе стороны сделки — два отдельных соглашения.
- Агентства не обязаны совпадать с MOU, реквизиты — из AGENTS. Комиссия по умолчанию 2,1% от Selling Price.
- Дата соглашения — дата создания (сегодня), выбирается вручную в редких случаях; дата MOU — из формы MOU.
- Срок оплаты: «in full on the day of transfer» или «within N (words) business days following the Transfer Date», N в форме.
- Кнопка «Create MOU and Commission Agreement» в нижней панели — оба документа по одной форме.
- Подписи (04.10): «Name: …   Signature: ____» и «Date:»; у компании Name — должность и представитель («Manager Mikhail Slobodchikov») и строка «Company Stamp».
- Вёрстка (`patch-commission-layout.mjs`): дата соглашения в шапке ({{ca_date_header}}, «3 October, 2026»),
  пустые строки перед п.3 и п.4, заголовки держатся со следующим абзацем.
- Ждём текст для договора только между агентствами (до трёх) — шаблона нет.

## Отложено: Property с платформы (03.10)

Идея — по номеру юнита подтягивать в Property данные с app.primebridge.estate (проект, тип, спальни,
площадь, локация, при наличии цены). API у платформы нет, данные только со страниц после входа; учётку
блокируют за частые входы. Варианты: через AutoPost (`primebridge-estate/pb-autopost`, `lib/platform.ts`)
или напрямую с отдельной учёткой в env Vercel. Для работы нужны: доступ к app.primebridge.estate в сети
облачной среды и доступ сессии к репозиторию pb-autopost. Title Deed, аренда, Additional Information — руками.

05.10 попробовали: поиск юнита в Property по базе IT-команды (Neon, `UNITS_DB_URL` из Vercel AutoPost,
только чтение) — подставлял Unit Number, Property Type, Bedrooms, Area, Parking. По просьбе Даши
откатили в тот же день (revert 7b13d2f, aad1fa7), `UNITS_DB_URL` с Vercel mou-builder убрана.
Код можно вернуть из этих коммитов.

## Шаблоны на движке v2

| # | Шаблон | Размечен | Бэкап до разметки | Правок |
|---|--------|----------|-------------------|--------|
| 1 | Off-plan `1qedPsMWpFLRFqjxPwuK53fXY_43AkkSC5bGc_rAXG0k` | 30.08 | `1KThc8Zq0G50zppR_cRGech6nhyyZSsTwzdw2_uM2RTo` | 170 |
| 2 | Off-plan ипотека `1VKkYr8FoFlLlHOVx_aoasdgZzYtB8hP4zaioqm4OaB0` (прежний, в корзине с 07.10) | 05.09 | `12Zcp4G28uLcBEh0XtF1ulgAotC8uju6UV6oPBRMCcU8` | 179 |
| 3 | Ready cash to cash `1G8vUZTjrnBjSdstRNyEuoypRVVoRg8udywTu5g-e1Jk` | 08.09 | `121Mwvo-6GlqkEJ3fMZ52DsdF4XrvdTVm9UpcY6L_0o4` | 178 |
| 4 | Ready cash to mortgage `1fsVQKEKGYNng0ND1kkensdIqUOOQ7h_KgobDCoKwN-E` | 13.09 | `1HxLbN1-SpgGVej2avkZLFkDMgMM6i2d_hoylOJyPWEA` | 182 |

Чинить начертание после разметки: `fix-bold.mjs <шаблон> <бэкап>`, для шаблонов
с ипотечной раскладкой ст.7–8 (№2, №4) — с флагом `--mortgage`.

Разметка неидемпотентна: повторный прогон по уже размеченному документу его сломает.
Перед прогоном по оригиналу бэкап делается сам (`--original`).

## №5 Ready mortgage to cash

С 06.10 — пересобран по чистовику (см. «Пересборка №2–№6»), вписан в реестр. Прежний черновик
`1-zyRMRg_qjbjRt5TtEBZW4gZaSkdStLHZjaRj48gvoc` и пакет `1SdMGVK92gK0cylUTl1Pf_lyBlhtFUbnG` — по старой
редакции, устарели.

## Папки с тестовыми договорами

Договоры для проверки глазами, сгенерированы тем же кодом, что и сайт, и сверены
с шаблоном слово в слово (`scripts/verify-batch.mjs`).

- №1 off-plan, 16 договоров (07.10): `1SQjNjY_GQwtoGA5v3eXxQ9GETKzLQ7xC`
- №2 off-plan ипотека, новый шаблон, 16 договоров (07.10): `1ZkJMYw1C2yZr7NElKQj-9M4VwSzrdWTj`
- устарели (переименованы «УСТАРЕЛО — …»): №1 `1dlghjYRbyV86tPdpSF-D5naSYpoHyOzY`, №2 `1LULl4rudx4ceyH4XvsZ3vnIF1ithM8CE`
- №3 Ready cash to cash, 18 договоров: `1lGuaPXKl2cE0HvzJCTk7bS2GxvqSwnJB`
- №4 Ready cash to mortgage, 18 договоров: `1TSfJWJYJLvpUtdw6Tf_tncpY7XwFW2C4` (сверены с боевым)

Устаревшие пакеты переименовываются в «УСТАРЕЛО — …», а не удаляются. Пакеты №2–№4 выше собраны
по прежним шаблонам (до пересборки 06.10).

## Ждём ответа Миши

1. «Bailing» в строке ADM Fee — что это должно значить.
2. ~~Нужен ли админ-сбор 575 в готовых объектах~~ — решено 21.10 (Алина): в готовых ADM Fee = 2% от Selling Price, без 575, как в эталоне №3.
3. ~~Type of Area~~ — решено 21.10: в готовых объектах «Residential - Household Living».

Плюс вопрос 24 из ревью: включать ли артикль «the» в определяемый термин в шапке.

## Решения, принятые Алиной

- В готовых объектах способ оплаты Продавцу зашит: только Manager's Cheque,
  поле в форме заблокировано (06.09).
- Суммы NOC и ADM в готовых объектах фиксированные, но правятся перед генерацией:
  Developer NOC 2 750, Community NOC 1 050, ADM Electronic 919, ADM Valuation 1 037.
- ADM Fee в ипотеке и готовых объектах — ровно 2% от Selling Price, без админ-части.
- Номер проекта в готовых объектах вводится вручную, номер парковки — конкретный.
- «REVENUE ACCOU» в строке ADM Fee — не опечатка, так и должно быть.
- Суммы сборов по умолчанию — свои у каждого шаблона, из его исходника, и правятся
  в форме (13.09). Лежат в реестре `lib/mou/config.js`, поле `defaults`. У №4 ADM
  Electronic 1,392 (как в исходнике №4), не 919 как в №3.
- В №4 новая строка Unit Verification / Search Certificate: поле с подстановкой 103.50 (13.09).
- В №4 статья 10 без «for an amount equal to the agreed Selling Price» — как в №2 (13.09).
- В №4 убраны два пустых абзаца в конце документа — иначе мог появиться пустой лист.
- Определение Liquidated Damages при двух депозитах убирается (комментарий Даши), при этом
  в статье про одобрение застройщика остаётся «neither Party shall be entitled to claim
  the liquidated damages». Нестыковку нашёл GPT 13.09; Алина решила оставить как есть —
  не поднимать повторно.
- Документ 14 пакетов (фиксированный депозит) проверен 13.09: суммы 150,000 и 120,000
  на месте во всех пакетах. Замечание GPT про 167,000 было ошибкой — он перепутал файлы.
- №5 (13.09): Mortgage Release Fee — поле с подстановкой 960; банк Продавца — выпадашка
  со списком банков и своим вариантом; деньги Покупателя в ст.10 — Own funds (по умолчанию)
  или Own funds, Personal Loan, Equity Release; сумма Продавцу — вся Selling Price одной
  строкой с припиской про Liability Letter, как в исходнике.
- Personal Cheque в ст.10 №5 (и №6) держат по правилу депозитных чеков: агентство Продавца,
  без него — агентство Покупателя, без агентств — сам Покупатель (13.09).
- Мягкий режим валидации оставлен: договор создаётся даже с пропусками, пока на
  Vercel нет `MOU_REQUIRE_VALIDATION=true`. Включать — решение Алины.

## Дальше

Off-plan (сейчас):
1. ✅ №2 (Off-plan mortgage): «by Manager's Cheque or Cheque» в строке суммы Продавцу — оставляем (Даша, 07.10).
   (07.10, решение Даши: в №2 строка «ADM Verification Certificate: AED 925.75 / to be paid by the Buyer
   to DMT ADREC – REVENUE ACCOU upon request by Bank transfer or Card» — как в чистовике, не Valuation.) В №2 по его чистовику «any third-party reason» с дефисом и без «or»
   перед ним — выровнять с №1, если Даша скажет.
2. ✅ 07.10 ветка залита в `main`: на сайте новый №2. Прежний №2 (`1VKkYr8F…`) — в корзине Диска (Даша:
   «ненужное можно удалить»), новый переименован в «2. DRAFT Off-plan–mortgage_».

Готовые объекты (потом):
3. Отложенные вопросы, вписать №3–№6 в реестр (записи выше), переименовать файлы, проверка на проде.
4. C3-1 и C3-2 — нужен блок стороны-юрлица, его ещё нет.

Бот к Google с 03.10 работает от d.kim@primebridge.estate: проект Google Cloud «MOU App»
(`prime-bridge-ad-site`, аккаунт adminad@primebridge.estate), consent screen Internal —
токен не истекает через 7 дней. OAuth-клиент бота — `mou-bot-web` (Web application,
redirect `https://developers.google.com/oauthplayground`), refresh token получен через
OAuth Playground со своими credentials. Клиент `MOU App` в том же проекте — вход на сайт,
не трогать. В облачных сессиях Claude ключи лежат в переменных окружения «Work»
(`GOOGLE_BOT_CLIENT_ID` / `_SECRET` / `_REFRESH_TOKEN`); `scripts/google-bot.mjs` берёт их
оттуда, если нет `.env.local`. Перевыпуск — так же через Playground.

Порядок работы с новым шаблоном: прочитать документ с комментариями → задать Алине
вопросы по расхождениям → разметить черновик → проверки → пакет договоров →
по «да» Алины разметить оригинал → вписать в реестр `lib/mou/config.js`.

## Имя файла: проект + юнит для части проектов (28.11)

Алина: «название проекта+юнит, но не для всех проектов» — отметила список. lib/mou/core.js → PROJECTS_NAMED_IN_FILE:
Al Naseem, Fahid Beach House/Residences/Terraces, Mamsha Gardens, Manarat Living, Mandarin Oriental Residences,
NOBU Residences, Nouran Living, The Arthouse, The Row Saadiyat, The Source, Vida Residences, Yas Golf Collection, Yas Living.
У них MOU и Commission — «<договор> <проект> <юнит>» («… The Arthouse R21-0504»); C3 — «<договор> C3 Garden Residence Unit <юнит>»
(PROJECTS_NAMED_WITH_UNIT); у остальных — «<договор> Unit <юнит>».
Добавить проект — дописать в список.

## Первая фраза MOU (03.12)

Алина: «This Agreement is entered into on the Date <дата>», Agreement и дата жирные. Во всех 10 шаблонах MOU
«is signed and entered on the Date» → «is entered into on the Date» (scripts/fix-intro-entered-into.mjs, обычным шрифтом;
«Agreement» и {{agreement_date}} и так были жирные). Проверено по начертанию во всех десяти. Эталон offplan-v2-template.md обновлён.

## POA: «represented by» (03.12)

Алина: «has designated Mr(s). Name Surname» → «represented by Mr(s). Name Surname». Код: core.js buildPartyBlock (все MOU и
Commission), config.js LUCKY_HOLDING.partyBlock (Commission C3), make-c3.mjs; в шаблонах фраза была только у C3 1/2 (блок
LUCKY HOLDING) — заменена scripts/fix-poa-represented-by.mjs обычным шрифтом.

## Commission Agreement: п.3 Governing Law and Jurisdiction (04.12)

Алина (скриншот): «3. Governing Law and Jurisdiction», 3.1 (законы Абу-Даби и ОАЭ) и 3.2 (исключительная подсудность судам
Абу-Даби). Оба шаблона CA (одно и два агентства) — scripts/fix-commission-governing-law.mjs: заголовок жирный, 3.1/3.2
обычным шрифтом, как на скриншоте (раньше «Agreement» в этой фразе было жирным — по скриншоту убрано).

## C3: Admin Fee 2,625 с VAT (07.12)

Алина: только шаблоны C3 Garden — «Admin Fee: AED 2,625 / (AED 2,500+VAT) to be paid by the Buyer to the Developer by Bank
Transfer or Card». Сумма по умолчанию developerAdminFee 2,625 (config.js, оба C3); в скобках — {{developer_admin_fee_net}}
= Admin Fee / 1,05 (core.js), пересчитывается, если сумму поменять в форме. Шаблоны C3 1/2 — scripts/fix-c3-admin-fee.mjs
(вставки обычным шрифтом, «the Developer»). Потом по просьбе Алины в скобках «(AED 2,500+VAT)» — без «5%» и пробелов.

## Commission C3: «C3 Garden - Unit N» терялся (07.12)

Алина: в CA C3 вместо «C3 Garden - Unit 106» было просто «106». Причина: app/page.js commissionBody не передавал templateId
выбранного шаблона MOU → caPropertyLabel и fixedSeller не находились. Исправлено: templateId идёт в /api/commission;
плюс в commission.js mouTemplateFor — без templateId шаблон ищется по проекту (project в реестре), тест добавлен.

## №3/№4 Off-plan ready ALDAR — доп. сборы Aldar (сделано 08.12)

Названия в списке: «3. Off-plan ready ALDAR — cash», «4. Off-plan ready ALDAR — mortgage» (docTitle не менялся).
В PAYMENT TABLE обоих шаблонов перед ADM Valuation Fee добавлены строки
(scripts/add-aldar-fees.mjs, повтор безопасен):
- Cancellation Fee: AED {{cancellation_fee}} / to be paid by the Seller on the Transfer Date by Card — по умолчанию 959;
- ADM Registration Fee: AED {{adm_registration_fee}} / (2% of the Original Price; any valuation adjustment is payable upon
  title deed registration) to be paid by the Buyer to Aldar Development LLC – OPC on the Transfer Date by a Manager's Cheque
  — считается 2% от Original Price (до филса), в форме можно переписать;
- Title Deed Administration Fee: AED {{title_deed_admin_fee}} / … Buyer … by Card — по умолчанию 925.75.
ADM Valuation Fee — 1,043.75 (было). Флаг реестра `aldarFees`; поля формы cancellationFee, admRegistrationFee,
titleDeedAdminFee. Бэкапы до правки: №3 `1aatSHRSe3f_Ohb5KTiQhGxhhas8-yi2_PBcvvNFQks0`,
№4 `1Ga8rBrSP44pM-CZmTBCn1424W7N-Df95N_sIBxMhLPo`. Тестовые: №3 `1jMGEzqC7N55odaK_dwqMajC4aZSsRr7q2WKGRgLE7k8`,
№4 `18j6SOQAvV2kYVsYlxnA2BpgLynrlU73My6OcL2NvQHk` — ждём проверки Алины.
Потом (08.12) Алина: «в шаблонах 3 и 4 убери строчки ADM fee» — строка ADM Fee удалена (scripts/remove-aldar-adm-fee.mjs),
поле ADM Fee в форме у №3/№4 скрыто. Бэкапы до удаления: №3 `15Hr7rtHcVySR_sRXtTWPO0vvGNBMMZj8_9wGSCLKAs8`,
№4 `1wmGJkSvw5TefiMM3x8JkMOL9AMQkuhlMVqUMXuQ-cvo`. Тестовые после: №3 `15URbn1n0E1H4CDGW5VVCUFZ3n4NC2srw6cu3kxGu2to`, №4 `1mWgFMTUPakIlbUeIc3Teh6ixaVWQWDRU_adNaUSt_TY`.
