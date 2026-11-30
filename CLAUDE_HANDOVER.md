# CLAUDE_HANDOVER.md — 세션 간 인계장

이 파일은 회사 PC ↔ 개인 PC를 오가며 이 프로젝트를 개발할 때, 서로 이어지지 않는 대화 세션 사이의
유일한 연결고리다. **새 세션을 시작하면 가장 먼저 이 파일을 읽고**, 세션을 마칠 때(또는 유의미한
작업이 끝날 때) 이 파일을 최신 상태로 갱신한다 — 자세한 규칙은 `CLAUDE.md`의 "인계장 워크플로우"
섹션 참고.

---

## 🔒 Global Readability Policy (Phase 27 확정 — 앞으로 모든 UI 개발의 기본 기준)

**이 정책은 특정 Phase의 산물이 아니라 이 프로젝트의 상시 기준이다. 새 UI를 만들 때 먼저 읽는다.**

1. **Mobile First** — 375px를 최우선으로 판단한다.
2. **Dark Mode First** — 다크 모드에서 먼저 확인한다.
3. **최소 가독성 기준 = 14px.** 「절세계좌 현황」 타이틀의 실측값(`text-sm` = font-size 14px / weight 600 / line-height 20px)을 기준점으로 삼는다. 이 값은 `e2e/32-phase27-readability.spec.js`가 고정하고 있다.
4. **일반 사용자 노출 텍스트는 14px보다 작게 만들지 않는다.** `text-xs`(12px), `text-[10px]`, `text-[11px]`, `text-[9px]`, `text-[13.5px]` 등은 쓰지 않는다.
5. **설명문·보조문구도 14px를 유지한다.** "덜 중요하니까 작게"는 금지다.
6. **중요도는 크기가 아니라 색상·명도·weight로 구분한다.** 예: 핵심 숫자 `font-bold` + 브랜드/손익 색, 보조 라벨 `text-slate-400`(같은 14px, 낮은 대비).
7. **핵심 숫자는 기준보다 크게** 표시한다(`text-lg`/`text-xl` 등).
8. **공간이 부족하면 글자를 줄이지 않는다.** 대신 ① 줄바꿈 허용(`whitespace-nowrap` 제거) ② 컨테이너 폭 확대 ③ 우선순위 낮은 정보 축약/접기 순으로 해결한다. **새 카드·아코디언을 만들어 해결하지 않는다.**
9. **금액은 항상 천 단위 구분자를 쓴다.** 새로 만들지 말고 기존 유틸을 재사용한다 — `fmtKRW`(콤마+원) / `fmtNum` / `fmtSigned` / `fmtKRWShort`(억·만원 축약) / `fmtSignedShort` / 입력창은 `attachThousandsInputFormatting`. 이들은 전부 `Intl.NumberFormat('ko-KR')` 기반이다. **이미 적용된 곳에 중복 포맷을 덧씌우지 않는다.**
10. **연도·개월·iteration·퍼센트·비율·티커·날짜·ID에는 금액 포맷을 적용하지 않는다.**
11. **계산/state 값은 절대 바꾸지 않는다.** 포맷은 표시 계층에서만 한다. 입력창은 화면에 `1,000,000`을 보여주되 `num()`이 콤마를 제거해 state에는 숫자 `1000000`이 들어간다.

**정책 예외(문서화된 것만 허용)**
- 차트 내부 텍스트(Chart.js `font:{size:...}` 설정, canvas/svg 내부) — DOM 텍스트가 아니고 좁은 플롯 영역에 종속된다.
- 개발자용 `console.log` — 사용자에게 보이지 않는다.
- `truncate`가 걸린 컨테이너의 말줄임 자체는 허용하되, **구분에 필요한 단어가 잘리면 안 된다**(예: 시나리오 카드가 "목표배분..."까지만 남아 보수적/일반적/긍정적이 사라진 사례 — 줄바꿈 허용으로 해결했다).

**회귀 장치**: `e2e/32-phase27-readability.spec.js`가 6개 뷰포트(375/390/412/768/1024/1440) × Light/Dark에서 ① 14px 미만 텍스트 0건 ② 콤마 없는 4자리 이상 금액 0건 ③ 가로 overflow 0을 검사한다. 이 테스트를 약화시켜 통과시키지 않는다.

---

## 🔧 종목 마스터 Diff Gate — EXCHANGE_COUNT 「세는 대상」 교체 (A안) (2026-11-30 · **가장 최신**)

> **이 섹션이 현재 가장 최신이다.** 아래 v282 섹션에 적힌 「가장 최신」은 2026-10-08 당시의 기록이다.
> **Production 버전은 여전히 v282**다(`ef28e41` · tag `v282`). 이번 변경은 **앱 런타임 파일 0건**이라
> 버전 marker를 올리지 않았고 사용자 화면도 바뀌지 않는다.
>
> **push된 커밋 2개** (origin/main = `afe8332`, 직전 `4250566`):
> - `937f16d` `fix(ticker-master): EXCHANGE_COUNT가 Benchmark를 바꾸는 이동만 세게 한다 (A안)`
>   — `scripts/ticker-master-diff-gate.js` · `test/ticker-master-diff-gate.test.js` ·
>   `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` (3 files · +193/−9)
> - `afe8332` `test(core-stocks-live): 10분 경계 단정을 「10분 이내 정상」 검증으로 바꾼다`
>   — `test/core-stocks-live.test.js` 1개 (+7/−4) · **A안과 완전히 분리된 별도 커밋**
>
> **SoT**: `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§48-1-1 신설**(§48-1 원문 삭제 0줄 · 완전 보존).

### 왜 고쳤는가 — 종목 마스터 자동 갱신이 2026-11-01부터 멈춰 있었다

`update-ticker-master.yml`(cron `0 0 1 * *`)이 두 번 연속 Diff Gate STOP으로 끝났고,
`data/ticker-master.json`은 `112911d`(2026-10-01 · 16,724건)에 고정돼 있었다.

| 실행 | auditId | 거래소 변경 | 국내 이동 | 펀드형 판정 | 핵심 종목 | 결과 |
|---|---|---|---|---|---|---|
| 2026-11-01 정기 | (감사 기록 참조) | 13 | 0 | 0 | 0 | STOP (EXCHANGE_COUNT) |
| 2026-11-30 재실행 | `TMG-20261130T120008Z-008f33` | 17 | 0 | 0 | 0 | STOP (EXCHANGE_COUNT) |

두 번 다 **전부 미국 종목의 거래소 간 이동**이었다(2026-11-30 17건: CECO/IBOC/TCBI NASDAQ→AMEX ·
CFR, CFR/B, DDS, DDT, ET, ET/I, OBK, SUN, SUNC, USAC NYSE→AMEX · GM, HLT, LUMN, NXDR NYSE→NASDAQ).

**핵심 사실**: `js/09`의 `RISK_BENCHMARK_BY_LISTING_EXCHANGE`는 `KOSPI` · `KOSDAQ` **두 키뿐**이라
미국 ↔ 미국 이동은 Benchmark가 `null → null`이다. `RISK_US_EXPOSURE_MARKET_INDEX = SP500`은
상장 거래소와 무관하게 적용된다. 즉 **Risk 계산에 영향이 0**인 변경만으로 STOP이 났다.
`scripts/ticker-master-diff-gate.js`의 `DOMESTIC_EXCHANGES` 선언부 주석도 이미 "미국 거래소 간
이동은 어차피 UNRESOLVED라 계산에 영향이 없다 - 세어서 기록만 한다"고 적어 두었는데, 임계값만
전체 건수(`exchangeChangedCount`)를 보고 있어 그 설명과 어긋나 있었다.

**자기고착(중요)**: Gate의 비교 기준은 **저장소에 커밋된 마스터 파일**이다. STOP이면 파일이
교체되지 않으므로 다음 실행의 누적 diff는 더 커진다(13 → 17). 사람이 수동 커밋하지 않는 한
**영구히 멈춘다**. 이것이 2026-11-01 이후 갱신 중단의 원인이다.

### A안 (PM 결정 2026-11-30) — 확정 정책

`EXCHANGE_COUNT` 임계값(10건)은 **Risk Benchmark 키가 실제로 바뀌는 거래소 이동만** 센다.
**임계값 숫자는 바꾸지 않았다 — 세는 대상만 좁혔다.**

| 이동 유형 | Benchmark 키 변화 | EXCHANGE_COUNT 집계 | 전체 건수 기록 |
|---|---|---|---|
| KOSPI ↔ KOSDAQ | KOSPI ↔ KOSDAQ | **센다** | 센다 |
| 국내 → 해외 (KOSPI → NASDAQ) | KOSPI → UNRESOLVED | **센다** | 센다 |
| 해외 → 국내 (NASDAQ → KOSDAQ) | UNRESOLVED → KOSDAQ | **센다** | 센다 |
| 미국 거래소 간 (NASDAQ ↔ NYSE ↔ AMEX) | UNRESOLVED → UNRESOLVED | 세지 않는다 | 센다 |

### 구현 (`scripts/ticker-master-diff-gate.js`)

- `computeDiff`: `benchmarkAffectingExchangeMoves` 배열 신설 — `before !== after`일 때만 수집한다.
  `domesticExchangeMoves`는 그 안에서 국내가 한쪽에 있는 건만 담는 **부분집합**이 됐다.
- 반환값에 `benchmarkAffectingExchangeMoveCount` 추가. **`exchangeChangedCount`(전체)는 그대로 둔다.**
- `samples`에 `benchmarkAffectingExchangeMoves` 추가 — 전체 `exchangeChanged`와 **둘 다** 남긴다.
- `evaluateThresholds`의 `EXCHANGE_COUNT`가 그 수치를 본다. `detail` 문구에 전체 건수를 병기한다:
  `Benchmark가 바뀌는 거래소 변경 N >= 10 (전체 거래소 변경 M건)`.
- 감사 기록 `diff`에 `benchmarkAffectingExchangeMoves` 추가 · 콘솔 요약 2행에 두 수치 병기.
- **`THRESHOLDS` 6개 숫자 불변**(신규 1000 · 삭제 500 · 거래소 10 · 이름 1000 · 신규/삭제 5% · 이름 10%).
  **무조건 STOP 3종 불변**(국내 KOSPI↔KOSDAQ 이동 · 핵심 종목 영향 · 펀드형 판정 뒤집힘).
- **강제 통과 플래그는 만들지 않았다**(§48-1 유지). 재실행은 `workflow_dispatch`뿐이다.

### ⚠️ EXCHANGE_COUNT는 오늘 기준 DOMESTIC_EXCHANGE_MOVE의 부분집합이다 — 독립 STOP 사유 불가

**반드시 알고 있어야 하는 결과다.** Benchmark 매핑에 `KOSPI` · `KOSDAQ` 두 키만 있으므로
「Benchmark 키가 바뀌는 이동」 집합은 「국내 시장이 한쪽에 있는 이동」 집합과 **동일**하다.
`DOMESTIC_EXCHANGE_MOVE`는 1건이라도 STOP이므로 `EXCHANGE_COUNT`(10건)가 먼저 걸리는 일은
발생하지 않는다 — **오늘 기준으로는 중복 조건이며 독립적인 STOP 사유가 될 수 없다.**

조건을 제거하지 않고 남긴 이유: `RISK_BENCHMARK_BY_LISTING_EXCHANGE`에 키가 추가되면
(예: 해외 거래소별 지수 매핑 도입) 다시 독립적으로 동작한다. 테스트
「A안. 기록 - EXCHANGE_COUNT는 오늘 기준 DOMESTIC_EXCHANGE_MOVE의 부분집합이다(독립 STOP 사유 불가)」가
이 사실을 고정하므로, 매핑에 키가 추가되면 **그 테스트가 깨지면서** 조건이 다시 독립 동작하게
됐음을 알려 준다. SoT §48-1-1에도 같은 내용이 적혀 있다.

### 조기 경보 — NO-ACTION (PM 결정 2026-11-30)

A안으로 「전체 거래소 변경 건수가 급증하면 공급자 데이터 이상을 의심한다」는 조기 경보 역할이
임계값에서 빠지고 **기록으로만** 남는다. 이에 대해 PM은 **별도 조기 경보 임계값을 추가하지 않는다**고
결정했다(**NO-ACTION**). `exchangeChangedCount`(전체 건수)는 감사 기록 · `samples` ·
`EXCHANGE_COUNT` detail 문구 · 콘솔 요약에 그대로 유지한다. 나중에 경보를 넣고 싶다면
**새 정책**이므로 PM 결정을 다시 받아야 한다.

### 테스트 (`test/ticker-master-diff-gate.test.js` · 11건 → 15건)

신규 4건:
1. `A안. 미국 거래소 간 이동은 몇 건이든 EXCHANGE_COUNT에 걸리지 않는다(실측 17건 재현)`
   — 2026-11-30 실측과 같은 3유형 17건 → `exchangeChangedCount=17` ·
   `benchmarkAffectingExchangeMoveCount=0` · `decision=APPLY`.
2. `A안. 국내 시장이 한쪽에 있는 이동은 그대로 센다` — KOSPI→KOSDAQ · KOSPI→NASDAQ · NASDAQ→KOSDAQ 3유형.
3. `A안. 전체 건수와 임계값 대상 건수를 둘 다 기록한다(사람이 대조할 수 있게)` — samples 양쪽 · detail 문구.
4. `A안. 기록 - EXCHANGE_COUNT는 오늘 기준 DOMESTIC_EXCHANGE_MOVE의 부분집합이다(독립 STOP 사유 불가)`
   — 매핑 키 2개 고정 · 둘이 항상 함께 걸림 · 집합 동일성.

기존 1건 기대값 교체 — `절대 건수 임계값 - 신규 1000 · 삭제 500 · 거래소 10 · 이름 1000`:
미국 간 이동 10건 → STOP / 9건 → APPLY 라는 전제가 A안으로 무효가 됐다. **PM 후속 지시**에 따라
전체 `decision`이 아니라 **`EXCHANGE_COUNT` 개별 `check`의 `hit` 값**을 9건 · 10건 각각 직접
단정하도록 바꿨다(`exCheck` 헬퍼 · `deepStrictEqual({hit, counted, total})`).
`decision`으로 검증하면 `DOMESTIC_EXCHANGE_MOVE`가 함께 걸려 **9건에서도 STOP**이므로
이 임계값의 경계를 검증할 수 없다 — 이 점이 PM 지시의 핵심이었다.
assertion 삭제 · 조건 완화 · skip · timeout 확대는 없다.

### 검증 결과 (A안 커밋 시점)

- `node --test test/ticker-master-diff-gate.test.js` → **15/15 PASS**
- `npm test` → **1131/1131 PASS** (v282 1127 → A안 4건 추가)
- `npx eslint .` → exit 0 · 0 problems
- `npm run data-guard` → PASS (stage 3개 · 추적 347개 · 사용자 데이터 0)
- `npm run release-guard` → PASS · 「v282 이후 바뀐 APP_SHELL 파일 없음」 = **앱 런타임 파일 변경 0**
- `node scripts/closeout/regression-harness.js run` → **기준선 완전 동일**
  `Risk score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192 MDD=-2.662509179`
  `corr=0.9022471287 beta=0.931428547` · `MC errors=[]` ·
  `Master EM=58 Index=11 resolution=58 tickerMaster=16724`
- `node scripts/closeout/ledger.js` → PASS · OPEN 0 · PM 결정 필요 0
- `git diff --check` → 공백 오류 0 · 줄바꿈 CRLF 유지(scripts 300/0 · test 250/0 · SoT 6734/0)
- **전체 E2E 미실행** — 변경 3개 모두 앱 런타임 파일이 아니다(워크플로 스크립트 · 그 전용 테스트 ·
  문서). Release Guard가 APP_SHELL 무변경을 확인했고 version marker도 바꾸지 않았다.

### 별도 커밋 — v282 flaky 테스트 수정 (`afe8332`)

**A안과 무관한 v282 기존 결함이며, PM 지시에 따라 반드시 분리된 커밋으로 처리했다.**

- 대상: `test/core-stocks-live.test.js:161` 「stale CASE 3」
- 원인: `setRefreshedAgo(10 * MIN)`이 `lastRefreshAt = Date.now() - 600000`을 쓰고
  `js/02 isCoreQuoteStale`이 `(Date.now() - fetchedAtMs) > 600000`으로 `Date.now()`를 다시 읽는다.
  두 호출 사이에 1ms만 흘러도 `600001 > 600000` → stale(`null`). **「정확히 10분」은 실제 시계로
  만들 수 없는 단정이었다.**
- 실측 재현율(수정 전): 단독 20회 중 1회 FAIL · 전체 Unit 7회 중 2회 FAIL(약 29%)
- 수정: `setRefreshedAgo(10 * MIN)` → `setRefreshedAgo(10 * MIN - 2000)` ·
  테스트명에 「(10분 이내는 정상)」 추가 · 주석을 실제 검증 의미로 교체.
  **`js/02` 런타임 코드는 수정하지 않았다** — 정책(`>` 비교로 10분 초과만 stale)은 그대로다.
  「10분 초과 = stale」 단정 2건(보유 종목 · 지수)은 유지.
- 검증(수정 후): 단독 **30회 전부 PASS** · 전체 Unit **5회 연속 1131/1131 PASS** ·
  ESLint 0 · Data Guard PASS · 다른 간헐 실패 추가 발견 0

### 다음 세션이 알아야 할 것 — 순서가 중요하다

1. **Diff Gate는 저장소의 `scripts/`를 체크아웃해 돌기 때문에, A안을 push하기 전에
   `workflow_dispatch`를 돌리면 예전 로직이 그대로 돌아 다시 STOP한다.**
   반드시 **push → 재실행** 순서다. (이번 세션은 push 완료 → 재실행으로 진행했다.)
2. 재실행 결과가 `APPLY`면 `data/ticker-master.json`이 교체되고 bot 커밋이 origin/main에 생긴다.
   그 뒤 로컬에서 작업할 때는 `git pull --ff-only`가 먼저다. 건수는 약 16,823으로 **예상**되지만
   **목표값이 아니다** — 실제 값을 그대로 받는다.
3. 재실행이 또 STOP이면 **강제 통과 · 수동 데이터 수정 · 임계값 조정 금지**다.
   감사 기록(`docs/closeout/ticker-master-audit.json`)의 `triggered`를 그대로 PM에게 보고한다.
4. 사용자에게 종목 마스터가 닿는 경로: jsDelivr `@main` + `LS_TICKER_MASTER_CACHE` ·
   `TICKER_MASTER_REFRESH_DAYS = 20`. 즉 교체 후에도 클라이언트 반영은 최대 20일 걸린다
   (§48-1 Rollback 항목에 적힌 기존 제약 그대로 · 캐시 강제 무효화 기능은 만들지 않기로 확정됨).

### 같이 확인한 다른 자동 갱신 (2026-11-30 · READ-ONLY)

- **H.10 환율** (`update-fx-h10.yml` · cron `0 0 * * 2`) — **정상**. 주간 실행되고 있다.
- **CMA** (`cma-update-check.yml` · cron `0 1 3 * *`) — **정상 동작**이나 결과는 검토 대기 상태다
  (auto-ACTIVE 금지 정책 그대로 · 2026Q3 활성화 여부는 여전히 미결).
- **종목 마스터** — 위에서 다룬 중단 건.

---
## 🏁 v282 FINAL RELEASE — 핵심종목 실시간 정확성 4건 (2026-10-08 · **가장 최신** · **출시 완료**)

> **Production: v282** · **상태: RELEASED** — Production 배포 · smoke 검증까지 완료했다.
> **버전 변경**: v281 → **v282**
> **base commit**: `935b58e4dbb280799f9adc36420c23a2c254dd37` (v281 인계장 커밋)
> **release commit**: `ef28e41e9db3bca224e46bbc606c242dd2b2d3f2` · **tag** `v282` → `ef28e41`
> **merge commit**: `d575e6553f3d338815db94b041ea959ec9b2f543` — parents `ef28e41` + `e8a553e`
> **FX 자동 갱신**: `e8a553e81b5713cbd94cd3190f1eb254b8d6a010` (github-actions[bot] · 2026-10-06 ·
>   `chore: update USD/KRW H.10 data (2026-10-06)` · `data/fx/usdkrw-h10.json` 1개 ·
>   endDate 2026-09-25 → 2026-10-02 · validCount 6,703 → 6,708)
> **origin/main** = `d575e65` · **v281 tag** = `8c92f685…` 불변
> **Production**: https://key4125-netizen.github.io/jasan/ (GitHub Pages · source `main/` · build type `legacy`)
> **SoT 변경 없음** — 기존 기능의 정확성 보완으로 처리했다(PM 결정: 새 정책 등재 불필요).
> **계산 로직 · provider · quote parsing · ticker master · 5분 자동 갱신 · 디자인 무변경.**

### 왜 고쳤는가 — READ-ONLY 감사에서 나온 4건

「핵심종목 실시간」 버튼 팝업을 전수 감사해(코드 수정 0건) 다음을 확인했다.

- **F-1 「상위 5개」의 뜻이 화면에 없었다.** 코드는 처음부터 "보유 자산 중 평가금액 상위 5개"를
  골랐는데(universe = `state.assets`), 제목은 "국내 핵심 종목 실시간 시세"뿐이라 시장 전체 상위로
  읽힐 수 있었다. 거래대금 · 상승률 · 시가총액 기준이 아니다.
- **F-2 후보군을 통화로 갈랐다.** 예전 `getCoreStockCandidates`는 ⓐ `isDomestic=='해외' && currency=='USD'`를
  먼저 채우고 5개가 안 되면 ⓑ 원화 표시 해외 ETF로 보충했다. 그래서 ① 국내 거래소에 상장된 해외 ETF가
  **해외** 후보군에 들어갔고 ② ⓐ→ⓑ 순서 때문에 **평가금액이 큰 종목이 더 아래**에 왔다
  (실측: 사용자 데이터에서 USD 후보가 4종목뿐이라 ⓑ가 1칸 보충 → TIGER 미국S&P500 4,006만원이
  알파벳A 998만원보다 5위).
- **F-3 지수 타일에 장 상태가 없었다.** `coreIndexCardHtml`은 `session`을 한 번도 참조하지 않았다
  (종목 행 `coreStockRowHtml`은 5번 참조). 그래서 장이 닫힌 시간(국내 07~09시 · 15:30~20시 · 주말 ·
  공휴일)에 전일 종가가 아무 표시 없이 "실시간 시세" 제목 아래 보였다
  (실측 2026-10-08 07:26 KST: 코스피 타일 "6,803.9 −1.98%" · session=`closed`).
- **F-4 stale 상한이 없었다.** `getCoreStockInfoFromState` · `getMarketIndexInfoFromState`가
  `fetchedAt`을 전혀 보지 않고 가격 유효성만 검사했다. 캐시는 `fetchedAt`을 **저장하고 있었고**,
  매크로 브리핑 팝업은 이미 "마지막 정상 조회 HH:MM"을 쓴다(js/10) — 이 팝업만 그 패턴을 안 썼다.
  js/11은 조회 실패 시 이전 지수 값을 그대로 남기므로, 실패가 누적되면 임의로 오래된 값이
  "실시간"으로 남을 수 있었다.

> 감사에서 **정상**으로 확인된 것: ticker 매칭(`sanitizeTicker` · .KS/.KQ 동시 조회 + 오매칭 검증) ·
> 부분 응답 시 실패 항목만 "조회 실패" 표시하고 **순위가 당겨지지 않음** · 늦은 응답 폐기(토큰) ·
> 티커별 중복 제거 · 세션 배지 자체의 DST · 휴장일 정확성(Yahoo `currentTradingPeriod` epoch 비교).

### 바뀐 파일 (release commit `ef28e41` · 5개 · +472 / −22)

| 파일 | 내용 |
| --- | --- |
| `js/02-dashboard-kpi.js` | **+102 / −15.** ① `getCoreStockCandidates`를 **상장시장 1단계**로 교체 — 기존 공용 `getMarketKeyForTicker(a.ticker)`(`.KS/.KQ`→`KR`, 그 밖 `US`)만 쓴다. 통화 2단계 폐지 · 종목명 문자열 추정 0. ② `CORE_QUOTE_STALE_MS = 10 * 60 * 1000` · `isCoreQuoteStale()` 신설, 두 캐시 리더에 적용. ③ `coreIndexSessionHtml()` 신설 + `coreIndexCardHtml`에 한 줄 — 종목 행과 **같은** `SESSION_BADGE_META`(js/07) · **같은** session 값(js/09)을 쓴다. ④ 제목 · 빈 안내 문구. ⑤ `maybeAutoShowCoreStocksModal()` + 1회 플래그(연결은 보류). ⑥ 낡은 주석 2건 정정 |
| `js/14-settings-boot.js` | **+20 / −3.** 자동 표시 호출을 넣고 **주석 처리**했다(아래 「자동 팝업」) |
| `index.html` | **+5 / −3.** 팝업 설명 주석(선정 기준 = 상장시장) + `appVersionLabel` v281 → **v282** |
| `sw.js` | **+1 / −1.** `CACHE_NAME` → **smart-asset-manager-v282** (릴리스 노트 주석 · APP_SHELL 무변경) |
| `test/core-stocks-live.test.js` | **신규 344줄 · 20건.** 상장시장 분리 CASE 1~5 · stale CASE 1~6 · 지수 session 4상태 + 14px/컴포넌트 금지 · 지역 전환 경계 · 미국 DST 두 국면 + 전환일 전후 · 국내 장마감/주말/휴장 · 자동 표시 1회성 |

> `.claude/launch.json`은 **열지 않았고 수정 · stage · commit 하지 않았다**(로컬 변경 그대로 보존).

### 확정된 정책 (PM 결정 2026-10-08)

| | 결정 |
| --- | --- |
| **F-1** | 제목 `${국내\|해외} 보유자산 상위 5개 실시간 시세 (창)` · 빈 안내 `${국내\|해외} 시장에 상장된 보유 주식/ETF가 없습니다.` 문구만 바꾸고 선정 로직 · 레이아웃 · 새 안내문 0 |
| **F-2** | **국내 = 국내 거래소 상장**(`.KS/.KQ`) — 국내 상장 해외 ETF(TIGER 미국S&P500 등) **포함**.<br>**해외 = 해외 거래소 상장** — 국내 상장 해외 ETF **제외**. 판정은 기존 공용 `getMarketKeyForTicker()` |
| **F-3** | 지수 타일도 기존 공용 `SESSION_BADGE_META` · 기존 session 값 사용. 새 시장시간 판정 함수 0 |
| **F-4** | 취득 후 **10분** 초과는 실시간으로 취급하지 않는다. 캐시 미사용 → **기존** 개별 보충 조회 → 실패 시 **기존** "조회 실패" 표시. 새 UI 0 |
| **순위** | 기존 평가금액(`calcRow().curAmount`) 내림차순 유지. 거래량 · 거래대금 · 상승률 · 시가총액으로 바꾸지 않는다 |
| **자동 팝업** | 이번 릴리스 **제외** |

### stale 10분 — 취득시각의 출처가 둘이다 (중요)

- **지수**: `state.marketIndexCache[t].fetchedAt` — 그 조회에 성공한 **실제 시각**이다(js/11).
- **보유 종목**: 자산별 quote 타임스탬프가 **없다**. `refreshPricesAndRates()`가 한 사이클을 끝낸
  시각 `lastRefreshAt`(js/11:197)이 `asset.currentPrice` · `dayChangeMap` · `prevCloseMap` ·
  `sessionMap`이 함께 채워진 시점이라 그것을 취득시각으로 쓴다 — **per-quote가 아니라 사이클
  완료 시각**이라는 점을 js/02 주석에 명시했다. 갱신이 끝나기 전이면 0이라 stale로 떨어지고,
  그때도 개별 보충 조회가 받아온다. `lastRefreshAt`은 js/11 선언이므로 js/11을 싣지 않는 환경
  (테스트 vm 등)에서 던지지 않도록 `typeof`로 받는다.

### 자동 팝업 — 구현 완료 · 부팅 연결 보류 (PM 결정)

PM이 "접속 시 기존 팝업을 1회 자동 표시"를 지시해 구현했고(`maybeAutoShowCoreStocksModal` ·
버튼과 **같은** `openCoreStocksModal()` 하나만 호출 · 1회 플래그 · 단위 테스트 2건), 그 뒤
**이번 릴리스에서는 제외**하기로 결정했다. 연결 지점은 js/14의 한 줄뿐이고 주석 상태다.

```
js/14-settings-boot.js  refreshPricesAndRates().finally() 안
  // try { maybeAutoShowCoreStocksModal(); } catch (e) { ... }   ← 주석 유지
```

**왜 보류했는가 (실측)** — 부팅 후 모달이 떠서 `coreStocksModal`이 pointer event를 가로채고,
기존 E2E의 전제(부팅 뒤 열린 모달 없음)가 깨진다.

| spec | 자동 표시 ON | OFF |
| --- | --- | --- |
| `e2e/32-phase27-readability` | **16 failed** | 16 passed |
| `e2e/99-ui-cleanup-v253` | **11 failed** (22초 → 5.7분) | 12 passed |
| `e2e/smoke` | **1 failed** | 5 passed |

전체 스위트를 ON으로 돌리면 30초 타임아웃이 누적돼 16분이 아니라 수 시간이 된다(e2e/99가 15배).
테스트를 고쳐 통과시키는 것은 금지라 연결만 멈췄다. **켜려면 그 한 줄의 주석만 풀면 된다**
(js/02의 함수와 테스트는 그대로 있다 — 의도된 보류이므로 dead code로 보고 지우지 않는다).
남은 선택지: ⓐ 포기 ⓑ 채택 + E2E 공통 부팅 절차 조정(별도 승인 필요) ⓒ 모달이 아닌 방식(새 UI).

### 기각된 설계 후보 (F-2를 다시 만지기 전에 읽을 것)

- **통화 기준 유지(ⓐUSD → ⓑ원화 보충)**: 국내 상장 해외 ETF가 해외로 가고 순위가 역전된다 — 원인 자체.
- **종목명으로 시장 추정**("미국" · "S&P500" 등): 금지. `TIGER 미국S&P500`은 KRX 상장이다.
- **지수 타일에 배지 모양(`px-1.5 py-0.5`) 사용**: 375px에서 타일 폭이 약 59px뿐이라 넘친다 —
  한 줄 텍스트로 넣고 `break-keep`을 쓰지 않아 "애프터마켓"이 2줄로 줄바꿈되게 했다(잘림 0 · 실측).

### Release Gate 실측 (merge 후 최종 트리 = `d575e65`)

| Gate | 결과 |
| --- | --- |
| ESLint | **PASS** — exit 0 · error 0 · warning 0 |
| Full Unit | **PASS** — tests **1127** · pass 1127 · fail 0 · skipped 0 · todo 0 (v281 1107 → +20) |
| Full E2E | **PASS** — **1320 / 1320** · failed 0 · flaky 0 · retry 0 · skipped 0 · exit 0 · 15.8m · 단독 |
| Regression | **PASS** — Risk 45 · vol 14.83527456 · VaR −1.075213608 · CVaR −1.211565192 · MDD −2.662509179 · corr 0.9022471287 · beta 0.931428547 — **FX 5영업일 추가 후에도 v281과 전건 동일**(변화량 0) · 개별 Beta 7종 `/OK` · Benchmark `RESOLVED` · SAME_DATE 6 + ASYNC_DIMSON 1 |
| Master | **PASS** — EM 58 · Index 11 · resolution 58 · tickerMaster **16724** (v281과 동일) |
| MC | **PASS** — `errors=[]` · 4680 bytes · `measuredAt` 외 **IDENTICAL**(제외 sha256 v281 `c7c6243177450f6b` = v282 동일) |
| Release Guard | **PASS** — CACHE_NAME · appVersionLabel 모두 v282 · APP_SHELL 32개 · v282 이후 변경된 APP_SHELL 파일 없음 |
| Data Guard | **PASS** — stage 0 · 추적 346개 사용자 데이터 없음 |
| git diff --check | **PASS** — exit 0 |

> Full E2E는 **marker 상향 전 1회 · 상향 후 1회 · FX merge 후 1회** 돌렸고 모두 1320/1320이다.
> 그 전 1회 실행에서 `e2e/78-p1-1-sync-direction.spec.js:275 T-09`가 1건 실패한 적이 있는데
> (`#syncSettingsModal` toBeHidden 5초 타임아웃), 단독 3/3 + 전체 2/2로 **재현되지 않았다**.
> e2e/78 · js/12 · js/25는 이번에 0줄 변경이다. 원인은 확정하지 못했고 "무관하므로 PASS"로
> 간주하지 않았다 — 타이밍성 실패로 기록해 둔다.

### Production smoke (2026-10-08 · 배포 후 실측)

- 배포본 sha256이 release tree(`d575e65`)와 전부 IDENTICAL —
  `js/02` · `js/14` · `index.html` · `sw.js` · `data/fx/usdkrw-h10.json`
- `index.html` 200 · `sw.js` 200 · `manifest.json` 200
- `appVersionLabel` = **v282** · `CACHE_NAME` = **smart-asset-manager-v282**
- Service Worker **activated** · waiting false · controller yes ·
  Cache Storage = `["smart-asset-manager-v282"]` — **v281 cache 제거 확인**
- runtime **pageErrors 0** · `undefined` · `NaN` · `[object Object]` **0건**(1440px · 375px)
- `#coreStocksLiveBtn` **실제 클릭** → 팝업 열림 · 제목 "국내 보유자산 상위 5개 실시간 시세 (07:00~20:00)"
- 분류 실측: 국내 `SK하이닉스(000660.KS) 542,850,500 [KR]`(소유자 2건 합산 1줄) ·
  해외 `QQQM 46,807,174 [US]` → `알파벳A 9,840,400 [US]` → `마이크로소프트 5,663,194 [US]`
  (내림차순 · 겹침 0건)
- 지수 session 실측(KST 11:4x 장중): `코스피 6,758 −0.68% 정규장` · `코스닥 895.2 −0.36% 정규장` ·
  `S&P 500 7,801.8 −0.22% 애프터마켓` · `나스닥 27,538.7 −0.22% 애프터마켓`
  (공용 session 값 `^KS11/^KQ11=regular` · `^GSPC/^IXIC=post`와 일치)
- stale 실측: `CORE_QUOTE_STALE_MS=600000` · 4분 정상 · 9분 정상 · 11분 stale · 취득시각 없음 stale
- **자동 팝업 미노출 확인** — 부팅 직후 `coreStocksModal` 자동 표시 0건(1440px · 375px 둘 다)
- 레이아웃: 1440px page overflow 0 · 375px page 0 · grid 0 · 타일 4개 각 0 · 모달 우측 359 < 375 ·
  최소 글자 14px · 지수 session 문구 **잘림 0**("애프터마켓"은 2줄 줄바꿈)

> smoke는 격리된 테스트 브라우저에서 앱 기본 샘플 데이터로만 했다 — 사용자 실제 데이터 적재 ·
> screenshot · export · localStorage dump 0건. **외부 provider의 실제 quote 숫자 대조는 하지 않았다.**

### 기록해 둘 관찰 — Service Worker 갱신 타이밍 (결함 아님)

기존 v281 SW가 떠 있던 탭에서는 새 SW가 잠시 `waiting`으로 남아 v281 화면이 그대로 보였다.
그 상태에서 SW 등록만 해제(= 첫 방문과 동일)하니 **즉시 v282로 활성화되고 v281 캐시가 삭제**됐다.
`sw.js`의 install/activate 핸들러(`skipWaiting()` · `clients.claim()` · 구 캐시 삭제)는
**v281과 바이트 동일**하므로 v282가 바꾼 동작이 아니다 — 이 앱의 기존 업데이트 방식이다.
서버는 처음부터 v282를 주고 있었다(curl · 해시 대조 확인).

### 현재 작업트리 상태

```
branch       main
HEAD         d575e65  merge: origin/main (FX H.10 자동 갱신 e8a553e) into v282 release
origin/main  d575e65  (동일 · ahead/behind 0/0)
v282 tag     ef28e41  (release commit · merge commit으로 이동시키지 않았다)
v281 tag     8c92f68  (불변)
미커밋        M .claude/launch.json   ← 사용자 로컬 변경 · 절대 손대지 않는다
```

### 잔여 참고사항 · 미결

1. **자동 팝업 연결 — PM 결정 대기.** 위 「자동 팝업」 절 참고. js/14 한 줄 주석만 풀면 켜진다.
   단 켜면 기존 E2E가 대량 실패하므로 E2E 공통 부팅 절차 조정이 선행되어야 한다.
2. **지역 전환 창의 구조적 특성(바꾸지 않음).** `getCoreStocksRegion()`은 KST 07:00~20:00을
   국내로 보는 **고정 시각 규칙**이고 요일 · 공휴일 · 실제 개장 여부를 보지 않는다. 미국 정규장은
   DST 두 국면 모두 해외 창 안에 들어가지만(여름 KST 22:30~05:00 · 겨울 23:30~06:00),
   **애프터마켓 후반은 해외 창을 벗어나 국내 목록이 보인다**(여름 ET 18:00 = KST 07:00).
   판정식은 `test/core-stocks-live.test.js`가 고정해 두었다. 장 상태 자체는 session 배지가 말한다.
3. **KRW 현금 거래 단가 ≠ 1 잠재 결함 — 미해결 · 별건(v281에서 넘어옴).**
   `ledgerKrwCash`는 DV에서 단가를 1로 하드코딩하는데, 원화 현금 거래의 단가를 1로 강제하는 코드가
   없다(`isUsdCashTxForm()`이 `currency==='USD'`를 요구해 UI 잠금 · 저장 강제 · 엑셀 업로드가
   달러에만 걸린다). 현재 사용자 데이터에는 원화 현금 거래가 0건이라 발현하지 않는다.
   설계 조사 결론: 후보 G(거래 단위 "모든 단가 = 1" 전제 검사 → 아니면 maintained 복귀) + 후보 A
   (입력 차단)가 최소 수정. **PM 결정 대기.**
4. **`-0원` 표시 — 미해결 · 별건(v281에서 넘어옴).** `unitCur/rate × rate`의 이진 반올림으로
   1e-8원 수준 음수 잔차가 남으면 `fmtKRW(-1.86e-9)`가 `"-0원"`을 쓴다. 계산 오류가 아니라 부호
   표시이며 금액은 0.000000002원 미만이다.
5. **e2e/103과 같은 `boot()` 패턴을 쓰는 11개 spec의 잠재 경쟁 상태(v280에서 넘어옴)** —
   40 · 72 · 97 · 98 · 99 · 102 · 105 · 107 · 111 · 113 · 114. 그대로 남아 있다.
6. **`sw.js`의 릴리스 노트 주석은 아직 v275 기준**이다. 기능 무관이라 손대지 않았다.
7. `.claude/launch.json`은 계속 미커밋 로컬 변경으로 남아 있다. **열지 않는다 · 되돌리지 않는다.**
---

## 🏁 v281 FINAL RELEASE — 최초 등록일 Daily P/L 0 처리 (2026-10-01 · **직전 릴리스** · **출시 완료**)

> **Production: v281** · **상태: RELEASED** — Production 배포 · smoke 검증까지 완료했다.
> **버전 변경**: v280 → **v281**
> **base commit**: `203a266f3b8eb417872406a7d7ae1fcc7680d297` (v280 인계장 커밋)
> **release commit**: `8c92f6854b9ee722c6ed21f95b50f45fc0ed9c37` · **branch** `main` · **tag** `v281`
> **origin/main** = `8c92f68` · **origin/v281** = tag object `f2cab7b57326e4c8b8e057ef98bb848c153f107f` → `8c92f68`
> **v280 tag 불변** = `a6abc04d148f0b3207ecc4532c478d80fca8871a`
> **Production**: https://key4125-netizen.github.io/jasan/ (GitHub Pages · source `main/` · build type `legacy`)
> **SoT**: §29 **REQ-2-1 보완**(숨은 전제 명시) · **REQ-2-2 신설**(P-1~P-6) — 기존 원문 삭제 0건
> **새 정책이 아니다** — 기존 REQ-2-1을 코드가 준수하게 한 변경이다.

### 왜 고쳤는가 — 2026-08-09 약 +5.46억원 가짜 일별 손익

사용자가 일별 손익 추이에서 3개월을 선택했을 때 **2026-08-09 하루에 약 +4억원** 막대가 보였다.
READ-ONLY 조사로 원인을 확정했다(v280 회귀 아님 · 사용자 입력 오류 아님).

- `origin='initial'`('최초') 거래는 **거래가 아니라 기존 보유분을 원장에 올리는 등록**이다.
  **앱이 스스로 만든다** — `downloadHoldingsAsTxTemplate`(js/06:612~620)가
  `구분='최초' · 일자=yesterdayDateStr() · 매매단가=a.buyPrice(과거 평균 취득단가)`로 양식을 내려주고,
  `migrateUsdCashAssetsToTransactions`(js/01:2146~)가 달러 현금에 같은 모양을 만든다.
- 그런데 **DV(js/23 · js/24)는 `origin`을 한 번도 읽지 않았다**. 그래서 등록 거래를 실제 매수로 보아
  `qty × (등록일 종가 − 과거 평균 취득단가)` = **그 종목이 지금까지 쌓은 평가차익 전체**를
  등록일 하루의 손익으로 표시했다.
- 실측(사용자 데이터 · 읽기 전용): 2026-08-09 '최초' 25건 합계 **+545,774,933원**,
  단일 최대 **와이프 SK하이닉스 +436,618,182원** (= 273 × 종가 − 273 × 228,666).
  2026-08-18 달러 현금 '최초'는 **−535,475원**(적용환율 1,420 vs 평가환율 차이).
- **KRW 현금 거래는 0건**이었다 — 앞서 의심했던 "KRW cash price ≠ 1" 가설은 **REJECTED**이며
  이번 건과 무관한 **별건 잠재 결함**으로 남아 있다(아래 「잔여 참고사항 ①」).
- 3개월 버튼은 **v278에도 있었다** — 이 막대는 v278 · v279 · v280 모두 같았다(회귀 아님).

### 기존 정책이 이미 약속한 것이었다

REQ-2-1 원문: 「일별 손익은 기존 U1=C 산식만으로 이미 0이라 코드 변경이 없다 —
**최초 등록 자산 합계가 손익으로 잡히지 않는다**(qty_D × P_D − 0 − 당일 매수대금 = 0)」

이 괄호 산식이 0이 되는 조건은 **당일 매수단가 = 그날 평가가격(P_D)** 이다. 실제 체결 거래는
만족하지만 '최초' 등록은 과거 평균 취득단가라 만족하지 않는다 — **정책 문구에 숨은 전제가 있었고,
테스트도 같은 전제를 안고 있었다**(`test/daily-pnl-valuation.test.js:113`의 assertion 메시지가
스스로 "매수일(체결가 = 종가) 손익"이라고 밝힌다). 그래서 Unit 1094 · E2E 1320이 전부 통과하면서도
이 결함이 남아 있었다. v281은 **그 조건을 등록 거래에만 실제로 맞춰 준 것**이다.

### 바뀐 파일 (release commit `8c92f68` · 5개 · +228 / −4)

| 파일 | 내용 |
| --- | --- |
| `js/23-daily-valuation.js` | **+19 / −1.** `dvBuildDailyPnlRows`가 산식에 넘기는 거래의 기준가 **1곳**만 바꿨다 — `price: (t.origin === 'initial' && unitCur !== null) ? unitCur / dvTradeRate(t, defaultTradeRate) : t.price`. 같은 `rate`로 나누고 다시 곱하므로 `flow = quantity × unitCur`가 되어 `endValue − startValue + flow = 0`이다(**환율과 무관하게 정확히 0** · USD 주식 · USD 현금 동일). 근거 주석 13줄 포함 |
| `test/daily-pnl-valuation.test.js` | **+205 / −0.** TEST-01~13 추가. 기존 12건 삭제 · 완화 · skip · 기대값 변경 **0건** |
| `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` | **+2 / −1.** REQ-2-1에 숨은 전제 보완(원문 삭제 0) · **REQ-2-2 신설**(PM 결정 P-1~P-6 등재) |
| `index.html` | `appVersionLabel` v280 → **v281** (1줄 · 바이트 수 변화 0) |
| `sw.js` | `CACHE_NAME` `smart-asset-manager-v280` → **v281** (1줄 · 릴리스 노트 주석 무변경) |

> `.claude/launch.json`은 **열지 않았고 수정 · stage · commit 하지 않았다**(로컬 변경 그대로 보존).

### PM 결정 (SoT REQ-2-2에 등재됨)

| | 결정 |
| --- | --- |
| **P-1** | 최초 등록일 Daily P/L = **0** |
| **P-2** | 같은 날 `origin='period'` 실거래 손익은 **기존 산식대로 보존**(거래 단위 처리) |
| **P-3** | `origin='initial'`인 **달러 현금도 0**. 단 `period` 달러 거래의 `appliedRate` 계산은 무변경 |
| **P-4** | `origin='adjust'`는 **대상 아님** — 생성 경로가 이미 제거됐고(js/07 「잔고조정 거래 자동생성 로직 제거」) 사용자 데이터에 0건 |
| **P-5** | REQ-2-1의 **결론은 그대로**. 이번 변경은 그 결론을 코드가 준수하게 한 것 |
| **P-6** | 기존 「origin으로 거르지 않는다」 원칙 **유지** — 그 범위는 **날짜 판정**(js/01 `daysSinceLedgerStart` · js/23 `dvLedgerStartDate`)이며, Daily P/L의 등록일 기준가까지 origin을 무조건 무시한다는 뜻은 아니다 |

### 기각된 구현 후보 (같은 문제를 다시 만지기 전에 읽을 것)

| 후보 | 결과 | 왜 기각했나 |
| --- | --- | --- |
| 1. initial flow만 제외 | 8/9 **+994,371,918** | 수량은 `endValue`에 남아 **시가총액 전체가 손익**이 된다 — 결함이 2배로 악화 |
| 2. 그 자산의 등록일 손익을 0 | 8/9 0 | 같은 날 섞인 **실거래 손익까지 사라진다**(P-2 위반) |
| 2b. 그날 거래가 전부 initial일 때만 0 | 8/9 0 | 섞인 날에는 역사적 차익이 그대로 남는다(부분 해결) |
| 3. initial 거래를 DV에서 제외 | 8/9 **null** | 수량 재생이 어긋나 `ledgerReplayMismatch` → 0이 아니라 **공백**이 된다 |
| **4. 기준가 = 등록일 평가가격** | 8/9 **0** | **채택.** 거래 단위로 처리돼 실거래 손익 · 총평가금액 · 원장이 모두 보존된다 |

### 계산 정책 보존 — v281에서 **변경 없음**

`js/23`에서 바뀐 함수는 **`dvBuildDailyPnlRows` 하나뿐**이다(나머지 16개 함수 바이트 대조 IDENTICAL).

- **`dvPositionDailyPnl` 산식 무변경** — `endValue − startValue + flow` 그대로
- `dvBuildRows`(총평가금액) · `dvClassifyAsset` · `dvLedgerStartDate` · `dvMaintainedAt` ·
  `dvCombineParts` · `dvPriceAt` · `dvCostBasisAt` · `dvTradeRate` 무변경
- `computePositionsAndRealizedPnL`(수량 · 평단가 · `totalCost` · **실현손익**) 무변경 —
  등록분은 원장에서 계속 정상 이벤트다
- `calcRow`(미실현손익 · 수익률) · `calcDailyPnL`(대시보드 오늘 평가손익) 무변경
- `daysSinceLedgerStart`(전체 기간 시작일) · REQ-2-1(최초 거래일 이전 = 0) · U4 무변경
- transaction schema · localStorage schema · 엑셀 입출력 · 백업 · 동기화 · Risk · MC · CMA ·
  Exposure Master · **KRW 현금 처리** 전부 무변경
- `js/01` · `js/06` · `js/11` · `js/24` diff **0줄** · APP_SHELL 무변경

### Release Gate 실측

| Gate | 결과 |
| --- | --- |
| ESLint | **PASS** — exit 0 · error 0 · warning 0 |
| Full Unit | **PASS** — tests **1107** · pass 1107 · fail 0 · skipped 0 · todo 0 (v280 1094 → **1107**, +13) |
| Full E2E | **PASS** — **1320 / 1320** · failed 0 · flaky 0 · retry 0 · skipped 0 · exit 0 · 15.7m · 단독 실행 |
| Regression | **PASS** — Risk score 45 · vol 14.83527456 · VaR −1.075213608 · CVaR −1.211565192 · MDD −2.662509179 · corr 0.9022471287 · beta 0.931428547 · 개별 Beta 7종 `/OK` · Benchmark `RESOLVED` |
| Master | **PASS** — EM 58 · Index 11 · resolution 58 · tickerMaster **16724** |
| MC | **PASS** — `errors=[]` · `measure-mc --json` 4680 bytes · sha256 `bfca3ae4834e44a7…` · v280 결과와 **byte-identical** |
| Release Guard | **PASS** — CACHE_NAME · appVersionLabel 모두 v281 · APP_SHELL 32개 · v281 이후 변경된 APP_SHELL 파일 없음 |
| Data Guard | **PASS** — stage 0 · 추적 345개 사용자 데이터 없음 |
| git diff --check | **PASS** — exit 0 |

### 실제 사용자 데이터 회귀 (읽기 전용 · 수정 · 재저장 · export 0건)

| 항목 | v280 | v281 |
| --- | ---: | ---: |
| 2026-08-09 합계 | 545,774,933 | **0** |
| 와이프 SK하이닉스 | 436,618,182 | **0** |
| 신랑 삼성전자 | 68,944,770 | **0** |
| 신랑 SK하이닉스 | 20,888,068 | **0** |
| 나머지 initial 20건 | 각각 ±값 | **전부 0** |
| 2026-08-18 달러 현금 | −535,475 | **≈0** (−1.9e-9) |
| 08-21 · 08-25 · 08-27 | −460 · +310 · −41,303 | **동일** |
| 09-03 · 09-08 · 09-17 · 09-29 | +29,130 · +45,173 · −2,528 · +7,432 | **동일** |
| 총평가금액 | — | **변경 없음** |
| 93일 중 v279와 다른 날 | — | **2일**(8/9 · 8/18 — 둘 다 등록일) |

### Production smoke (2026-10-01 · 배포 후 실측)

- 배포된 `js/23-daily-valuation.js` · `index.html` · `sw.js`가 release commit `8c92f68`과 **sha256 동일**
- `index.html` 200 · `sw.js` 200 · `manifest.json` 200 · `js/23` 200
- `appVersionLabel` = **v281** · `CACHE_NAME` = **smart-asset-manager-v281**
- Service Worker **activated** · Cache Storage = `["smart-asset-manager-v281"]` — **v280 cache 제거 확인**
- runtime **pageErrors 0**(uncaught 0건) · 가로 overflow **0**(1440×900 실측)
- 배포본에서 `dvBuildDailyPnlRows`를 직접 호출한 실측(순수 함수 · state · localStorage 쓰기 0):
  · SK하이닉스 initial 273 @228,666 · 종가 1,828,000 → **P/L 0** · TV **499,044,000**(= 273 × 1,828,000) 유지
  · 달러 현금 initial 9,075.84 @1 · appliedRate 1,420 → **P/L ≈0**(−1.9e-9) · TV 12,352,218 유지
  · `period` 실거래(전일 10주 @100 → 당일 5주 @105 · 종가 110) → **125**(기존 사례 9와 동일)
  · 같은 날 initial + period 혼합 → **2,000**(실거래분만)
- 일별 손익 팝업: 기간 버튼 6종 · 한 행 · 기본 **금주** · 14px · 44px ·
  안내문 「사고판 금액 자체는 손익에 넣지 않습니다」 표시 · `undefined` · `NaN` 0건
- 대시보드 「오늘 평가손익」 · 「전체 평가손익」 · 총자산 · 위험 정상 렌더

> smoke는 **사용자 실제 데이터를 앱에 적재하지 않았다** — 격리된 브라우저에서 순수 함수를 직접
> 호출해 실제 수치 모양만 재현했고, screenshot · video · trace · export · localStorage dump 0건이다.

### 현재 작업트리 상태

```
branch       main
HEAD         8c92f68  release: v281 — 최초 등록일 Daily P/L 0 처리
origin/main  8c92f68  (동일)
v281 tag     8c92f68  (release commit)
v280 tag     a6abc04  (불변)
미커밋        M .claude/launch.json   ← 사용자 로컬 변경 · 절대 손대지 않는다
```

### 잔여 참고사항 · 미결

1. **KRW 현금 거래의 단가가 1이 아닐 때의 잠재 결함 — 미해결 · 이번 건과 별개.**
   `ledgerKrwCash`는 DV에서 단가를 **1로 하드코딩**하는데(js/23 `dvBuildRows` · `unitAt`),
   원화 현금 거래의 단가를 1로 강제하는 코드가 **없다** — `isUsdCashTxForm()`(js/06:805)이
   `currency === 'USD'`를 요구해 UI 잠금(js/06:814) · 저장 강제(js/06:1671)가 **달러에만** 걸리고,
   엑셀 업로드(js/06:716)도 강제하지 않는다. 그래서 `수량=1 · 단가=4억` 같은 원화 현금 거래가
   있으면 일별 손익이 ±(수량 × (단가−1))만큼 틀어지고 총평가금액은 그 현금을 1원으로 본다
   (합성으로 재현 확인). **현재 사용자 데이터에는 원화 현금 거래가 0건이라 발현하지 않는다.**
   설계 조사 결론: 후보 G(거래 단위로 "모든 단가 = 1" 전제 검사 → 아니면 maintained로 복귀) +
   후보 A(입력 차단, 달러 잠금을 원화에도) 조합이 최소 수정. **PM 결정 대기.**
2. **등록 당일 전량 매도 경계** — `qtyCur = 0`이면 `unitCur`이 없어 기준가 치환을 쓸 수 없고
   예전 `t.price` 폴백이다(실현손익 우선). TEST-11이 이 동작을 고정한다. 사용자 데이터 0건.
3. **부동소수 잔차** — `unitCur / rate × rate`의 이진 반올림으로 1e-8원 수준 잔차가 남는다
   (실측 QQQM +7.45e-9원 · 달러 현금 −1.86e-9원). `fmtKRW`는 양수 잔차를 "0원"으로 쓰지만
   **음수 잔차는 "-0원"으로 쓴다**(`fmtKRW(-1.86e-9)` = `"-0원"` 실측). 계산 오류가 아니라
   표시상의 부호이며 금액은 0.000000002원 미만이다. **PM 판단 대기 · 이번 릴리스에서 손대지 않았다.**
4. **e2e/103과 같은 `boot()` 패턴을 쓰는 11개 spec의 잠재 경쟁 상태**(v280에서 남긴 미결) —
   40 · 72 · 97 · 98 · 99 · 102 · 105 · 107 · 111 · 113 · 114. 그대로 남아 있다.
5. **`sw.js`의 릴리스 노트 주석은 아직 v275 기준**이다. 기능 무관이라 손대지 않았다.
6. `.claude/launch.json`은 계속 미커밋 로컬 변경으로 남아 있다. **열지 않는다 · 되돌리지 않는다.**
---

## 🏁 v280 FINAL RELEASE — KRW 현금 거래기반 전환 · 기록 이전 날짜의 총평가금액 산출 (2026-10-01 · **직전 릴리스** · **출시 완료**)

> **Production: v280** · **상태: RELEASED** — Production 배포 · smoke 검증까지 완료했다.
> **버전 변경**: v279 → **v280**
> **base commit**: `2d0c47dca978f9f8d0e9f060104bd172a3604793` (v279)
> **release commit**: `a6abc04d148f0b3207ecc4532c478d80fca8871a` · **branch** `main` · **tag** `v280`
> **merge commit**: `2b450203ed38fcf34989f28987d2cac77fe52eae` — parents `a6abc04` + `112911d`
> **ticker master 자동 갱신**: `112911dfda1f98bc1eb3f33e2f072254ac562499` (github-actions[bot] · 2026-10-01 05:25:52 UTC · `chore: update ticker master data (2026-10-01) [TMG-20261001T052552Z-93d1e8]`)
> **E2E 안정화 commit**: `40ae21a660c2e2f12956a7355624c1aabf104fc4` (= `origin/main` 최종 tip)
> **origin/main** = `40ae21a` · **origin/v280** = tag object `075fe9c97e9223b74b24612a5a2aab9861a3b945` → `a6abc04`
> **Production**: https://key4125-netizen.github.io/jasan/ (GitHub Pages · source `main/` · build type `legacy`)
> **SoT**: §29 **REQ-3-1 신설**(1단계) · **REQ-3-2 신설**(2단계) · D-1 · D-3-A · D-3-B · REQ-3에 supersede 주석만 덧붙임(기존 원문 삭제 0건 · 정책 행 436 → 438)
> **평가손익 · MC · Risk 계산식은 변경하지 않았다** — 아래 「계산 정책 보존」 참조.

### v280이 담은 것 — 누적 4개 작업을 하나의 Release로

| 묶음 | 내용 |
| --- | --- |
| **UI 기간 필터** | 두 팝업의 기간 버튼 6종을 **한 행**에 둔다(`flex-wrap` → `flex-nowrap` · 버튼 `px-3` → `px-2`). **기본 선택을 당월 → 금주로 변경**(`daysSinceWeekStart()`). 기간 정의 · 해석 함수(`popupPeriodDays`)는 v279 그대로 |
| **0단계 · 기존 잔액 보호** | KRW 현금을 거래원장으로 옮기기 전에 **기존 잔액을 지키는 판정부터** 만들었다(`krwCashLedgerSyncDecision` · `diagnoseKrwCashLedgerState`, js/06). 자동으로 0원이 되는 경로 0건 |
| **1단계 · KRW 현금 거래기반** | 원화 현금도 달러와 **같은 거래원장 구조**로 관리한다 — 새 거래유형 없이 `buy`(유입) / `sell`(유출) · `quantity`=금액 · `price`=1. 분류는 달러와 같은 4단 판정으로 `ledgerKrwCash`를 가리고(`dvClassifyAsset`, js/23), 평가는 **기준일 원장 잔액 × 1**(환율 불필요). 원장이 관리하면 스냅샷 `현금` 합계를 다시 더하지 않는다(이중 계상 방지) · 원장형과 유지형이 함께 있으면 `krwCashMixed`로 계산하지 않는다 |
| **1단계 보완 · ZERO_BALANCE_ADOPT** | **기존 잔액이 정확히 0 + 정상적인 최초 거래 → 원장 채택**(허용오차 없이 `=== 0`). 0.0001원도 0이 아니므로 보호한다 |
| **2단계 · 역사적 총평가금액** | 스냅샷은 역사적 총평가금액의 **필수조건이 아니다**. ① 소유자에게 스냅샷에서 읽을 유지형 자산이 하나도 없으면 `beforeFirstRecord`(null) 조각을 넣지 않는다(K-1 일반화) ② 채권 · 부동산(`DV_COST_BASIS_KEYS`)은 **ⓐ 유효한 스냅샷 기록값 → ⓑ 기준일 `pos.totalCost` → ⓒ 채권이고 원장 포지션이 없으면 MANUAL `purchaseAmount`(매입일 이후에만) → ⓓ null** 순서로 평가 |
| **취득원가 표시** | ⓑⓒ로 평가한 날은 `costBasis` 상태이며 화면에는 **"취득원가 기준"**으로만 적는다 — 시장가격 · 현재가 · 시세라고 표현하지 않는다 |

### 보호 규칙 (이번 Release의 핵심 — 되돌리지 않는다)

- **중복 identity**(같은 소유자 · 계좌구분 · 이름 · 통화) → 자동 매칭 · 자동 덮어쓰기 · **거래 저장**까지 모두 막는다(`cashTransactionIdentityAmbiguous`).
- **원장 포지션 없음** → 자산 잔액을 그대로 둔다.
- **잔액 불일치** → 덮어쓰지 않고 사용자 확인 상태로 남긴다(`diagnoseKrwCashLedgerState().needsUserReview`).
- **`manual` 자산 보호(BL-12)는 그대로다** — 0원 manual 현금도 계속 보호된다.
- **자동 migration 금지** — 사용자가 입력하지 않은 과거 현금 거래를 만들지 않는다(USD의 `yesterdayDateStr()` 방식을 복사하지 않았다).
- **`보통예금`은 범위 밖이다** — `CASH_KEYWORDS` 무변경 · 보통예금 전용 로직 0건.
- **`asset.quantity × asset.buyPrice`는 쓰지 않는다** — 금액 모드는 `buyPrice`=1 · 채권 수량 모드는 액면 1만원당 가격 · 미입력 시 0이라 의미가 갈린다. 안전한 원천이 없으면 `null`이다.
- **스냅샷 기록값이 있으면 취득원가로 덮어쓰지 않는다.** 깨진 스냅샷(`snapshotWithoutCategory` · `snapshotValueInvalid`)은 예전처럼 null을 전파한다.
- **backfill · migration · 새 역사적 시세 저장소 0건.** `dailySnapshots` 스키마 · 생성 방식(`recordDailySnapshot`은 `todayDateStr()`만 기록) 무변경.

### 바뀐 파일 (release commit `a6abc04` · 12개 · +1109 / −53)

| 파일 | 내용 |
| --- | --- |
| `index.html` | `appVersionLabel` v279 → **v280** · 기간 버튼 컨테이너 2개 `flex-nowrap` · 버튼 12개 `px-2` · `active`를 당월 → 금주로 이동 |
| `sw.js` | `CACHE_NAME` `smart-asset-manager-v279` → **v280** (그 줄의 릴리스 노트 주석은 v275 기준 그대로 — 손대지 않았다) |
| `js/23-daily-valuation.js` | `DV_KRW_CASH_KEY` · `DV_COST_BASIS_KEYS` · `costBasis` 플래그 신설 · `dvClassifyAsset`에 KRW 현금 4단 판정 삽입 · `dvBuildRows`에 `krwCashMixed` · K-1 일반화 · 취득원가 fallback · **`dvCostBasisAt()` 신설** |
| `js/06-transactions.js` | `KRW_CASH_LEDGER_SYNC`(6상태) · `isKrwCashAsset` · `findAssetsMatchingLedgerIdentity` · `krwCashLedgerSyncDecision` · `krwCashLedgerSyncAllowed` · `diagnoseKrwCashLedgerState` · `cashTransactionIdentityAmbiguous` 신설. `syncAssetsFromTransactions`의 KRW 현금 일괄 차단을 판정 기반 가드로 교체 |
| `js/11-refresh-history.js` | 두 팝업 기본값 `daysSinceWeekStart()` · `active` 토글 기준 `periodRange === 'week'` · `DV_FLAG_WORDS.costBasis = '취득원가 기준'` · `DV_PERMANENT_REASONS`에 `krwCashMixed` 추가 · 취득원가 안내문 1줄 |
| `js/04-rebalancing.js` | `searchLocalHoldings()`에서 더 이상 쓰이지 않는 `excludeTransactionKrwCash` 분기 제거(호출부 1곳 동시 정리) |
| `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` | **REQ-3-1 · REQ-3-2 신설** · D-1 · D-3-A · D-3-B · REQ-3에 supersede 주석 덧붙임(원문 삭제 0건) |
| `test/krw-cash-ledger-guard.test.js` | **신설 164줄 · 11 tests** — 0단계 안전장치 |
| `test/krw-cash-ledger-transition.test.js` | **신설 359줄 · 24 tests** — 1단계 Case 1~12 + 보완 Test 1~6 + 회귀 |
| `test/historical-valuation-cost-basis.test.js` | **신설 283줄 · 22 tests** — 2단계 취득원가 fallback |
| `e2e/87-daily-valuation.spec.js` | test 3 · 7이 기간 창을 명시적으로 고정(기대값 변경 0건 — 기본값이 금주로 바뀌어 창 길이를 못 박아야 했다) |
| `e2e/88-daily-pnl-valuation.spec.js` | test 1 · 4를 당월로 고정 · **test 3이 기본 금주를 소유**하도록 갱신 |

> `.claude/launch.json`은 **열지 않았고 수정 · stage · commit 하지 않았다**(로컬 변경 상태 그대로 보존).
> `CLAUDE_HANDOVER.md`는 코드 Release · merge commit과 **분리된 별도 commit**으로 갱신했다.

### 선행 자동 커밋 merge — ticker master 16,706 → 16,724

Release commit을 push하려는 시점에 `origin/main`에 이 저장소의 **월 1회 GitHub Actions 자동화**가 남긴
`112911d`가 먼저 있었다(`data/ticker-master.json` · `docs/closeout/ticker-master-audit.json` 2개 파일).
PM 결정에 따라 **force push · rebase 없이 일반 merge**로 수용하고, merge 후 전체 Gate를 다시 실측했다.

- `counts` KOSPI 2098 → 2096 · KOSDAQ 1823 → 1824 · NASDAQ 5243 → 5255 · NYSE 2845 → 2844 · AMEX 4697 → 4705
- **`tickerMaster` baseline 16,706 → 16,724 (PM 승인된 새 baseline)**. 다른 baseline은 전부 그대로다.
- ticker master · audit 파일은 **봇 커밋 그대로 수용**했다(수동 수정 0건 · 작업트리 blob 차이 0건).
- `v280` tag는 재작성하지 않았다 — 계속 `a6abc04`(코드 Release commit)를 가리킨다.

### E2E 하네스 안정화 1줄 (`40ae21a`)

merge 직후 Full E2E에서 `e2e/103-risk-fx-krw-t6.spec.js` test 2가 1건 실패했다. **제품 회귀가 아니다.**
`boot()`이 함수 존재만 기다려서, 부팅 시세 갱신에 체이닝된 `computeAdvancedRiskMetrics()`(js/11:161)가
주입한 `state.advancedRiskMetrics`를 덮어쓸 수 있었다 — 전체 스위트 부하에서 그 시점이 `setResult()`와
`openRiskDetailModal()` 사이에 떨어지면 초기 샘플 데이터(`sampleAssets()`, js/01:2011) 화면이 그려진다.
ticker master가 커지며 스위트가 15.6m → 17.4m로 느려져 경쟁 구간이 이동한 것이 계기였다.

- 조치: `e2e/103`의 `boot()`에 **`await page.waitForFunction(() => lastRefreshAt > 0);` 1줄 추가**(+1 / −0).
- 근거: `e2e/107-final-revamp.spec.js:15`가 **이미 같은 줄을 같은 이유로** 쓴다 — 새 convention이 아니다.
  `lastRefreshAt`은 js/11:188의 `await Promise.all([... riskMetricsPromise ...])` 뒤 js/11:197에서
  설정되므로, 이 값이 0보다 크면 앱의 Risk 계산이 끝났음이 보장된다.
- **fixture · 기대값 · assertion · timeout · test structure 변경 0건 · retry · skip · only · 삭제 0건 · 제품 코드 변경 0건.**
- 같은 `boot()` 패턴을 쓰는 나머지 11개 spec(40 · 72 · 97 · 98 · 99 · 102 · 105 · 107 · 111 · 113 · 114)은
  **이번에 건드리지 않았다** — 잠재 경쟁 상태는 별도 작업 범위로 남긴다. **(미결 항목)**

### 계산 정책 보존 — v280에서 **변경 없음**

- **평가손익 산식** `dvPositionDailyPnl` · `dvBuildDailyPnlRows` · `calcDailyPnL` · `calcRow` 변경 없음
- **REQ-2-1(최초 거래일 이전 = 0)** · **U4(0 = 실제 0 · null = 계산 불가 · U-B 전파)** 변경 없음 —
  "첫 거래일 이전"과 "첫 스냅샷 이전"은 서로 다른 개념이다
- MC 엔진 · seed · 분포 · 상관 구조 · Return Key · CMA · Risk · Macro · Bond 도메인 · FX · SYNC ·
  PWA/SW 구조 · transaction schema · localStorage schema · 차트 라이브러리 **전부 무변경**
- `migrateUsdCashAssetsToTransactions`(USD 현금) 무변경 · snapshot backfill 함수 **없음**

### Release Gate 실측 (merge + E2E 1줄 보완 이후 최종 트리 = `40ae21a`)

| Gate | 결과 |
| --- | --- |
| ESLint | **PASS** — exit 0 · error 0 · warning 0 |
| Full Unit | **PASS** — tests 1094 · pass 1094 · fail 0 · skipped 0 · todo 0 (v279 1037 → **1094**, +57) |
| Full E2E | **PASS** — **1320 / 1320** · failed 0 · flaky 0 · retry 0 · skipped 0 · exit 0 · 15.6m · 단독 실행 |
| Regression | **PASS** — Risk score 45 · vol 14.83527456 · VaR −1.075213608 · CVaR −1.211565192 · MDD −2.662509179 · corr 0.9022471287 · beta 0.931428547 · 개별 Beta 7종 전부 `/OK` · Benchmark 전부 `RESOLVED` · 정렬 `SAME_DATE` 6 + `ASYNC_DIMSON` 1 |
| Master | **PASS** — EM 58 · Index 11 · resolution 58 · **tickerMaster 16724**(승인된 새 baseline) |
| MC | **PASS** — `errors=[]` · `measure-mc --json` 4680 bytes · sha256 `bfca3ae4834e44a7…` · **merge 전 결과와 `measuredAt` 포함 완전 동일** |
| Release Guard | **PASS** — CACHE_NAME · appVersionLabel 모두 v280 · APP_SHELL 32개 전부 존재 · js/ 전체 포함 · v280 이후 변경된 APP_SHELL 파일 없음 |
| Data Guard | **PASS** — stage 0개 · 추적 345개 모두 사용자 데이터 없음 |
| git diff --check | **PASS** — exit 0 |

> Full E2E는 **v280 marker 변경 후 1회 · merge 후 1회(1건 실패) · 1줄 보완 후 1회(최종)** 실행했다.
> 마지막 실행 결과가 Release 근거다 — 이전 결과를 재사용하지 않았다.

### Production smoke (2026-10-01 · 배포 후 실측)

- `index.html` **200** · `sw.js` **200** · `manifest.json` **200**
- `sw.js` `CACHE_NAME` = **smart-asset-manager-v280** · `appVersionLabel` = **v280**
- Service Worker **activated** (scope `/jasan/` · registration 1개 · waiting · installing 없음)
- Cache Storage 키 = **`["smart-asset-manager-v280"]`** — **v279 cache 제거 확인** · APP_SHELL 32개 전부 캐시됨
- runtime **pageErrors 0** (uncaught exception 0건). 콘솔 error는 전부 외부 시세 · 환율 프록시
  (`r.jina.ai` 401 · `stooq.com` · `*.workers.dev` 등) 호출 실패이며 앱 자체 리소스 29개는 전부 정상 로드
- 가로 overflow **0** (1440px · 375px 둘 다) · 기간 버튼 6종 **1행** · `flex-nowrap` · 14px · 44px ·
  **기본 선택 = 금주** (두 팝업 모두) · 전체 기간 전환 정상
- v280 신설 식별자 production 실측: `DV_COST_BASIS_KEYS = ['채권','부동산']` ·
  `DV_STATE_FLAGS`에 `costBasis` 포함 · `DV_FLAG_WORDS.costBasis = '취득원가 기준'` ·
  `DV_PERMANENT_REASONS`에 `krwCashMixed` 포함 · `KRW_CASH_LEDGER_SYNC` 6상태 전부 존재
- 취득원가 fallback production 실측(합성 인자 · 상태 변경 없음):
  채권 `pos.totalCost` 400,000,000 → `{value:400000000}` · 부동산 900,000,000 → `{value:900000000}` ·
  안전한 원천 없음 → `{value:null, reason:'costBasisUnavailable'}`
- KRW 현금 판정 production 실측: 기존 0원 + 최초 거래 → `ZERO_BALANCE_ADOPT` ·
  잔액 불일치 → `BALANCE_MISMATCH` · 원장 없음 → `NO_LEDGER_POSITION`
- 대시보드 「오늘 평가손익」 · 「전체 평가손익」 · 총자산 · 위험 · 매크로 정상 렌더 ·
  `단순 수익률 적용 시` 카드 1건 · `undefined` · `NaN` · `[object Object]` 노출 0건

> smoke는 **사용자 실제 데이터를 쓰지 않았다** — 격리된 브라우저 프로필에서 앱 기본 샘플 데이터로만
> 확인했고, screenshot · video · trace · export · localStorage dump 0건이다.
> 거래내역이 0건인 새 프로필이므로 총평가금액 추이는 「계산할 수 있는 날이 아직 없습니다」가
> 정상이며(U4 · U-B 그대로), 이는 회귀가 아니다.

### 현재 작업트리 상태

```
branch       main
HEAD         40ae21a  test(risk): wait for boot refresh before injecting FX fixture
origin/main  40ae21a  (동일 · ahead 0 / behind 0)
v280 tag     a6abc04  (origin/v280 동일 · 재작성 0)
미커밋        M .claude/launch.json   ← 사용자 로컬 변경 · 절대 손대지 않는다
```

### 잔여 참고사항 · 미결

1. **e2e/103과 같은 `boot()` 패턴을 쓰는 11개 spec의 잠재 경쟁 상태** — 40 · 72 · 97 · 98 · 99 · 102 ·
   105 · 107(이미 가드 있음) · 111 · 113 · 114(이미 가드 있음). 전체 스위트가 더 느려지면 다시 드러날
   수 있다. PM이 별도 작업 범위로 남겼다.
2. **`sw.js`의 릴리스 노트 주석은 아직 v275 기준**이다(`// [v275 FINAL RELEASE] …`). 기능에 영향이
   없고 Release 범위 밖이라 손대지 않았다.
3. **`bondQuoteMemory`는 ISIN 키 · TTL 20분 · 메모리 전용**이다(날짜 축 없음 · 영속화 없음). 그래서
   채권의 **역사적 시장가격은 존재하지 않고**, 2단계는 취득원가로만 fallback한다. 부동산도 평가액
   저장소가 없다.
4. **날짜 색인이 있는 저장소는 `dailySnapshots` 하나뿐**이고 `recordDailySnapshot`은 `todayDateStr()`만
   기록한다. backfill 코드는 저장소 어디에도 없다.
5. `.claude/launch.json`은 계속 미커밋 로컬 변경으로 남아 있다. **열지 않는다 · 되돌리지 않는다.**
---

## 🏁 v279 FINAL RELEASE — 평가손익 · 총자산 추이 기간 6종 확대 · 최초 거래일 기준 정리 (2026-09-30 · **직전 릴리스** · **출시 완료**)

> **Production: v279** · **상태: RELEASED** — Production 배포 · smoke 검증까지 완료했다.
> **버전 변경**: v278 → **v279**
> **base commit**: `8c0bd3506d03684cc878416a126951366ad59035` (v278)
> **release commit**: `2d0c47dca978f9f8d0e9f060104bd172a3604793` · **branch** `main` · **tag** `v279`
> **origin/main** = `2d0c47d` (로컬 HEAD와 동일 · tag가 이 커밋을 가리키는 것 확인)
> **Production**: https://key4125-netizen.github.io/jasan/ (GitHub Pages · source `main/` · build type `legacy`)
> **SoT**: §29 REQ-2 갱신 · **§29 REQ-2-1 신설**
> **이번 릴리스는 기존 일간손익 · 총손익 계산정책을 재설계한 릴리스가 아니다** — 아래 「계산 정책 보존」 참조.

### v279가 담은 것

| 묶음 | 내용 |
| --- | --- |
| **기간 6종 확대** | 「금융자산 오늘 평가손익」 상세 팝업과 「총자산 추이」 상세 팝업 **둘 다** 금주 / 당월 / 3개월 / 6개월 / 1년 / 전체 6종으로 확대. 기본값은 그대로 당월. 두 팝업이 같은 해석 함수(`popupPeriodDays`)를 쓴다 |
| **금주 정의** | **월요일 시작 · 오늘 포함 · 기존 calendar-day 방식 유지**(`daysSinceWeekStart`, js/01). 영업일 캘린더를 새로 만들지 않았다 — 주말 · 휴장은 기존 `closedCarry` 처리 그대로 |
| **전체 정의** | **최초 거래일을 시작일로 사용**(`daysSinceLedgerStart`, js/01). `state.transactions`의 가장 이른 `date`이며 `origin`으로 거르지 않는다. 거래가 하나도 없으면 오늘 하루 + 기존 no-data 처리 |
| **최초 거래일 기준 정리** | 총자산 추이에서 **최초 거래일 이전 = 확정적으로 `0`**(계산 불가 null 아님). **최초 거래일 당일 총자산 = 최초 등록 자산 합계** · **당일 평가손익 = `0`** · **다음 날부터 기존 손익 계산 적용**. 구현은 `dvLedgerStartDate()` 신설(js/23) + `dvBuildRows`에 분기 1개 |
| **1,000개 그래프** | 일별 손익 막대가 **999 이하 = 기존 bar · 1,000 이상 = line**(경계: 정확히 1,000개도 line). **데이터 · 라벨 · 집계 방식은 변경하지 않았다** — 집계 · 샘플링 · 평균화 0건 |
| **표시 문구 통일** | 미래예측 카드와 **Monte Carlo 설명 모달 둘 다** `단순 수익률 적용 시`. 이전 명칭 "지금 계획대로면"은 화면 표시 문자열에서 0건 |

### 바뀐 파일 (release commit `2d0c47d` · 10개 · +108 / −26)

| 파일 | 내용 |
| --- | --- |
| `index.html` | `appVersionLabel` v278 → **v279** · 카드 표제 `단순 수익률 적용 시` · 두 팝업에 금주 · 전체 버튼 추가(`data-period-range`) |
| `sw.js` | `CACHE_NAME` `smart-asset-manager-v278` → **v279** (그 줄의 릴리스 노트 주석은 손대지 않았다 — 아래 「잔여 참고사항 ②」) |
| `js/01-core-state.js` | `daysSinceWeekStart()` · `daysSinceLedgerStart()` **신설 2개**. 기존 함수 본문 변경 0건(110개 전부 v278과 바이트 동일) |
| `js/11-refresh-history.js` | `popupPeriodDays()` **신설** · `periodSummaryLabel`(문구 분기) · `renderDailyPnlChart`(차트 type 분기)만 변경. 나머지 46개 함수 바이트 동일 |
| `js/23-daily-valuation.js` | `dvLedgerStartDate()` **신설** · `dvBuildRows`에 최초 거래일 이전 분기 1개 추가 |
| `js/19-monte-carlo-ui.js` | MC 설명 모달 문구 1줄 |
| `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` | §29 REQ-2 갱신 · **REQ-2-1 신설**(기존 REQ 행 삭제 0건) |
| `e2e/87-daily-valuation.spec.js` | 「최초 거래일 이전 = null」을 고정하던 기대값 3곳을 **`0`으로 갱신** + 안내문 회귀 assertion **1건 추가**(삭제 · skip · 완화 0건) |
| `e2e/88-daily-pnl-valuation.spec.js` | 기간 버튼 4종 → **6종** 기대값 |
| `e2e/94-plan-cards-projection-cleanup.spec.js` | 카드 명칭 · MC 모달 문구 assertion |

> `.claude/launch.json`은 **열지 않았고 수정 · stage · commit 하지 않았다**(로컬 변경 상태 그대로 보존).

### 계산 정책 보존 — v279에서 **변경 없음**

**이번 릴리스는 기존 일간 평가손익 · 총 손익 계산정책을 재설계한 릴리스가 아니다.**
아래는 전부 v278과 동일하다(함수 본문 바이트 대조로 확인).

- 기존 **일간 평가손익 산식(U1=C)** 유지 — `dvPositionDailyPnl` **변경 없음** · `dvBuildDailyPnlRows` **변경 없음**
- `calcDailyPnL` · `calcRow` · `computePositionsAndRealizedPnL` · `loadDailyPnlRows` · `loadDailyValuationRows` · `updateTotalValueModal` 변경 없음
- **MC 계산식** · Return Key · CMA · Risk · Macro · Bond · **FX / 환헤지** · SYNC 정책 변경 없음
- **transaction schema** · **localStorage schema** · **dailySnapshots의 의미** 변경 없음
- **차트 라이브러리** 변경 없음(Chart.js 그대로 · type 문자열만 분기)
- **데이터 집계 / 샘플링 방식** 변경 없음
- PWA / Service Worker **구조** 변경 없음(버전 marker만 상향)

최초 등록 자산이 손익으로 중복 계산되지 않는 것은 새 로직이 아니라 **기존 U1=C 산식의 결과**다
(당일 평가 − 전일 평가 0 − 당일 매수대금 = 0). 손익 쪽 코드는 한 줄도 바꾸지 않았다.

### Release Gate 결과 (전건 PASS)

| 게이트 | 결과 |
| --- | --- |
| ESLint | **PASS** (`npx eslint .` exit 0) |
| Unit | **PASS** `1037/1037` · fail 0 · skipped 0 · todo 0 |
| Target E2E | **PASS** `40 passed` (e2e/87 · e2e/88 · e2e/94) |
| Full E2E | **PASS** `1320/1320` · failed **0** · flaky **0** · retry **0** · skipped **0** (단독 1회 · 15.9분) |
| Data Guard | **PASS** (stage 10개 · 추적 342개 · 사용자 데이터 파일 0) |
| Release Guard | **PASS** — CACHE_NAME = v279 · appVersionLabel = v279 · APP_SHELL 32개 정상 · `js/` 전체 APP_SHELL 포함 · 변경 APP_SHELL 누락 없음 |

**Regression — v278 baseline과 전 항목 동일**

```
Risk  score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192
      MDD=-2.662509179 corr=0.9022471287 beta=0.931428547
Master EM=58 Index=11 resolution=58 tickerMaster=16706
MC    errors=[]
```

**MC** — `measure-mc --json` 결과가 ① v278 기간확대 시점 ② FIX 적용 시점 ③ v279 marker 승격 후
**세 시점 모두 byte 단위 동일**.

### Deployment · Production smoke

**Deployment**: GitHub Pages 배포 완료 · source `main/` · build type `legacy` · commit `2d0c47d`
(빌드 상태 building → built 확인 후 smoke 수행)

**Production smoke: PASS** (새 클린 브라우저 컨텍스트 · Chromium 151.0.7922.34)

- `index.html` **200** · `sw.js` **200**
- `appVersionLabel` = **v279** · `CACHE_NAME` = **smart-asset-manager-v279**
- Service Worker **activated** · 캐시 `[smart-asset-manager-v279]` · **v278 cache 제거 확인**
- 4개 탭(금융투자현황 · 총자산현황 · 거래내역 · 포트폴리오/자산예측) 정상 · **overflowX = 0**
- **runtime pageErrors = 0** (전 화면) · 핵심 화면 정상 · `#mcRunBtn` 표시 확인
- 평가손익 **6개 기간 정상** · 총자산 추이 **6개 기간 정상**(두 팝업 날짜 경계 완전 일치)
- **금주 = 월요일 시작**(2026-09-28 월 ~ 09-30)
- **1,000개 경계 = 999 bar / 1000 line / 1001 line**
- 카드 · MC 설명 문구 = **`단순 수익률 적용 시`**

> smoke는 **실사용자 데이터를 읽지 않기 위해 빈 프로필**로 접속했으므로 거래 0건 상태였다.
> 그래서 production 화면에서 「전체 = 최초 거래일」의 소급 동작과 「최초 거래일 이전 총자산 0」은
> 실데이터로 재현하지 않았다(거래 0건일 때의 정상 동작만 확인). 두 항목은 배포 전에 합성 fixture로
> 실측 PASS 했고(08-08 총자산 0 · 08-09 4억 · 당일 손익 0 · 08-10 +5,000,000 · 추가입금 5천만이
> 손익에 섞이지 않음), `e2e/87` · `e2e/88`이 Full E2E에서 회귀로 고정한다.
> console error 171건은 전부 네트워크 계층(CORS · 401 · 404) — 자격증명 없는 새 프로필에서
> 시세 · 환율 · 프록시 호출이 거절된 것이며 **JS 실행 오류가 아니다**.

### Release 이후 잔여 참고사항 — **문제로 판정하지 않는다 · 추가 수정하지 않는다**

**① 최초 거래일 < 최초 snapshot일 (소급입력)**
`dailySnapshots`가 없는 특수 소급입력 상황에서는 **최초 거래일 당일** 총자산이 `null`이 될 수 있다.
이번 Release 범위(「최초 거래일 **이전** 날짜에 대해서만」)에서 다루지 않았다.
정상 사용에서는 앱이 열릴 때마다 스냅샷을 기록하므로 최초 거래일 == 최초 스냅샷일이라 발생하지 않는다.
**추후 별도 요구사항이 생기면 별도 PM 결정으로 처리한다.**

**② `sw.js` 릴리스 노트 주석**
`CACHE_NAME` 주변 기존 주석이 `// [v275 FINAL RELEASE] ...`로 시작하는 상태를 **그대로 유지**한다.
v278 시점부터 이미 그 상태였고 v279 기능 · 동작에 영향을 주지 않는다.
이번 Release에서 **marker 외 불필요한 코드 · 주석 변경을 하지 않았다는 원칙**에 따라 유지했다.

### Git / Release 상태

| 항목 | 상태 |
| --- | --- |
| commit | **완료** `2d0c47dca978f9f8d0e9f060104bd172a3604793` |
| tag | **완료** `v279` → 위 commit |
| push | **완료** `origin main` (8c0bd35..2d0c47d) · `origin v279` (new tag) |
| deploy | **완료** (GitHub Pages) |
| Production smoke | **PASS** |
| 최종 상태 | **`RELEASED`** |

### 다음 세션이 먼저 할 일

1. 시작 전 `git pull` — 이 파일 **맨 위 절이 가장 최신**이다(아래 v276 · v275 · v274 절의 "가장 최신" 표기는 당시 기록이다).
2. Production baseline은 **v279**다. 새 작업은 v279를 기준선으로 잡는다.
3. 정책 SoT는 `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` — 이번 릴리스로 **§29 REQ-2 · REQ-2-1**이 최신이다.
4. 위 「잔여 참고사항 ①」(소급입력 시 최초 거래일 당일 null)은 **PM 결정 없이 손대지 않는다**.
5. `.claude/launch.json`은 사용자 로컬 변경이다 — **열지 말고 수정 · stage · commit 하지 않는다**.

### 인계장 공백 보정 — v277 · v278 (이 파일에 절이 없던 구간)

v276 절 이후 v277 · v278이 이 인계장에 기록되지 않은 채 v279에 이르렀다. 다음 세션이 흐름을
잃지 않도록 **git에서 확인한 사실만** 적어 둔다(상세 기록은 해당 커밋과 SoT를 참조한다).

| 태그 | commit | 제목 |
| --- | --- | --- |
| `v276` | `bb7bccdf33e0f525b038d9ba386009f99462933b` | test(sync): verify final state when peer already merged (T-03) |
| `v277` | `27eb15f5a3357d5ca92a8ef050741a5de2647554` | release: finalize v277 after Phase C removal |
| `v278` | `8c0bd3506d03684cc878416a126951366ad59035` | fix(sync): stabilize push and auto-pull release path |
| `v279` | `2d0c47dca978f9f8d0e9f060104bd172a3604793` | release: v279 — 평가손익 · 총자산 추이 기간 6종 확대와 최초 거래일 기준 정리 |

> v278은 동기화 경합(SYNC-123) 수정 릴리스였다 — push 진행 중에는 10초 자동 pull을 억제한다
> (`js/11`의 타이머가 `js/12`의 `pushInFlight`를 확인). **v279에서는 이 SYNC 경로를 건드리지 않았다.**

---

## ✅ e2e/114 F-7 해결 · v276 Release Gate 전건 PASS (2026-09-29 · **가장 최신**)

> **Production: v275** · **Target: v276** · **Release: PM 최종 승인 대기**
> **release commit 없음 · tag 없음 · push 없음 · deploy 없음 · production smoke 없음**
> v276 version marker(`index.html` · `sw.js` 각 1줄)는 **working tree에만** 있고 커밋하지 않았다.
> F-7 수정 commit **`48691be`**(`e2e/114` 한 파일 · +24/−1).
> **아래 「무엇이 막고 있나」 ~ 「F-7 최종 분류」는 조사 당시 기록이다 — 지우지 않고 남긴다.**
> **현재 상태는 맨 아래 「F-7 해결」 소절이다.**

### 무엇이 막고 있나

v276 Release 직전 Full E2E(단독 1회 · 15.8분 · 설정 무변경)에서 **1319 PASS / 1 FAIL**.

```
e2e/114-final-ux-fixes.spec.js:201  F-7 (375) 아이콘으로 시작하는 안내문은 둘째 줄이 본문 시작점에 맞는다
Error: page.evaluate: Resulting promise was garbage collected.
```

같은 테스트가 **v271 작업 때도 같은 문구로 실패**해 조사 후 "코드 수정 없이 CLOSED"로 종결된 적이
있다(아래 v271 절). **그 CLOSED는 기술적 이슈 종결이며 Release Gate 면제가 아니다.**

### 2026-09-29 조사에서 **확인된 사실** (재실행 0회 · 기존 실패 trace와 소스만 사용)

| 항목 | 확인 |
|---|---|
| 앱 계산 · side effect 실행 | **확인** — `computeAdvancedRiskMetrics()` 결과가 state에 반영됨 |
| `page.evaluate` callback 완료 증거 | **확인** — 실패 직후 화면 스냅샷에 「📊 위험 세부내용」 팝업이 **열려 있고 지표까지 렌더링**돼 있다. 콜백의 **마지막 문장** `openRiskDetailModal()`까지 실행됐다는 뜻이다 |
| browser / page crash | **없음** |
| pageerror | **없음** |
| navigation · context 파괴 | **없음** |
| console error 215건 | 전부 `net::ERR_FAILED` 계열(DNS 격리로 **의도된** 시세 · 환율 조회 실패) · **JS 예외 0건** |
| 실패 구간 소요 | **181.5ms** — 멈춤도 timeout도 아니다 |
| `Promise was collected` 응답 | **확인** |
| Playwright rewrite 경로 | **확인** — `playwright-core` `crExecutionContext.rewriteError()`가 Chromium의 `"Promise was collected"`를 받아 `"Resulting promise was garbage collected."`로 바꾼다. **Playwright가 만든 판정이 아니다** |
| CDP 호출 형태 | **확인** — `Runtime.callFunctionOn`에 `awaitPromise: true`로 보낸다 |
| 실패 창 안의 동시 작업 | **확인** — 181ms 안에 네트워크 실패 콘솔 **30건** |

### 원인 판단 (증거보다 강하게 쓰지 않는다)

- **원인 범위를 `Playwright ↔ CDP ↔ Chromium/V8 Promise lifecycle` 계층으로 특정했다.**
- **현재 증거상 제품 코드의 해당 계산 실패는 직접 원인으로 확인되지 않는다**
  (부수효과가 전부 완료됐고 미완료 await도 없다).
- **현재 증거상 테스트 코드도 직접 원인으로 확인되지 않는다**(콜백이 settle했고 표준 API 사용이다).

### **미확정**으로 남긴 것

- 해당 회차에서 **실제 GC가 발생한 정확한 순간** — 관측하지 못했다
- **GC를 발생시킨 직접 trigger**
- 네트워크 실패 30건이 GC pressure를 **직접** 유발했는지
- **병렬 실행이 필수 재현 조건인지**
- **Playwright 1.62.1 자체의 특정 defect 여부는 확정하지 않는다**

### 왜 하필 F-7인가 (2026-09-29 2차 조사에서 새로 확보한 증거)

1차 조사는 "무엇이 일어났는가"까지였고, 2차 조사에서 **"왜 이 테스트인가"** 를 설명하는 증거를 얻었다.

- **F-7의 evaluate는 네트워크를 await한다.** `computeAdvancedRiskMetrics()`(js/09:2166)는
  `await Promise.all(... getCachedDailyClosesWithStatus ...)` · `await getRiskUsdKrwRates()`로
  시세 · 지수 · 환율을 조회한다. DNS 격리 환경에서는 이 요청이 전부 실패하고
  `Promise.any` 팬아웃이 프록시마다 재시도한다.
- **trace 전체 306 요청 중 231건 실패**(`api.allorigins.win` 67 · `asset-manager-proxy` 47 ·
  `r.jina.ai` 34 · `corsproxy.io` 33 · `api.codetabs.com` 33 · `stooq.com` 13 · 기타 4).
  **의도된 차단**이며 제품 결함이 아니다. 실패는 예외로 새지 않고 「데이터 부족」 표시로 끝난다.
- **F-7은 이 spec에서 가장 오래 pending하는 evaluate다** — 위 네트워크 대기에 더해
  `renderRiskDiagnosisSummary()` + `openRiskDetailModal()`로 **위험 상세 팝업 전체를 렌더**한다.
- **대조**: 같은 파일 `spec:35`(F-1)도 **같은 `computeAdvancedRiskMetrics()`를 async evaluate 안에서
  await**하지만 값만 반환하고 끝나며, **같은 실행에서 통과했다.**

**환경 동일성**(1차 실패 때와 비교) — Playwright **1.62.1**(`playwright` · `playwright-core` ·
`@playwright/test` 전부 package-lock 고정) · Chromium **151.0.7922.34** · `playwright.config.js` 무변경 ·
`e2e/114`는 v268(`c977885`) 이후 무변경 · 제품 코드의 해당 경로도 Phase C가 건드리지 않았다.

**공개자료 조사**: Playwright 1.62.1의 확정된 동일 defect, 또는 상위 버전이 이 문제를 해결했다는
근거를 **찾지 못했다**. 따라서 버전 변경의 근거가 없다.

### F-7 최종 분류 (2026-09-29 · PM 확정)

```
F-7

Status:
  RELEASE HOLD

Technical classification:
  STRONGLY SUPPORTED   (CONFIRMED 아님)

Root-cause layer:
  page.evaluate(async ...)
      -> Playwright Runtime.callFunctionOn (awaitPromise: true)
      -> Chromium/V8 Promise lifecycle
      -> "Promise was collected"
      -> Playwright rewriteError -> "Resulting promise was garbage collected"

Confirmed:
  - Runtime.callFunctionOn / awaitPromise:true
  - Chromium 측 "Promise was collected" 응답
  - Playwright rewriteError 변환 경로
  - callback이 마지막 렌더 단계까지 도달
  - crash / pageerror / navigation 없이 발생
  - F-7이 상대적으로 무거운 async / network / render lifecycle을 가짐

Strongly supported:
  - Playwright / CDP / Chromium 경계에서 결과 Promise lifecycle 유실

Unconfirmed:
  - 실제 GC 발생 순간
  - GC의 직접 trigger
  - network failure -> GC pressure 인과관계
  - 병렬 실행이 필수 조건인지
  - Playwright 1.62.1 자체 defect 여부

Product code fix:        NONE
Test code fix:           NONE
Playwright version change: NONE
```

**표현 주의**: 오류 문자열을 Playwright가 *생성*했다고 쓰지 않는다 —
**Chromium 측 오류 응답을 Playwright가 그 메시지로 변환한다**가 정확한 서술이다.

### Release와의 관계 — 반드시 구분한다

```
기술적 원인 판단  ≠  Release Gate PASS
기존 CLOSED       ≠  새로운 FAIL의 자동 PASS
제품 기능 정상    ≠  Release Gate PASS
```

Release Gate 결과는 **1319 PASS / 1 FAIL**이므로 **RELEASE HOLD**다.
「FAIL이면 배포하지 않는다」 원칙은 **변경하지 않았다.**
`Promise was collected`를 PASS로 처리하는 예외 정책은 **만들지 않았다** — 별도 PM 결정사항이다.

### 다음 세션이 하지 말아야 할 것

- `e2e/114` 재실행으로 PASS를 찾아 넘어가기 — **금지**(과거 겹쳐 돌린 실패 15건 중 7건이 실제 회귀였다)
- `page.evaluate` 구조 변경 · assertion 변경/약화/삭제 · `retries` 추가 · timeout 확대 ·
  test skip · Playwright 설정 변경 · 오류를 숨기는 예외처리 — **전부 금지**(v271 절의 금지사항과 동일)
- 이 FAIL을 이유로 Phase C 코드를 고치기 — **금지**(인과 확인되지 않음)
- **실제 GC 순간을 포착하려고 전체 E2E를 반복 실행하기 — 금지(2026-09-29 PM 결정).**
  현재 증거로 원인 계층을 STRONGLY SUPPORTED까지 좁힌 것으로 충분하다고 확정했다.
  정확한 GC trigger가 관측되지 않았다는 사실은 그대로 남기고, 억지로 확정하지 않는다.
  반대로 원인이 확정되지 않았다는 이유로 제품 코드를 임의로 고치지도 않는다.
- Playwright `upgrade` · `downgrade` · lock 변경 · package 변경 — **금지**(근거 미확보)

### F-7 해결 (2026-09-29 · PM 지시 「최소 수정 및 Release Gate 재검증」)

**고친 것은 테스트 한 곳뿐이다 — `e2e/114-final-ux-fixes.spec.js`의 F-7(+24 / −1).**
제품 코드 · Playwright 버전 · `playwright.config.js` · Phase C · Sync Push **전부 무변경**.

**무엇을 바꿨나** — 제품 호출과 순서는 그대로고, *그 일이 끝나기를 기다리는 방법*만 바꿨다.

- 예전: 계산(`computeAdvancedRiskMetrics`가 시세 · 지수 · 환율 조회를 await한다) +
  `renderRiskDiagnosisSummary()` + `openRiskDetailModal()`을 **하나의 async `page.evaluate`** 로 감싸
  그 반환 Promise를 기다렸다 → Playwright가 `Runtime.callFunctionOn(awaitPromise:true)`으로
  만든 **장시간 결과 Promise** 하나에 결과가 걸린다.
- 지금: 같은 호출을 **페이지 안에서 시작만 시키고**(evaluate는 즉시 반환한다),
  완료 여부와 예외를 `window.__f7` 상태로 남긴 뒤 **`expect.poll`로 "끝났고 예외가 없었다"를 고정**한다.
  예전 evaluate가 예외를 전하던 역할을 이 assertion이 그대로 맡는다 —
  `try/catch`로 숨기지 않고 **잡은 값을 그대로 실패로 만든다.**

**검증 약화가 아닌 이유** — 검사 대상이 동일하다.
`#riskDetailModalBody` 표시 · 첫 `p.flex.items-start` 표시 · `Range`로 첫 줄/둘째 줄 왼쪽 시작점 측정 ·
`r.length > 0` · `diff < -2` 인 행 0건 — **전부 그대로**다.
`sleep` · `retry` · `timeout` 확대 · `skip` · assertion 삭제/완화 **0건**이고,
「계산 · 렌더 중 예외가 없었다」는 검사가 **하나 늘었다.**

**게이트 결과(수정 후 · 전부 실측)**

| 게이트 | 결과 |
|---|---|
| F-7 단독 | **PASS** (1.4s) |
| `e2e/114` 전체 | **14 / 14 PASS** |
| Risk · UX 관련 스펙 9개 | **102 / 102 PASS** |
| Unit | **1067 / 1067 PASS** (fail 0 · skip 0) |
| ESLint | **PASS** (exit 0) |
| Data Guard | **PASS** (추적 343) |
| Sensitive File Check | **PASS** (0건 · untracked 0 · 실패 artifact 0) |
| **Full E2E** | **1320 / 1320 PASS** · 15.8분 · 단독 1회 · retry 0 · 설정 무변경 |
| Release Guard | **PASS** (v276 marker) |

동기화 스펙 7종도 전부 PASS(69건). **Sync Push는 OPEN 그대로** — 이번 PASS를 해결로 기록하지 않는다.

**원인 판정은 그대로 STRONGLY SUPPORTED다.** 이번 수정으로 증상이 사라졌지만,
**실제 GC 발생 순간 · 직접 trigger · Playwright 1.62.1 defect 여부는 여전히 미확정**이다.
수정이 통했다는 사실을 근거로 원인을 CONFIRMED로 올리지 않는다.

**남겨 둔 관찰(이번 범위 밖 · 고치지 않았다)**: 같은 파일의 `spec:35`(F-1) 등
다른 async `page.evaluate`도 같은 구조를 쓴다. 지금까지 실패한 적은 없으므로 건드리지 않았다 —
재발하면 F-7과 같은 방식으로 최소 수정할 수 있다는 것만 기록해 둔다.

### 참고 — 실패 trace artifact

`test-results/114-final-ux-fixes-F-7-…-chromium/`(`error-context.md` · `trace.zip`).
`.gitignore` 대상이라 추적되지 않는다. **삭제하지 않았다.**
스냅샷에 보이는 종목명은 `js/01-core-state.js`의 **앱 내장 데모 자산**(`sampleAssets()`)이며
**실제 사용자 데이터가 아니다**(빈 브라우저 부팅 직후 상태).

---

## 🧭 Phase C — Glide Path + Withdrawal 개발 기록 (2026-09-29 · **현재 사용자 버전에서는 제외**)

> **[상태 2026-09-29] Phase C — 정책 및 개발 기록 보존 / 현재 사용자 버전에서는 제외.**
> 아래 기록은 개발 당시의 사실이며 **삭제하지 않는다.** 다만 **제품 코드의 Phase C 기능은
> PM 결정에 따라 현재 사용자 버전에서 제외됐다** - 이 절을 근거로 현재 제품에 인출 ·
> Glide Path 기능이 있다고 읽지 않는다. 정책 원문은 SoT **§71**에 보존돼 있다.
>
> **상태**: **Phase C CLOSED** · **PM Decision Required = 0**
> **commit**: **`a3c39de`** `feat: Phase C glide path and withdrawal` (직전 `d6a95ce`)
> **branch** `main` · origin/main 대비 **ahead 1**(push 안 함) · 최신 tag **`v275`**
> **Production**: **v275 유지** · `index.html` = `v275` · `sw.js` = `smart-asset-manager-v275`
> **Release**: **HOLD** · Deploy · Tag · Push · production smoke **전부 미수행**

### 무엇을 만들었나

**Phase C = Glide Path(기간별 목표비중) + Withdrawal(월별 인출)** 두 가지다.
**기존 MC 엔진(js/15)을 조건부로 확장**했고 **Phase C 전용 두 번째 엔진을 만들지 않았다.**

- **Phase C 설정이 없으면 기존 MC 경로가 그대로 실행된다**(결과 bit-identical · 아래 검증 참조).
  설정 필드 자체가 없으면 비활성이며, `{}`나 `0`으로 "꺼진 설정"을 저장하지 않는다.
- **Glide Path**: 지금 목표비중(시작)과 두 번째 목표 포트폴리오(종료) 사이를 **시간에 따라 선형으로**
  옮긴다. `startYearNo` · `endYearNo`는 **상대 시뮬레이션 연차(1-based)**다 — 달력 연도를 쓰지 않는다
  (MC 엔진은 달력을 모르고 `m=1`이 실행 다음 달이라, 달력으로 저장하면 같은 설정이 실행일마다 다른 결과를 낸다).
- **Withdrawal**: 월별 계산에 반영된다. 그 시점 종목별 잔고 비중대로 비례 차감하고, 요청액이 잔고
  이상이면 잔고까지만 빼고 0에서 멈춘다(음수 잔고 없음). **절세계좌(taxBalances)는 건드리지 않는다.**
- **ownerFilter가 걸린 실행에서도 household 단위 Glide 구조를 그대로 쓴다** — owner별 Glide 설정을
  새로 만들지 않았다. 시작 · 종료 벡터는 **완전히 같은 계산 경로**(owner 부여 · region 순회 ·
  같은 `splitBases` · 가중 병합 · 정규화)를 탄다.
  ⚠ owner 없이 종료 목표를 계산하면 `rateIdentity`가 달라져 **같은 종목이 다른 instrument key로 갈린다** —
  이 점이 이 구현에서 가장 주의할 지점이다.
- **빠른 미리보기(`runAnnualPreviewMC`)에서는 Phase C를 계산하지 않는다** — 설정이 있는데 그 경로로
  들어오면 조용히 무시하지 않고 기존 `INPUT_ERROR`로 명시적으로 거부한다(새 오류 코드 체계를 만들지 않았다).
- **결정론 계산에는 Phase C를 반영하지 않는다.** 적용된 실행에서만 `js/21` 안내 문구가 바뀐다
  (비활성 사용자에게는 기존 문구가 한 글자도 바뀌지 않는다).
- **Phase C 전용 신규 UI는 이번 범위에 포함하지 않았다** — `glidePlan` · `withdrawalPlan`은 저장값 ·
  백업 복원 · 클라우드 동기화로만 설정된다. 입력 화면이 필요하면 **별도 요구사항**이다.
- **기존 정책 무변경**: Return Key · Risk Share 70:30 · Account Type Dictionary · DR-B3 · CMA ·
  Bond · FX Hedge · Risk Score · Macro · Tax. AI 추가 없음 · migration 없음.

### state 구조 (`state.projection` 하위 · migration 없음)

```
state.projection.glidePlan      = { startYearNo, endYearNo, domestic, targets }
state.projection.withdrawalPlan = { startYearNo, monthly }
```

⚠ **화이트리스트 3곳 등록이 필수다** — 하나라도 빠지면 백업 복원 · 클라우드 동기화 때마다
설정이 **조용히 사라진다**: `js/01` 기본값 · `js/01 loadState` · `js/12 applySyncBlob`.
구버전 기기 호환은 `instrumentReturnKeys`의 `hasOwn` 패턴을 그대로 따른다.

### 월 루프 최종 순서 (js/15)

```
① 납입 → ①-B 추가투자 → ①-T 절세납입 → ①-W 인출
      → ③ shock 생성 → ④ 성장 → ④.5 보수 → ⑤ 연 1회 리밸런싱 → ⑥ milestone
```

연차 판정은 기존 식 `Math.floor((m - 1) / 12)` 하나만 쓴다(`m=12`는 1년차).
연차별 weight는 **iteration 루프 밖에서 `Float64Array(years × n)`로 한 번** 펼치고 루프는 오프셋으로 읽기만 한다
— 월마다 새 배열을 만들면 240개월 × iterations만큼 할당이 생겨 GC가 계산을 지배한다(Phase 26 실측).

### 커밋 범위 (a3c39de · 11개 파일 · +951 / −29)

| 파일 | 역할 |
| --- | --- |
| `js/01-core-state.js` | `normalizeGlidePlan` · `normalizeWithdrawalPlan` · loadState 화이트리스트 |
| `js/04-rebalancing.js` | `expandRebalanceTargetsForComputation`에 targets 출처 선택 인자 |
| `js/05-future-projection.js` | 목표비중 계산에 `planOverride` · `splitBases` 선택 인자 · Phase C 접근자 |
| `js/12-import-export-sync.js` | `applySyncBlob` 화이트리스트 |
| `js/15-monte-carlo-engine.js` | `buildWithdrawalByMonth` · `buildGlideWeightsByYear` · 월 루프 분기 |
| `js/16-monte-carlo-adapter.js` | 종료 weight 생성 · universe 합집합 · 범위/빈목표 BLOCK |
| `js/17-monte-carlo-worker.js` | 빠른 미리보기 명시적 거부 |
| `js/18-monte-carlo-controller.js` | `input.glide` · `input.withdrawal` 배선 |
| `js/19-monte-carlo-ui.js` | 오류 문구 매핑 · 안내문 인자 |
| `js/21-safety-layer.js` | 안내문 조건부 |
| `test/phase-c-glide-withdrawal.test.js` | 회귀 30건(신규) |

커밋 전 확인: Phase C 외 변경 **0건** · `index.html` · `sw.js` · `baseline/` · `data/` **무변경** ·
`git diff --check` clean · `.claude/launch.json`은 사용자 로컬 파일로 **커밋하지 않음**.

### 검증 결과

| 게이트 | 결과 |
| --- | --- |
| Phase C Unit | **30 / 30 PASS** |
| 전체 Unit | **1067 / 1067 PASS** |
| Phase C 비활성 L2 회귀 | **PASS**(4 milestone × mean·p10·p25·p50·p75·p90 전부 strictEqual) |
| 기존 MC Regression | **PASS** |
| Risk Regression | **PASS** |
| Order Independence · Determinism | **PASS** |
| ESLint | **PASS** |
| Data Guard | **PASS** |
| **최종 Full E2E** | **1320 / 1320 PASS** |

### Release Guard — HOLD 상태였다(코드 오류 아님)

Phase C 코드가 들어오면서 **APP_SHELL이 바뀌었는데 `CACHE_NAME` · version marker가 v275 그대로**여서
Release Guard가 **HOLD** 상태다. 이는 **코드 결함이 아니라 "배포하려면 버전을 올려야 한다"는 신호**다.
→ **다음 release preparation 단계에서 version bump와 그에 따른 release 검증이 필요하다.**
이번 단계에서는 bump · tag · deploy를 하지 않았고 Release Guard를 우회하지도 않았다.

### 별도 OPEN 이슈 — 동기화 Push E2E 간헐 실패

> **상태: OPEN · 원인 미확정 · Phase C와 분리된 별도 과제**

- **Phase C 회귀로 확정하지 않는다.** 동시에 **기존 flaky라고도 확정하지 않는다.**
- 증상: `syncDirectionPushBtn` 클릭 후 `syncSettingsModal` 미닫힘(timeout) · push 미도달 → `up_to_date`
- 관측: Full E2E 6회 중 2회 실패(`e2e/123` D-3-8 · `e2e/78` T-03) · 나머지 4회는 PASS
  (clean HEAD 기준선 단독 실행 · 최종 Phase C 코드 실행 모두 PASS)
- 단독 반복에서는 **재현되지 않았다**(`e2e/123` D-3-8 3/3 · `e2e/78` T-03 3/3)
- MC 엔진과 동기화 테스트 사이에 **직접 실행 경로가 없다**
- **테스트 완화 0건** — skip · timeout 확대 · retry · assertion 완화 · flaky annotation 전부 하지 않았다
- 향후 조사 범위(이번 작업 범위 밖): sync push E2E 경쟁 조건 · `syncSettingsModal` 상태 전이 ·
  push 버튼 이벤트 처리 · 동기화 요청 완료/응답 타이밍 · 서버/클라이언트 상태 전환 · E2E 병렬성·부하 영향

### 다음 세션에게

- **Phase C는 CLOSED다.** 기능을 더 붙이거나 미비점을 임의로 보완하지 않는다.
- **아직 push하지 않았다**(origin/main 대비 ahead 1). push · tag · deploy는 PM 지시 사항이다.
- 다음 단계는 **release preparation**(version bump + 전체 게이트)이며 PM 승인 사항이다.
- 동기화 Push E2E 간헐 실패는 **OPEN**이다 — Phase C 코드를 고쳐서 해결하려 하지 않는다.
- ⚠ `js/15` · `js/16`은 Worker에서도 실려 돈다 — **최상위에서 다른 파일의 값을 평가하면 Worker가 죽고
  Unit은 잡지 못한다**. Phase C 코드도 전부 함수 안에서 `typeof` 가드와 함께 읽도록 했다.
- ⚠ 전체 E2E를 **겹쳐 돌리지 않는다**(단독 약 16분).
- ⚠ `.claude/launch.json`은 사용자 로컬 변경이며 **절대 커밋하지 않는다**.

---

## 🚀 v275 RELEASE — Phase A · Phase B 전달 · 계좌유형 추천 정합성 (2026-09-28 · **가장 최신**)

> **상태**: 출시. **Phase A CLOSED · Phase B CLOSED · DR-B1 · DR-B2 · DR-B3 전부 resolved.**
> **버전 변경**: v274 → **v275**
> **release commit**: 이 커밋 · **branch** `main` · **tag** `v275`
> **SoT**: §67-4 · **§67-5**(신설) · **§69**(신설) · TAX-RISK-04 범위 한정
> **PM 결정 원장**: `DR-B1` · `DR-B2`(+ DR-B3 참조 보강) · `DR-B3` · `PHASE-B-CLOSEOUT`
> **Phase C · Phase T — NOT STARTED**(당시 기록 · **Phase C는 2026-09-29 CLOSED** — 맨 위 절 참조)

### v275가 담은 것 (v274 이후 전부)

| 묶음 | 내용 | 커밋 |
| --- | --- | --- |
| **Phase A** | Return Key 보존 정책의 범위를 A-1 · A-2 · A-3으로 고정하고 lifecycle을 SoT §69로 통합. **코드 변경 불필요**로 판정(이미 구현돼 있었다) · orphan 키 엑셀 왕복 회귀 `e2e/133` 1건 신설 | `ed18a5d` |
| **Phase B-1** | 세제혜택 분류와 위험 배분(70:30)의 **정책 책임 분리**. `RISK_SHARE_ELIGIBLE_ACCOUNT_TYPES` · `resolveRemainderRiskShare(scope)` 신설(js/05). 세제혜택 목록에 유형을 더해도 70:30이 따라가지 않는다 | `6c6a99e` |
| **Phase B-2** | `ACCOUNT_TYPE_DICTIONARY` 도입(js/01) · `classifyAccountType` · UNCLASSIFIED **표시 · 안내 전용** · 자산 폼에 한 줄 안내 | `6c6a99e` |
| **Phase B CLOSEOUT** | SoT §67-4 · TAX-RISK-03/04 · ACCT-DICT-01~06 RESOLVED 표식 · 결정 원장 등재 | `095c188` |
| **DR-B3 (HOLD 해소)** | Phase B-1이 **이미 저장된** 적립계획 행의 잔여분을 계좌유형 등재 여부로 빼 버렸다. 계산 게이트 3곳 제거 · v274 값 복원 · 테스트 6건 추가 | `099d0b8` |
| **DR-B2 ↔ DR-B3** | 결정 원장에 참조 한 항목 추가(기존 문구 삭제 0) | `73a0ec2` |
| **PMD-1** | 계좌구분 안내 문구 `text-xs`(12px) → `text-sm`(14px) | 이 커밋 |
| **PMD-2** | 계좌유형 **기본 추천목록**에서 사전 미등재 3개(토스 · CMA · 채권/현금) 제거 | 이 커밋 |
| **version** | `sw.js` CACHE_NAME · `index.html` appVersionLabel v274 → v275 | 이 커밋 |

### DR-B3 — 이번 구간에서 가장 중요한 사건

Phase B-1 구현이 저장된 적립계획 행의 잔여분을 **계좌유형 등재 여부로 게이트**했다.
그 결과 사전에 없는 `accountType`을 가진 **기존 행**의 계산이 사라졌다 —
합성 실측으로 **결정론 495,891,124 → 209,586,159(-57.74%)** · **MC 납입 2.4억 → 0.96억**이었다.

이런 행은 구조적으로 존재할 수 있다 — `contributionByOwnerAccount`에 정리(prune) 로직이 **0건**이고,
JSON 백업 복원(js/12)과 클라우드 동기화(js/25)가 값을 거르지 않는다.

**PM 결정**: TAX-RISK-04와 DR-B2는 **서로 다른 대상**을 규정한다.

    기존 저장 적립계획   → 계산 결과 보존(게이트 제거)     ← DR-B2
    Risk Share 자동 적용 → 정책 등재 목록만                ← TAX-RISK-04

신규 미등재 계좌유형에 70:30이 붙지 않는 이유는 **계산 게이트가 아니라 진입 경로**다 —
적립계획 행은 `renderTaxAdvantagedAllocationEditor`가 보유 중인 절세계좌 유형에만 만든다.
v274 코드와 같은 입력으로 나란히 돌려 **미등재 · 토스 · CMA · ISA · 연금저축 전 케이스에서
결정론 495,891,124 동일 · MC 절세 scope 완전 동일**을 확인했다. 자세한 내용은 SoT **§67-5**.

### PMD-2 — 추천목록과 사전의 불일치 (이번에 발견하고 고침)

앱은 계좌구분 칸에서 `토스` · `CMA` · `채권/현금`을 **기본 추천**했는데 이 셋은 사전에 없다.
그래서 **앱이 추천한 값을 고르면 곧바로 "사전에 없는 값입니다"라는 안내가 떴다.**

⚠ **실제 추천목록의 출처는 `index.html`의 static datalist가 아니다.**
`refreshAccountTypeDatalist()`(js/06:1062)가 모달을 열 때마다 `list.innerHTML`을 통째로 다시 쓴다 —
출처는 `js/06` `DEFAULT_ACCOUNT_TYPES`다. **index.html만 고치면 화면은 하나도 바뀌지 않는다.**

PM 결정에 따라 **두 곳을 함께** 4개로 줄였다(일반계좌 · ISA · IRP · 연금저축).
**사전을 늘린 것이 아니라 추천을 줄인 것이다** — `ACCOUNT_TYPE_DICTIONARY` · taxClass ·
Risk Share · 세금 정책은 무변경이다. **기존 데이터는 그대로다** —
`collectKnownAccountTypes()`가 자산 · 거래의 계좌명을 먼저 모으므로 이미 `토스`로 저장해 둔
자산은 목록에 계속 나온다(저장값 변경 · migration 0). 회귀: `test/v275-account-type-suggestions.test.js` 7건.

### PMD-1 — 가독성 회귀 (Phase B-2가 만든 것)

B-2가 넣은 안내 문구가 `text-xs`(12px)였다. 이 저장소의 상시 기준은 **14px**이고(이 파일 최상단
Global Readability Policy) `text-xs`는 **저장소 전체에서 그 한 곳뿐**이었다.
`e2e/32`가 못 잡은 이유: 그 검사는 `display:none`과 빈 텍스트를 건너뛰는데, 이 요소는 평소
`hidden`이고 **사용자가 미등재 계좌유형을 입력한 순간에만** 나타난다. 그래서 소스 수준 회귀를 함께 넣었다.

### Phase C 착수 전 READ-ONLY 조사 결과 (2026-09-28 · **구현 0건**)

**없는 것** — `js/` 전체 대소문자 무시 검색 결과 **출현 0회**:
`weightsByYear` · `glide`/`glidePath` · `retirement`/`retirementAge` ·
`withdraw`/`withdrawal`/`withdrawalRate` · `spending` · `decumulation` ·
데이터 필드로서의 `phase`(386건 전부 `Phase` 주석 라벨) · 기간별 allocation ·
세율 · 과세 계산(`taxRate` · 원천징수 · 양도소득 · 배당소득세…).
한국어 「인출 · 은퇴」는 js/21 안전장치 2곳뿐이며 **"이 앱은 적립 단계만 다룬다"는 고지 문장**이다.

**Phase C 설계에 직접 영향을 주는 사실 5가지:**

1. **배분(weight)은 시뮬레이션 내내 상수다.** `weight`는 iteration · month 루프 **밖에서** 한 번
   계산되고, 연 1회 리밸런싱(`m % 12 === 0`)도 **같은 `weight[i]`로** 되돌린다(js/15).
   → Glide Path를 표현할 자리가 없다.
2. **음수 현금흐름이 두 겹으로 막혀 있다.** 엔진 `buildExtraContributionByMonth`는
   `amount <= 0`을 건너뛰고(js/15:99), 어댑터 `validateMonteCarloInput`은 `amt < 0`을 오류로
   본다(js/16). 월별 현금흐름 배열은 **있지만 양수 전용**이다.
3. **기간은 20년 고정이다.** `years = Math.max(...getMilestoneYearOffsets())`(js/19)이고
   `getMilestoneYearOffsets()`는 `[5,10,15,20]` 하드코딩(js/05:646)이다.
   `MILESTONE_YEARS`도 js/15:344에 **따로 하드코딩**돼 있다(같은 값 두 곳). 기간 입력 UI도 퇴직 나이도 없다.
4. **MC는 경로를 저장하지 않는다 — 가장 큰 제약.** js/15는 메모리 절약을 위해 milestone(5/10/15/20년)
   시점의 총액 표본만 남기고 240개월 경로를 버린다. **인출은 복리 기반 자체를 바꾸므로 사후 변환으로
   표현할 수 없다** — js/20(인플레이션) 같은 **순수 후처리 계층으로는 Phase C를 만들 수 없고**
   월 루프 안에 접점이 필요하다. 이 지점이 "기존 MC를 건드리지 않는다"와 충돌하므로 설계 전에 먼저 푼다.
5. **"있을 때만 켜지는 확장"의 검증된 선례가 이미 3개 있다.** `contributionStreams` · `taxScope` ·
   `hooks`는 넘기지 않으면 기존 경로로 폴백하며 **bit-identical**이 회귀로 고정돼 있고,
   `accountScopes`는 **입력이 있을 때만 생기는 출력 필드**다.

**PM 확정 전제**: Phase C 입력 · 설정이 없으면 기존 MC 결과가 **bit-identical**이어야 한다.

### Phase T 선행조건 (해소 전 착수 금지)

활성 CMA(**CMA-2026.2**)의 자산군 레코드는 `expectedReturn` · `volatility` **두 필드뿐**이고
`returnDefinition`은 `"NOT_STATED_IN_SOURCE"`다. `incomeReturn` · `capitalGain` ·
`dividendYield`는 저장소 전체 **0건**이다. 더구나 **PRIMARY(AllianzGI) · BENCHMARK(JPM KRW)
둘 다 `returnUsableForMc: false`**여서 **CMA는 σ만 공급**하고 μ는 Return Key(js/05)에서 온다.
→ **배당 · 이자 · 자본이득 비율을 만들어낼 근거가 없다.** 이 제약이 풀리기 전에는
세율 · 소득수익률 가정을 코드에 넣지 않는다(T0 이전 선행조건).

### 검증 (v275 릴리스 게이트 · 전부 최종 트리 실측)

| 게이트 | 결과 |
| --- | --- |
| Unit | **1037 / 1037 PASS** · fail 0 · skip 0 (v274 1030 → PMD 회귀 7건 신설) |
| ESLint | **PASS**(exit 0) |
| Data Guard | **PASS**(추적 341개 · 사용자 데이터 0) |
| **Release Guard** | **PASS** — CACHE_NAME/appVersionLabel 모두 **v275** · APP_SHELL 32 |
| Risk Regression | **PASS** — v274 스냅샷과 **수치 차이 0건**(`score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192 MDD=-2.662509179 corr=0.9022471287 beta=0.931428547`) |
| MC Regression | **PASS** — `measure-mc.js --json` 출력이 v274와 **바이트 단위 동일** |
| Master | **PASS** — EM=58 · Index=11 · resolution=58 · tickerMaster=16706 (v274 동일) |
| Order Independence · Determinism | **PASS** — 131 / 131(명시 실행) |
| e2e/123 | **9 / 9 PASS**(단독) |
| e2e/108(계좌 목록) | **12 / 12 PASS**(단독 · PMD-2 영향 확인) |
| **Full E2E** | **1320 / 1320 PASS** · 16.0분 · **단독 실행** · 실패 artifact 0 |
| Production Smoke | **PASS** — production **v275** · 앱 자산 29/29 로드(실패 0) · DEFAULT_ACCOUNT_TYPES 4개 · 안내 문구 computed **14px** · 사전 4개 · classify(토스)=UNCLASSIFIED · resolveRemainderRiskShare(토스)={share:0.7, registeredTarget:false} · RISK_SHARE_ELIGIBLE 3개. 콘솔 401은 `r.jina.ai`(기존 종결 항목 RJINA-401-CLOSEOUT)로 v275 회귀가 아니다 |

⚠ 중간에 js/06 주석 한 줄을 고치는 바람에 **먼저 돌던 Full E2E가 최종 트리와 다른 상태를 검사하게 됐다.**
주석이라 동작에는 영향이 없지만 **그 실행 결과를 근거로 쓰지 않고 중단한 뒤 최종 트리로 처음부터 다시
돌렸다**(위 1320/1320이 그 결과다). 검사하지 않은 트리를 PASS로 적지 않는다.

### 다음 세션에게

- **다음은 v275 안정화 → Phase C 상세 READ-ONLY 설계 검토 → PM 승인 → Phase C 구현이다.**
  **Phase C · Phase T를 PM 승인 없이 착수하지 않는다.**
  **[당시 기록 · 이후 갱신]** Phase C는 설계 검토와 PM 승인을 거쳐 **2026-09-29 구현 완료 · CLOSED**됐다(맨 위 절).
  **Phase T는 여전히 NOT STARTED**다.
- ⚠ `js/15` · `js/16`은 **Worker에서도 실려 돈다**(js/17 `importScripts`는 js/05를 싣지 않는다).
  이 두 파일의 **최상위에서 다른 파일의 값을 평가하면 Worker가 죽고 Unit은 잡지 못한다**.
- ⚠ 전체 E2E를 **겹쳐 돌리지 않는다**(단독 16분대). Python으로 테스트 파일을 고치지 않는다.
- ⚠ `text-xs` 등 14px 미만 클래스를 다시 만들지 않는다 — `e2e/32`는 **보이는** 텍스트만 재므로
  평소 숨어 있는 요소는 못 잡는다. 새 안내 요소를 만들면 소스 수준 회귀를 함께 넣는다.
- js/를 고치면 `sw.js` CACHE_NAME과 `index.html` appVersionLabel을 함께 올린다(Release Guard).
- `baseline/` · `data/` 변경 금지 · `freeze-baseline.js`는 PM 승인 없이 실행 금지(`--help`도 덮어쓴다).
- `.claude/launch.json`은 **사용자 로컬 변경이며 절대 커밋하지 않는다**(v275 커밋에도 없다).
- ⚠ **production 스모크에서 스크린샷을 찍지 않는다.** 배포본은 클라우드 동기화로 **실제 사용자
  자산 데이터를 자동으로 불러온다** - v275 스모크에서 실제로 화면에 떴다(즉시 닫았고 수치는
  어디에도 기록하지 않았다). 버전 · 함수 존재 · 자산 로드 성공 여부는 `javascript_tool`로
  **값을 읽지 않고** 확인할 수 있다. 저장소의 사용자 데이터 금지 규칙은 배포본 확인에도 적용된다.
- ⚠ **로컬 · 개발 origin도 production과 똑같이 다룬다.** `localhost`에도 실제 사용자 데이터가
  들어 있다 - Phase C UI 검증(`localhost:8643`)에서 실제로 화면에 떴다(즉시 중단했고 수치는
  기록하지 않았다). 실데이터가 떠 있는 상태에서 **스크린샷 · 영상 · trace · export를 남기지
  않는다.** UI 검증은 합성 · 테스트 데이터(ZZ 접두어)를 먼저 쓰고, 실데이터 화면은 값을 읽지
  않는 확인(존재 여부 · 개수 · 지문)만 한다.

---

## 🏁 v274 FINAL RELEASE — 환헤지 충돌 시 MC 위험가정 제외 · 채권 환헤지 판정 통일 (2026-09-28 · 가장 최신 · **출시 완료**)

> **상태**: **출시 완료 · 실제 미결 0건 · PM 결정 대기 0건 · 운영 조치 0건.**
> **버전 변경**: v273 → **v274**
> **release commit**: `a08b5c4` · **handover commit**: 이 커밋
> **branch**: `main` (origin/main) · **tag**: `v274` (annotated · `a08b5c4`)
> **production**: https://key4125-netizen.github.io/jasan/ (Pages build `a08b5c4` · **built** · error 없음)
> **SoT**: §60-2 정정 · **§66** · **§67** · **§68**(FXC-01~20)
> **PM 결정 원장**: `MM-014-IMPL` · `MM-015-IMPL` · `MM-015-TESTS`
> **Phase A · Phase B — NOT STARTED**(당시 기록 · **둘 다 v275에서 CLOSED**)

### 이번 릴리스가 담은 것

v274는 **MM-014 · MM-015 두 정책의 구현만** 담는다(구현 커밋 `e9fe982` · 릴리스 커밋 `a08b5c4`).
릴리스 커밋은 **version marker 2줄뿐**이다 — `sw.js` `CACHE_NAME`과 `index.html`
`appVersionLabel`. 기능 코드는 릴리스 단계에서 한 줄도 건드리지 않았다.

### MM-014 — 환헤지 CONFLICT는 MC 위험가정에서 제외한다

    CONFLICT
    → appClass = US_EQUITY (기존 호환성 유지)
    → riskFree = true
    → HEDGED σ 미적용 · UNHEDGED σ 미적용 · sigmaAnnual = 0
    → MC_FX_HEDGE_CONFLICT 안내

⚠ **CONFLICT를 UNHEDGED로 해석한 것이 아니다.** 자산군 이름만 호환성을 위해 유지하고 위험가정은
어느 쪽에서도 받지 않는다(σ 13.722309014388456%도 16.63977109253169%도 아니다).
**정상 HEDGED · 정상 UNHEDGED · UNRESOLVED는 전부 예전 그대로다.** 원금 · 적립 · 리밸런싱 ·
상관행렬 참여 · μ(Return Key)도 무변경이다. 분류되지 않은 채권에 이미 쓰던 구조(§47-3)를 재사용했다.

### MM-015 — 채권 환헤지도 상품 단위 해석기 하나가 답한다

    bondPosition.identity.hedgeStatus
    → resolveInstrumentFxHedge 입력원
    → Bond / Risk / MC / Asset Detail 공통 해석

**실측: 경로 불일치 10건 → 0건.** 두 값이 같거나 한쪽만 있으면 확정하고, 어긋나면 CONFLICT다
(`UNCLASSIFIED` + `FX_BOND_HEDGE_CONFLICT` 안내). 원화 채권은 예전처럼 이 판단을 하지 않는다(§58-5).
**저장값은 어느 쪽도 바꾸지 않는다** — migration 0 · Position Identity 무변경.
⚠ §60-2의 "채권 레코드가 언제나 1순위"는 폐기됐다(원문 보존 · §68로 연결).

### 릴리스 게이트 결과 (v274 tree 실측)

| 게이트 | 결과 |
| --- | --- |
| MM-014 focused (Case A~E · 경계 · MC 통합) | **PASS** |
| MM-015 focused (Case A~D · B-2 · D-2 · 원화 경계) | **PASS** |
| Unit | **1011 / 1011 PASS · fail 0** |
| ESLint | **PASS** (error 0) |
| Data Guard | **PASS** (추적 339개 · 사용자 데이터 0) |
| **Release Guard** | **PASS** — CACHE_NAME/appVersionLabel 모두 **v274** · APP_SHELL 32 |
| Risk Regression | **PASS** — v273 기준선과 `diff` **완전 동일** |
| MC Regression | **PASS** — **변경 0건**(사분위 4/4 · μ지문 2종 · σ 0건 · 제외목록 동일) |
| Order Independence | **PASS** |
| Determinism | **PASS** |
| Full E2E | **1319 / 1319 PASS** (15.7분 · **단독 실행** · 실패 artifact 0건) |
| Production Smoke | **PASS** (아래) |

**기준선 보존 실측** — Risk `score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192
MDD=-2.662509179 corr=0.9022471287 beta=0.931428547` · 개별 베타 7종 · Master EM=58 Index=11
resolution=58 tickerMaster=16706 · MC equityOnly 49 / `af875582fc001dc2` · withSyntheticBonds
51 / `a36f5ba2112d4d44` · 사분위 4종 · CMA-2026.2 **전부 v273과 동일**.

### Production Smoke 결과

- Pages build `a08b5c4` · **built** · error 없음
- HTTP 직접 확인: `sw.js` **smart-asset-manager-v274** · `index.html` **v274** ·
  app shell(index · sw · manifest · js 29개) **404 0건**
- 배포본에 이번 코드 존재 확인: `bondRecordHedgeStatusesOf` · `fxHedgeConflictBlocksRiskAssumption` ·
  `MC_FX_HEDGE_CONFLICT` · `FX_BOND_HEDGE_CONFLICT` · `INSTRUMENT_CONFLICT` · units `owns`
- 브라우저: 화면 **v274** · SW **activated** · waiting 없음 ·
  캐시 목록 `smart-asset-manager-v274` **하나만** · app shell 4xx **0건**
- 탭 4개(금융투자현황 · 총자산현황 · 거래내역 · 포트폴리오/자산예측) 정상 ·
  위험 카드 `포트폴리오 위험점수` 한 행 렌더 정상
- **이번 릴리스 핵심 실측(production)** — 합성(ZZ) 객체를 **인자로만** 넘겨 확인했고
  저장 데이터는 읽지도 쓰지도 않았다(전후 자산 수 · 채권 수 · localStorage 키 수 동일):
  · MM-014 원장 UNHEDGED + 사용자 HEDGED → `INSTRUMENT_CONFLICT`(status null) ·
    MC `appClass=US_EQUITY` + `fxHedgeConflict=true` · Risk `instrumentHedgeConflict`
  · MM-014 정상(원장과 일치) → `fxHedgeConflict=false`(기존 동작 그대로)
  · MM-015 레코드 UNHEDGED + 자산 HEDGED → `INSTRUMENT_CONFLICT` · 분류 `UNCLASSIFIED`
  · MM-015 두 값 일치 → `HEDGED` 확정(`source: bondPosition`)
- console error는 `r.jina.ai` 401뿐이다 — 최후순위 공개 프록시가 API 키를 요구해서 나는
  **기존 현상이며 SoT §65-2에서 이미 CLOSED**다. v274가 만든 문제가 아니고, 사용자 본인 Worker
  (`asset-manager-proxy`)는 정상 응답한다. app shell 4xx는 0건이다.

### ⚠ Service Worker 전환 조건 — v272 · v273에서 기록한 사실 그대로다

이번 production smoke는 **구버전 SW가 없는 깨끗한 프로필**에서 했으므로 곧바로 v274가 됐다.
**기존 사용자 기기는 다르다** — v273 SW가 설치된 브라우저에서 배포 직후 열면 화면은 v273이고
새 worker는 `waiting`에 머문다. **origin을 떠났다가 다시 들어오면** activate →
`clients.claim()` → 구버전 캐시 삭제 → v274가 된다. "배포했는데 아직 이전 버전"은 장애가 아니다.

### 다음 세션에게

- **실제 미결 0건 · PM 결정 대기 0건.** 새 backlog를 임의로 열지 않는다.
- **Phase A · Phase B — NOT STARTED.** v274 완료가 다음 단계 착수를 승인하지 않는다.
  **[당시 기록 · 이후 갱신]** 둘 다 PM 지시로 착수해 **v275에서 CLOSED**됐다(맨 위 절 참조).
  다음 작업은 PM이 별도로 결정한다.
- ⚠ `js/15` · `js/16`은 **Worker에서도 실려 돈다**(js/17 `importScripts`는 js/05를 싣지 않는다).
  이 두 파일의 **최상위에서 다른 파일의 값을 평가하면 Worker가 죽고, Unit은 잡지 못한다** -
  이번에 실제로 겪었고 E2E가 잡았다(직전 절 참조). 함수 안에서 `typeof` 가드와 함께 읽는다.
- ⚠ 전체 E2E를 **겹쳐 돌리지 않는다**(단독 15.7분). Python으로 테스트 파일을 고치지 않는다.
- js/를 고치면 `sw.js` CACHE_NAME과 `index.html` appVersionLabel을 함께 올린다(Release Guard).
- `baseline/v262/` 변경 금지 · `freeze-baseline.js`는 PM 승인 없이 실행 금지(`--help`도 덮어쓴다).
- `.claude/launch.json`은 사용자 로컬 변경이다 — blob `2a39711674f3af2df32a46825454020b34599670`.
  v274의 두 커밋에도 포함하지 않았다(확인 완료). `baseline/` · `data/` 변경 0건.

---

## 🔧 MM-014 · MM-015 구현 완료 — 환헤지 충돌은 어느 쪽도 고르지 않는다 (2026-09-28 · 직전 작업 · **v274로 출시됨**)

> **상태**: 구현 · 회귀검증 완료 · **PM 승인 완료** · **배포하지 않았다.**
> **commit**: `e9fe982`(코드 · 테스트 · E2E · 문서 9파일) · 이 커밋(인계장) · **branch** `main`
> **version**: **v273 유지** · version bump 없음 · tag 없음 · deploy 없음
> **Release Guard**: **FAIL** (사유는 아래 "릴리스 상태") · **Phase A · Phase B — NOT STARTED**
> (당시 기록 · **둘 다 v275에서 CLOSED**)

### 무엇을 고쳤나

Phase 0에서 찾고 실측한 두 경로를 PM 결정(ⓐ · ⓑ · ⓙ)에 따라 구현했다.
**공통 원칙은 하나다 — 환헤지 사실이 갈리면 어느 쪽도 자동 채택하지 않는다.**
SoT는 **§68**(FXC-01~20)과 **§60-2 정정**에 기록했고, 결정 기록은
`PM_DECISION_LOG.md`의 `MM-014-IMPL` · `MM-015-IMPL` · `MM-015-TESTS` 3건이다.

### MM-014 — 환헤지 CONFLICT는 MC 위험가정에서 제외한다 (PM 결정 ⓑ)

    CONFLICT
    → appClass = US_EQUITY (기존 호환성 유지)
    → riskFree = true
    → HEDGED σ 미적용
    → UNHEDGED σ 미적용
    → sigmaAnnual = 0
    → MC_FX_HEDGE_CONFLICT 안내

⚠ **CONFLICT를 UNHEDGED로 해석한 것이 아니다.** 자산군 이름만 호환성을 위해 유지하고,
실제 위험가정은 **어느 쪽에서도 받지 않는다**(σ 13.722309014388456%도 16.63977109253169%도 아니다).
원금 · 적립 · 리밸런싱 · 상관행렬 참여는 예전과 똑같고, μ(Return Key)도 건드리지 않았다.
분류되지 않은 채권에 이미 쓰고 있던 구조(§47-3)를 그대로 재사용했다 - 새 제외 프레임워크는 없다.
대상은 **환헤지가 실제로 자산군을 바꿀 수 있는 자산군뿐**이다(미국 주식형) - 국내 주식형 등은
충돌이 있어도 기존 동작 그대로다. **UNRESOLVED(미확인)는 CONFLICT가 아니며 기존 정책 그대로다.**

구현 전에는 충돌이어도 `US_EQUITY`로 계산해 **미확인과 MC 전체 지문이 완전히 같았다**(사실상
환노출 쪽 채택). Risk는 같은 충돌에서 이미 `instrumentHedgeConflict`로 멈추고 있었다 -
이 비대칭을 없앤 것이다.

### MM-015 — 채권 환헤지도 상품 단위 해석기 하나가 답한다 (PM 결정 ⓙ)

    bondPosition.identity.hedgeStatus
    → resolveInstrumentFxHedge 입력원
    → Bond / Risk / MC / Asset Detail 공통 해석

`js/29 resolveBondHedgeStatusDetail`이 자산의 `fxHedgeStatus` 원시값을 보유분 단위로
독립 확정하던 구조를 없앴다. 두 값이 **같거나 한쪽만 있으면** 확정하고, **서로 다르면 CONFLICT**다.
같은 채권(ISIN)의 다른 보유분과 갈려도 CONFLICT다. 반환값의 `source`는 이제 **그 값이 어디에
적혀 있는지의 표시**이며 우선순위가 아니다.

**실측: 경로 불일치 10건 → 0건.**

- 한 보유분만 확인해도 같은 상품의 다른 보유분이 그 사실을 쓴다(예전에는 다른 쪽이 `UNCLASSIFIED`).
- 채권 레코드에만 적어 둔 값도 상품 전체가 쓴다.
- 갈리면 분류하지 않는다(`UNCLASSIFIED` + `FX_BOND_HEDGE_CONFLICT` 안내) - 기존 미확인 처리구조 재사용.
- **원화 채권은 이 판단 자체를 하지 않는다**(§58-5) - 레코드에 값이 있어도 상품 사실로 세지 않는다.
- Risk 베타는 채권에서 항상 `notEquityLike`이므로 이 항목의 영향은 **MC 자산군(σ)에 한정**된다.
- **저장값은 어느 쪽도 바꾸지 않았다** - 삭제 · 정규화 · migration 0건 · Position Identity 무변경.

⚠ **§60-2의 "두 값이 모두 있고 서로 달라도 언제나 1순위(채권 레코드)가 이긴다"는 폐기됐다.**
원문은 취소선으로 보존하고 정정 이력을 §68로 연결했다. 되돌리려면 PM 결정이 필요하다.

해석기 입력만 확장했다 - `resolveSharedInstrumentFact`의 `spec.userOf`가 보유분당 **배열**을
돌려줄 수 있게 했다(환헤지 하나만 사용 · 나머지 6개 상품 사실은 예전과 완전히 같은 경로).
**판정 규칙(§66-3 표) 자체는 바뀌지 않았다.**

### 테스트 정책 변경 (PM 결정 ⓐ 승인)

구 정책을 단언하던 기존 테스트의 **기대값만** 변경했다.
**assertion 삭제 · test skip · 조건부 PASS · 약화 · 충돌 케이스 제거 · regression 범위 축소는 0건이다.**

| 테스트 | 변경 전 → 변경 후 |
| --- | --- |
| `test/v270-bond-hedge-fallback.test.js` D-2-7 | `status`=레코드값 · `source`=`bondPosition` · 분류 HEDGED/UNHEDGED → `status`=`null` · `source`=`INSTRUMENT_CONFLICT` · `conflict`=true · 분류 `UNCLASSIFIED` |
| 같은 파일 D-2(보존) | 분류 `FOREIGN_GOV_UNHEDGED` → `UNCLASSIFIED` (**저장값 보존 단언 2건은 그대로 유지**) |
| `test/step2-bond-instrument-facts.test.js` | `status`=`HEDGED` · `source`=`bondPosition` → 어긋나면 CONFLICT · 같으면 확정 · 한쪽만 있으면 그 값 |
| `e2e/123-sync-bond-diff.spec.js` | `source`=`bondPosition` · 분류 `FOREIGN_GOV_UNHEDGED` → `INSTRUMENT_CONFLICT` · `status`=`null` · `UNCLASSIFIED` (**저장값 보존 단언 유지**) |

함께 **강화**한 것 — D-2-7b 신설("두 값이 같으면 확정한다") · 저장값 보존 단언 추가 ·
신규 `test/mm014-mm015-fx-hedge-conflict.test.js`(19건).
`test/step1-instrument-fx-hedge.test.js` 1-A-5의 `appClass` 기대값은 **변경하지 않았다**
(결정 ⓑ가 자산군 이름을 유지하기로 했으므로 그대로 PASS한다).

### ⚠ Worker `ReferenceError` — 첫 E2E가 잡아낸 실제 결함

첫 Full E2E에서 **MC 관련 spec 16건이 실패**했다(`#mcResultArea` hidden = MC가 전혀 실행되지 않음).

- **원인**: MC는 Web Worker에서 돌고, `js/17-monte-carlo-worker.js`는
  `importScripts('15-monte-carlo-engine.js', '16-monte-carlo-adapter.js')`로 **js/05를 싣지 않는다.**
  그런데 `js/16` **최상위에서** `const FX_HEDGE_SENSITIVE_APP_CLASSES =
  Object.freeze([ASSET_CHARACTERS.US_EQUITY, ...])`를 평가해
  `ReferenceError: ASSET_CHARACTERS is not defined`로 **Worker가 즉시 종료**됐다.
- **Unit 테스트는 이 경로를 재현하지 못한다** — `test/mc-adapter-sandbox.js`는 js/05를 함께 싣는다.
- **수정**: 최상위 평가를 없애고 함수 안에서 `typeof ASSET_CHARACTERS === 'undefined'` 가드와 함께
  읽는다. 이 파일의 다른 함수들이 이미 그렇게 하고 있던 이유가 이것이며 주석으로 명시해 두었다.
- **검증**: Worker 단독 로드(js/15 + js/16만)로 수정 전/후를 재현했다 -
  수정 전 `ReferenceError`, 수정 후 정상 로드 · `runMonthlyPrecisionMC` 존재 확인.
- **실패한 첫 E2E는 중단하고 결과를 폐기**했다(겹쳐 돌리지 않는다). `test-results`를 비우고
  Full E2E를 **처음부터 단독 재실행**해 **1319/1319 PASS**를 받았다.

⚠ **교훈**: `js/16`(그리고 `js/15`)은 **Worker에서도 실려 돈다.** 이 두 파일의 최상위에서
다른 js 파일의 값을 평가하면 Worker가 죽고, **Unit은 그것을 잡지 못한다.** 함수 안에서만 읽는다.

### 검증 결과

| 게이트 | 결과 |
| --- | --- |
| MM-014 focused (Case A~E · 경계 · MC 통합) | **PASS** |
| MM-015 focused (Case A~D · B-2 · D-2 · 원화 경계) | **PASS** |
| Unit | **1011 / 1011 PASS · fail 0** (기존 991 → 신규 19 + 보강 1) |
| ESLint | **PASS** |
| Data Guard | **PASS** (추적 338개 · 사용자 데이터 0) |
| Risk Regression | **PASS** — 기준선과 숫자 전부 동일 |
| MC Regression | **PASS** — **변경 0건** |
| Order Independence | **PASS** — 배열 뒤집어도 모든 답 동일 |
| Determinism | **PASS** — 반복 5회 동일 · 같은 seed MC 동일 |
| Full E2E | **1319 / 1319 PASS** (16.0분 · 단독 실행 · 실패 artifact 0건) |
| **Release Guard** | **FAIL** — 아래 |

**기준선 보존 실측** — Risk `score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192
MDD=-2.662509179 corr=0.9022471287 beta=0.931428547` · 개별 베타 7종 · Master EM=58 Index=11
tickerMaster=16706 · MC equityOnly 49 / `af875582fc001dc2` · withSyntheticBonds 51 /
`a36f5ba2112d4d44` · 사분위 4종 · σ 변경 0건 · 위험 미반영 목록 · CMA-2026.2 **전부 동일**.
기존 기준선 포트폴리오에는 환헤지 충돌이 없으므로 결과가 달라지지 않는다 -
**달라지는 경우는 충돌이 실제로 있을 때 하나뿐**이며 그것이 이 변경의 목적이다.

### 릴리스 상태

    version: v273 유지
    version bump: 없음
    tag: 없음
    deploy: 없음
    Release Guard: FAIL

**FAIL 사유**: `js/01` · `js/16` · `js/29`가 v273 marker 이후 바뀌었는데 `sw.js`의
`CACHE_NAME`이 `smart-asset-manager-v273` 그대로다. cache-first이므로 이 변경은 **기존
사용자에게 전달되지 않는다.** PM이 version bump를 승인하지 않았으므로 **v274로 올리지 않았다** -
Release Guard를 PASS로 만들려고 marker를 건드리거나 게이트를 우회하지 않았다. 코드 결함이 아니다.

### 다음 세션에게

- **Phase A · Phase B — NOT STARTED.** PM 지시 없이 착수하지 않는다.
- **유일한 후속 PM 결정사항: `v273 → v274` version bump 및 release 여부.**
  이 결정 없이는 Release Guard가 통과하지 않고, 변경이 사용자에게 전달되지 않는다.
  bump를 하게 되면 `sw.js` `CACHE_NAME`과 `index.html` `appVersionLabel`을 **함께** 올린다.
- ⚠ `js/15` · `js/16`의 **최상위에서 다른 파일의 값을 평가하지 않는다**(Worker가 죽는다 · 위 참조).
- ⚠ 전체 E2E를 **겹쳐 돌리지 않는다**(단독 16.0분). Python으로 테스트 파일을 고치지 않는다.
- `scripts/closeout/freeze-baseline.js`는 PM 승인 없이 실행하지 않는다(`--help`도 덮어쓴다).
- `.claude/launch.json`은 사용자 로컬 변경이다 — blob `2a39711674f3af2df32a46825454020b34599670`.
  이번 두 커밋에도 포함하지 않았다(확인 완료). `baseline/` · `data/` 변경 0건.

---

## 📋 Phase 0 + 후속 — Code ↔ Policy 정합성 복구 · MM-014 · MM-015 실측 (2026-09-28 · 직전 작업 · **문서 작업 · 출시 아님**)

> **상태**: 문서 정합성 복구 완료 · **코드 변경 0건** · **버전 변경 없음(v273 유지)** · tag 없음 · 배포 없음.
> **commit**: `32de49f`(문서) · 이 커밋(인계장) · **branch** `main`
> **다음 단계**: MM-014 · MM-015 구현이 PM 지시로 승인됨(아래 "다음 세션에게" 참조).
> **Phase A · Phase B는 NOT STARTED.**

### 배경 — 「변경 구현 계획서 v1.3」 Phase 0

PM이 세법 자동화 확장(Phase A/B/C)에 앞서 **현재 코드와 정책문서의 불일치 목록만** 만들라고
지시했다(코드 · 데이터 · 문서 변경 0건). 그 결과 불일치 **20건** · PM 결정 필요 **8건**을 찾았고,
PM이 8건 전부를 결정해 문서에 반영한 것이 이번 세션이다.

### 가장 중요한 발견 — SoT가 2개 릴리스 뒤처져 있었다

`docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md`에서 `v272` **0건** · `v273` **0건** ·
`PM STEP` **0건**이었다(마지막 절이 §65 = v271). `PM_DECISION_LOG.md`의 마지막 항목도
v271 기준이었다. **확정 · 구현 · 출시된 정책이 문서에 없는 상태**로, GOV-03과 CLAUDE.md
PM GOVERNANCE 5항을 지키지 못한 것이다.

그 결과 SoT 원문이 현재 코드와 **정면으로 반대**를 말하는 조항이 4건 있었다 —
PMD-02 전단 · N-10 · PMD-12 · E-01(§54-1) 우선순위. 전부 v273에서 PM 지시로 바뀐 것이며,
**코드가 틀린 것이 아니라 문서가 갱신되지 않은 것**이다.

### 문서에 반영한 것 (commit `32de49f`)

| 문서 | 반영 |
| --- | --- |
| SoT §3 | 현재 기준선(v273 · main)을 맨 앞에 추가 · 아래 항목은 "당시 기록"으로 표시 |
| SoT **§66 신설** | v272 INST-01~07 · v273 INST-10~18 · 판정 규칙표 · 개정 대조표 · 계산 영향 · UI · MM-014/015 실측 기록 |
| SoT **§67 신설** | TAX-RISK-01~04(절세계좌 70:30) · ACCT-DICT-01~06(Account Type Dictionary) · §67-3(소유자 고정값은 범위 외) |
| SoT §32-1 · §32-2 · §33-1 · §54-1 · §55-2 | 정정 표시 5곳 — **원문은 취소선으로 보존**하고 §66-4로 연결 |
| `PM_DECISION_LOG.md` | **11건 등재** — V273-01~05 · GOV-20260928-01/02 · TAX-RISK-01 · ACCT-DICT-01 · MM-014 · MM-015. **기존 30건 무수정** |
| `CLAUDE.md` | CURRENT PRIORITY에 현재 기준 블록 추가(과거 문단은 `[과거 기록]` 표시) · Primary scope 3건 종결 표시 · Bond domain 갱신 · push 브랜치 `origin/master` → **`origin/main`** |

### PM이 확정한 정책 (요약)

- **기준문서** — production **v273** · 릴리스 브랜치 **`main`** 하나.
  `integration/v262-closeout`(마지막 커밋 v263 · main의 조상)과
  `docs/PROJECT_V262_CLOSEOUT_FINAL_PLAN.md`는 **v262 종결 단계의 역사적 기록**이며
  현재 실행 기준문서가 아니다. **브랜치 · 문서 삭제는 하지 않았다.**
- **V273-01** Master ≠ 사용자 확정값 → **CONFLICT**(어느 쪽도 채택 금지). 대상은 공식 Master가
  있는 사실 — 환헤지 · 장기 수익률 기준 · 종목 역할.
- **V273-02** MC N-10 폐기 · **V273-03** 상품 고유 사실 7종의 instrument 단위 공유
  (PMD-02 전단 · PMD-12 마지막 문장 폐기) · **V273-04** STEP 1-D 폐기 ·
  **V273-05** 「종합」 제거.
- **TAX-RISK-01** 절세계좌 70:30 현행 유지 · `Tax Classification ≠ Risk Share` ·
  **미등록 계좌유형에 자동 적용 금지**.
- **ACCT-DICT-01** Account Type Dictionary 도입 방향 승인. **Account Master/ID가 아니다** ·
  자유 입력 유지 · 미등록은 UNCLASSIFIED/UNRESOLVED · 자동 정규화 금지 ·
  **BOND-10 현행 유지**. 코드 구현은 Phase B-2에서 별도 지시.

### MM-014 실측 결과 — 환헤지 CONFLICT일 때 MC가 멈추지 않는다

합성(ZZ) 자산 · 제품 코드 무변경 · seed 20260101 · 2000회 · 20년 · PV0 1억 · 적립 0.

- 활성 CMA(**CMA-2026.2**)에서 `US_EQUITY`(U.S. Large Cap · σ **13.722309014388456%**)와
  `US_EQUITY_HEDGED`(U.S. Large Cap hedged · σ **16.63977109253169%**)는 **둘 다 MAPPED**다.
  연결이 없어 결과가 같아지는 fallback이 **아니다** — 환헤지 전환은 실제로 작동한다.
- 충돌(`masterMismatch` · `holdingConflict`)에서 `resolveInstrumentFxHedge().status`가 null이므로
  `js/16:47`의 `resolved.status !== 'HEDGED'` 분기로 떨어져 **`US_EQUITY`로 계산이 계속된다** —
  미확인 상태와 MC 전체 지문이 **완전히 같다**. 같은 충돌에서 Risk는
  `instrumentHedgeConflict`로 **베타를 산출하지 않는다**(비대칭).
- 분포 실측 — HEDGED 확정: P10 1.0671억 / P50 2.7441억 / P90 7.0048억 / 평균 3.6096억.
  충돌 및 UNHEDGED: P10 1.2612억 / P50 2.7481억 / P90 5.9522억 / 평균 3.3141억.
  **μ지문은 동일**하다(환헤지는 σ만 바꾼다).
- 원장에 `hedgeStatus: HEDGED`로 등재된 항목은 **0건**(UNHEDGED 17건).

### MM-015 실측 결과 — 채권만 상품 단위 해석기를 지나지 않는다

합성 외화 채권 1종(USD 국채)을 두 사람이 보유. `js/29:317`이 자산의 `fxHedgeStatus`
**원시값**을 읽는다(`resolveInstrumentFxHedge` 미경유).

- 한 보유분만 확인해 두면 Risk · MC용 해석은 **양쪽 HEDGED**인데 채권 분류는 **그 보유분만
  분류되고 다른 보유분은 UNCLASSIFIED**다.
- 채권 레코드 `UNHEDGED` + 자산 `HEDGED`이면 두 경로가 **정반대**를 답한다(§60-2 1순위).
- 자산 값이 보유분끼리 충돌하면 상품 해석은 CONFLICT(값 없음)인데 채권 분류는 **각자 자기
  값으로 계산을 계속**해 같은 채권이 두 자산군으로 갈린다.
- σ 차이 — `FOREIGN_GOV_BOND_HEDGED` **3.985382018102107%** ↔
  `FOREIGN_GOV_BOND_UNHEDGED` **9.69232747192174%**(약 2.4배).
- Risk 베타는 채권에서 항상 `notEquityLike`이므로 영향은 **MC 자산군(σ)에 한정**된다.
- `js/29:196~198` 주석은 이미 "환헤지 판정은 `resolveBondHedgeStatusDetail` ·
  **js/01 `resolveInstrumentFxHedge`**가 담당한다"고 적고 있는데 실제로는 호출하지 않는다 —
  주석과 코드가 다르다.

### 검증 (이번 세션 · 문서만 변경)

| 게이트 | 결과 |
| --- | --- |
| Unit | **991 / 991 PASS** |
| ESLint | **PASS** |
| Data Guard | **PASS** |
| Release Guard | **PASS** (v273 일치 · APP_SHELL 32) |
| 종결 대장 정합성 | **PASS** (OPEN 0 · PM 결정 필요 0) |
| Full E2E · Risk/MC harness | **NOT RUN** — 코드 · 테스트 · 데이터 변경 0건이라 결과가 달라질 수 없다 |

### 다음 세션에게

- **MM-014 · MM-015 구현이 PM 지시로 승인됐다**(2026-09-28). 확정 정책은 다음 둘이다.
  ① **MM-014** 환헤지 CONFLICT → **MC 위험가정에서 제외 + 충돌 사실 안내.**
     CONFLICT를 UNHEDGED로도 HEDGED로도 Master 값으로도 바꾸지 않는다.
  ② **MM-015** 채권의 상품 고유 환헤지 사실도 **`resolveInstrumentFxHedge`로 통일.**
     Bond · Risk · MC · Asset Detail이 같은 사실을 다르게 해석하지 않는다.
     `bondPosition.identity.hedgeStatus`는 사실 출처로 쓸 수 있으나 보유분 단위로 독립
     확정해 해석기를 우회하지 않는다 — 값이 갈리면 CONFLICT다(§60-2의 "1순위가 언제나
     이긴다"는 이 결정으로 개정 대상이다).
  새 resolver 체계 · 새 MC 엔진 · 새 분류 체계를 만들지 않는다. 최소 변경이다.
- **Phase A · Phase B는 NOT STARTED.** "구조적으로 필요해 보인다"는 이유로
  Phase B modularization을 함께 하지 않는다 — 필요하면 STOP하고 PM 승인을 받는다.
- 실측 스크립트는 저장소에 넣지 않았다(scratchpad에만 있다). 재현이 필요하면
  `test/mc-adapter-sandbox.js`를 그대로 쓰면 된다 — 실제 js/01~29를 index.html 순서로 싣는다.
- `scripts/closeout/freeze-baseline.js`는 **PM 승인 없이 실행하지 않는다**(§65-4 · `--help`도 덮어쓴다).
- ⚠ 전체 E2E를 **겹쳐 돌리지 않는다**(단독 15.8분). Python으로 테스트 파일을 고치지 않는다.
- `.claude/launch.json`은 사용자 로컬 변경이다 — blob `2a39711674f3af2df32a46825454020b34599670`.
  이번 두 커밋에도 포함하지 않았다(확인 완료).

---

## 🏁 v273 FINAL RELEASE — 상품 고유 사실 Instrument-level 공유 · 충돌 시 임의 선택 금지 (2026-09-28 · 직전 릴리스 · **출시 완료**)

> **상태**: **출시 완료 · 실제 미결 0건 · PM 결정 대기 0건 · 운영 조치 0건.**
> **버전 변경**: v272 → **v273**
> **release commit**: `d474f51` · **handover commit**: 이 커밋
> **branch**: `main` (origin/main) · **tag**: `v273` (annotated · `d474f51`)
> **production**: https://key4125-netizen.github.io/jasan/

### 핵심 — 같은 금융상품이면 상품 고유의 사실은 하나다

같은 상품을 여러 사람이 여러 계좌에서 보유해도 **그 상품 자체에 관한 사실은 하나**로 읽는다.
보유 사실(수량 · 매입단가 · 소유자 · 계좌)과 개인 운용 설정(목표 비중 등)은 예전처럼 각자 독립이다.

| 구분 | 대상 | 적용 범위 |
| --- | --- | --- |
| 상품 고유 사실 | 환헤지 · 시장민감도 기준지수 · 장기 수익률 기준 · 자산 분류(사용자 확정분) · 상품명(티커 있는 상품) · 국내외 · 종목 역할 | **동일 Instrument 전체 공유** |
| 보유 사실 | owner · accountType · quantity · buyPrice · buyRate · 거래내역 · 채권 holding | 보유분별 독립 |
| 개인 운용 설정 | 목표 비중 · 절세계좌 계획 · 적립 설정 · 시나리오 | 소유자별 독립 |

**저장 구조는 바꾸지 않았다.** 읽을 때만 같은 상품의 보유분을 모아 해석한다(read-time resolver) —
localStorage · Excel · 백업 · 동기화 schema 전부 무변경 · migration 0건 · 기존 저장값 보존.

### 판정 규칙 (js/01 `resolveSharedInstrumentFact`)

| 경우 | 결과 |
| --- | --- |
| Master = 사용자 확정값 | RESOLVED |
| Master만 있음 | RESOLVED (Master) |
| 사용자 확정값만 있음 | RESOLVED (그 값 · 같은 상품 전체가 사용) |
| 사용자 확정값끼리 다름 | **CONFLICT** `holdingConflict` · value 없음 |
| **Master ≠ 사용자 확정값** | **CONFLICT** `masterMismatch` · value 없음 |
| 아무것도 없음 | UNRESOLVED (충돌과 구분) |

**임의 선택 금지가 최종 원칙이다.** 공식 자료가 사용자의 확인을 조용히 덮어쓰지도, 사용자 값이
공식 자료를 조용히 이기지도 않는다. 저장값은 양쪽 다 그대로 남아 화면에 보이고, 하나로 맞추면
즉시 정상 계산으로 돌아온다. 이 규칙은 해석기 한 곳에 있어 위 7개 상품 사실 전부에 같이 적용된다.

⚠ **이것은 v272까지의 "사용자 확정이 1순위"(E-01 · §55)를 PM 지시로 바꾼 것이다.**
되돌리려면 PM 결정이 필요하다 - 임의로 예전 동작으로 되돌리지 않는다.

### 함께 고친 것

- **MC N-10 폐기** — 같은 종목이라도 수익률 기준이 다르면 **서로 다른 instrument로 나눠** 각자의
  수익률로 계산하던 규칙을 없앴다. 상품은 하나이므로 나누지 않고, 확정할 수 없으면 확인을 요청한다.
  실측: 분리 2개(μ 4.5% / 7%) → **1개**(μ 0% · 임의 선택 없음) · 보유 금액 손실 0.
- **Master 자동 채택 2곳 차단** — ① 수익률 기준이 충돌할 때 「수익률 관리」 종목 기준이 그대로
  쓰이고 있었다. ② Risk 기준지수 판정이 환헤지 충돌에도 원장 `hedgeStatus`로 정렬 · 환산을 정하고
  있었다. 둘 다 E2E가 잡아냈고 차단했다.
- **베타 미산출 사유 안내 3종 추가** — `holdingConflict` · `instrumentIndexConflict` ·
  `instrumentHedgeConflict`. 예전에는 "비교할 기준 지수가 확정되지 않았습니다"라는 일반 문구만 나와
  무엇을 고쳐야 하는지 알 수 없었다(v272가 만든 경로인데 문구 표에 넣지 않았다).
- **effective value 충돌 검출** — 예전에는 직접 입력한 값끼리만 비교해서, 한쪽만 고르고 다른 쪽이
  공식 자료를 따르면 실제 해석이 갈리는데도 경고가 없었다. 이제 앱이 실제로 쓰는 값으로 비교한다.
- **티커 없는 자산의 이름 병합 방지** — `NAME:이름`만으로 묶어 같은 이름의 원화 채권과 달러 채권이
  하나로 합쳐졌다(실측). 티커가 없을 때만 통화를 식별자에 넣었다. 티커가 있으면 통화가 달라도 하나다.
- **STEP 1-D 폐기** — 자산 상세에서 고른 값을 보유 단위로만 적던 것을 상품 단위로 되돌렸다.
  js/08의 원래 설계 주석("이 상품이 무엇을 따라가는가는 하나이기 때문이다")으로 복귀한 것이다.

### 화면

- 위험 카드 점수 문구가 모바일에서 두 줄로 나뉘던 것을 **한 행**으로 고쳤다.
  이름과 점수를 한 span으로 합치고(`#portfolioRiskScoreLine`), 모바일 글자를 14px로 두고,
  `min-[375px]:whitespace-nowrap`으로 375px 이상에서만 한 행을 강제한다.
- **사용자 지시로 이름에서 「종합」을 뺐다** → `포트폴리오 위험점수`.
  카드 헤더와 위험 알림 팝업 두 곳에 같이 적용했다(같은 점수를 다르게 부르지 않는다).
  성격이 다른 문장 `포트폴리오 종합 위험점수 계산 불가 (데이터 부족)`는 그대로 두었다.
- 실측 — 375px **1행**(여유 11px) · 390px 1행 · 1440px 1행 · **320px는 예전처럼 2줄**
  (폭 232px vs 필요 276px - 어떤 조합으로도 들어가지 않는다) · 가로 스크롤 0.
  320px에서 `whitespace-nowrap`을 무조건 걸었더니 9px 넘침이 생겨(e2e/33이 검출) 조건부로 바꿨다.
- 자간 · 간격 · 아이콘은 **원래대로**다. 「종합」 제거 전에는 `tracking-tighter` · `gap-0.5` ·
  아이콘 12px까지 좁혀야 겨우 들어갔는데(여유 2px), 제거 후 전부 되돌렸다.

### 계산 무변경 (v272 승인 기준선과 완전 일치)

Risk: `score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192 MDD=-2.662509179
corr=0.9022471287 beta=0.931428547` · 개별 베타 7종 동일
MC: equityOnly 49 / `af875582fc001dc2` · withSyntheticBonds 51 / `a36f5ba2112d4d44` ·
사분위 전부 **0.00%** · σ 변경 0건 · errors=[]

**계산이 달라지는 경우는 하나뿐** — 같은 상품에 서로 다른 사실이 적혀 있을 때, 예전에는 임의의
한쪽을 쓰던 것이 이제 "확인 필요"가 된다. 임의값 제거이며 의도된 변화다.

### 릴리스 게이트 결과

| 게이트 | 결과 |
| --- | --- |
| Unit | **991 / 991 PASS** |
| Full E2E | **1319 / 1319 PASS** (15.8분 · 실패 0 · 단독 실행) |
| ESLint · Data Guard · Secret Scan | **PASS** |
| Release Guard | **PASS** (v273 marker · APP_SHELL 32) |
| Risk · MC Regression | **PASS** (위) |
| Production Smoke | **PASS** (아래) |

### Production Smoke 결과

- Pages build `d474f51` · **built** · error 없음
- HTTP 직접 확인: `sw.js` **smart-asset-manager-v273** · `index.html` **v273** · app shell 404 **0건**
- 화면 **v273** · 캐시 목록 `smart-asset-manager-v273` **하나만** · SW activated · waiting 없음
- 375px에서 **`🔴 포트폴리오 위험점수 70/100 [위험]` 한 행**(여유 19px · 잘림 없음 · 가로 스크롤 없음)
- 탭 4개 · 거래 폼 · 데이터 관리 팝업 정상
- 이번 릴리스 핵심 실측 — 한 사람만 확인해도 두 보유분 모두 `HEDGED/userOverride` /
  원장과 어긋나면 `INSTRUMENT_CONFLICT`(양쪽 값 보존) · Risk `instrumentHedgeConflict`
- 합성(ZZ) 데이터는 검증 후 전부 정리(저장본 0건)

### ⚠ Service Worker 전환 조건 — v272에서 기록한 사실 그대로다

v272 SW가 설치된 브라우저에서 v273 배포 직후 열면 **화면은 v272 그대로**이고 새 worker는
`waiting`에 머문다. **origin을 떠났다가 다시 들어오면** activate → `clients.claim()` →
구버전 캐시 삭제 → v273이 된다(이번에도 동일하게 재현 · 약 40초 이탈 후 복귀로 확인).
"배포했는데 아직 이전 버전"은 장애가 아니다. 상세는 아래 v272 절을 본다.

### 다음 세션에게

- 실제 미결 0건 · PM 결정 대기 0건. 새 backlog를 임의로 열지 않는다.
- `.claude/launch.json`은 사용자 로컬 변경이다. blob `2a39711674f3af2df32a46825454020b34599670` ·
  mtime `2026-09-08 22:35:15`. **수정 · 복원 · 삭제 · checkout · commit 모두 금지.**
  v273 두 커밋에도 포함하지 않았다(확인 완료).
- `baseline/v262/` 변경 금지 · freeze-baseline 실행 금지(§65-4 — `--help`도 실제로 덮어쓴다).
- js/를 고치면 `sw.js` CACHE_NAME과 `index.html` appVersionLabel을 함께 올린다(Release Guard).
- ⚠ **전체 E2E를 겹쳐 돌리지 않는다.** 이번에 두 실행이 15분간 겹쳐 24.6분/15건 · 22.4분/11건이
  나왔고, 그중 7건은 부하가 아니라 **실제 회귀**였다(이름 단언). 겹치면 진짜 회귀가 묻힌다.
  단독 실행은 15.8분 · 실패 0이다.
- ⚠ Python으로 이 저장소의 테스트 파일을 고치지 않는다. 이모지가 든 파일에서 `UnicodeEncodeError`가
  나면 **쓰기 도중 파일이 0바이트로 잘린다**(e2e/111에서 실제 발생 · HEAD에서 복구했다). Node를 쓴다.

---

## 🏁 v272 FINAL RELEASE — 상품 기준정보 구조 정리(FX Hedge · Bond) · 전체 통합검증 (2026-09-27 · 직전 릴리스 · **출시 완료**)

> **상태**: **출시 완료 · 실제 미결 0건 · PM 결정 대기 0건 · 운영 조치 0건.**
> **버전 변경**: v271 → **v272**
> **release commit**: `8cad774` · **handover commit**: 이 커밋
> **branch**: `main` (origin/main)
> **production**: https://key4125-netizen.github.io/jasan/ · **tag**: `v272` (annotated · `8cad774`)
> **SoT**: `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§44-16-1**(D-4 해소) · 기존 §55 · §58-5 · §65
> **PM 결정 원장**: 이번 릴리스에서 추가된 결정 0건

### 무엇이 바뀌었나 (STEP 1~3)

| STEP | 문제 | 처리 |
| --- | --- | --- |
| 1 | 같은 종목인데 화면마다 다른 근거를 봤다 — 위험분석은 원장(Exposure Master)+사용자 확정을 보는데 Monte Carlo는 사용자 값만 봤다 | 공통 판정 `resolveInstrumentFxHedge` 한 곳으로 통일(우선순위 정책 자체는 무변경) |
| 1 | 같은 종목의 보유분마다 다른 환헤지가 적혀 있어도 아무도 알려주지 않았다 | `fxHedgeConflictFor` — 앱이 고르지 않고 알린다 |
| 1 | 원화 채권에 환헤지를 물었다 | `fxHedgeChoiceStateOf` 채권 게이트 — 원화 채권은 묻지 않는다(§58-5) |
| 2 | 같은 ISIN의 발행조건을 **먼저 만난 레코드**로 정했다(배열 순서가 답) | `resolveBondInstrumentFacts` — 보유분 전부를 보고, 갈리면 채우지 않고 무엇이 다른지 말한다 |
| 2 | `findBondMasterByIsin` 등 first-found 경로 4곳 | 전부 제거(참조 0건) |
| 3 | **BUG-3 (HIGH)** 사용자가 확정한 `fxHedgeStatus` · `marketBetaIndexOverride`가 `persistAssets` 저장 목록에 없어 새로고침 한 번에 사라졌다 | 저장 목록에 추가 — 두 값은 MC 자산군(σ 13.72↔16.64)과 Risk 기준지수를 실제로 바꾼다 |
| 3 | **BUG-1** Risk가 같은 티커를 합칠 때 먼저 만난 보유분으로 기준 지수를 정했다 | `resolveAcrossHoldings` — 하나의 답일 때만 쓰고, 갈리면 `UNRESOLVED/holdingConflict` |
| 3 | **BUG-2** 수익률 기준 추천도 같은 순서 의존 | 지정이 하나로 모일 때만 추천(PMD-02) |

### 계산 무변경 (v271 승인 기준선과 완전 일치)

Risk: `score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192 MDD=-2.662509179
corr=0.9022471287 beta=0.931428547` · 개별 베타 7종 동일
MC: equityOnly 49 / `af875582fc001dc2` · withSyntheticBonds 51 / `a36f5ba2112d4d44` ·
P10/P50/P90/Mean 전부 **0.00%** · σ 변경 0건 · errors=[]

**계산이 달라지는 지점은 단 하나** — 같은 티커 보유분들의 기준지수 지정이 서로 갈릴 때, 예전에는
배열 순서로 정해진 값을 쓰던 것이 이제 UNRESOLVED가 된다. 임의값 제거이며 의도된 변화다.

### 릴리스 게이트 결과 (v272 tree 실측)

| 게이트 | 결과 |
| --- | --- |
| Unit | **967 / 967 PASS · fail 0** |
| Full E2E | **1315 / 1315 PASS · fail 0** (17.8분 · 타임아웃 0) |
| ESLint | **PASS** (error 0) |
| Data Guard | **PASS** (stage 24개 · 추적 336개) |
| Secret Scan | **PASS** (변경·신규 전체에 secret 0건) |
| Release Guard | **PASS** (bump 전 FAIL → bump 후 PASS) |
| Risk Regression | **PASS** — v271 baseline과 숫자 하나까지 동일 |
| MC Regression | **PASS** — 사분위 전부 0.00% · μ지문 2종 동일 |
| Production Smoke | **PASS** (아래 · 단 MC 수치 산출은 production 미실행) |

### Production Smoke 결과 (https://key4125-netizen.github.io/jasan/)

- Pages build `8cad774` · status **built** · error 없음 (Pages source = `main` 루트 · legacy)
- HTTP 직접 확인: `sw.js` **smart-asset-manager-v272** · `index.html` **v272** ·
  app shell(index · sw · manifest · js 28개 · usdkrw-h10) **404 0건**
- 배포본에 STEP 1~3 코드 존재 확인: `resolveInstrumentFxHedge` · `resolveBondInstrumentFacts` ·
  `resolveAcrossHoldings`(3곳) · `twinKeys` · `fxHedgeStatus: a.fxHedgeStatus`
- 화면 v272 · 탭 4개 각자 패널만 표시 · 자산 상세(환헤지 UI) · 거래 폼 채권 ISIN 자동채움
  (만기 2030-12-01 · 쿠폰 3.5 · 국채) · 채권 위험 카드 · 데이터 관리 팝업 정상
- Risk 실행 성공 · **배열 뒤집기 후 결과 동일**(BUG-1) · baseline 7종목 벤치마크 판정이
  로컬 회귀와 동일(005930/069500/237370/278530 → KOSPI · AAPL/360750/SCHD → SP500 · 전부 RESOLVED)
- 저장 → 새로고침 왕복에서 `HEDGED`/`KOSPI` 유지 · 해석 `HEDGED/userOverride` conflict 표시(BUG-3)
- **Monte Carlo 수치 산출은 production에서 수행하지 않았다.** 합성 포트폴리오에 목표 비중이 없어
  앱이 정책대로 거부했다("자산 비중 합계가 100%가 되지 않아 계산하지 못했습니다" — **정상 동작**).
  목표 비중을 억지로 만들지 않았다. MC 수치는 로컬 회귀(0.00%)와 E2E MC spec이 담당한다.
- console error: **r.jina.ai 401 다수**(요청 18건) — `CORS_PROXIES` 최후순위 공개 프록시가 API 키를
  요구해서 나는 기존 현상이며 **SoT §65-2에서 이미 CLOSED**다. 사용자 본인 Worker
  (`asset-manager-proxy`)는 29건 호출되어 정상이고 "환율 갱신 완료 · 시세 3건 갱신"이 실제로 떴다.
  **v272가 만든 문제가 아니다**(v272는 시세/프록시 코드를 건드리지 않았다).
- 합성(ZZ) 데이터는 검증 후 전부 정리했다(자산 0 · 거래 0 · 채권 0).

### ⚠ Service Worker 전환 조건 — 실측으로 확인한 사실 (다음 릴리스에서도 같다)

v272 배포 직후, **v271 SW가 이미 설치된 브라우저**에서 다음을 실측했다.

1. 앱을 열면 v272 sw.js가 내려와 **설치되고 `smart-asset-manager-v272` 캐시(APP_SHELL 32개)가
   만들어진다.** 그러나 새 worker는 `waiting` 상태에 머물고, 그 세션 동안 화면은 **v271 그대로**다.
2. 같은 탭에서 새로고침을 반복해도(30초 이상 대기 포함) `waiting`이 풀리지 않았다.
3. **그 origin의 페이지를 떠났다가(다른 사이트로 이동 약 45초) 다시 열면** 새 worker가 activate되어
   `clients.claim()` + 구버전 캐시 삭제가 실행되고, 화면이 **v272**가 되며
   캐시 목록이 `smart-asset-manager-v272` **하나만** 남는다(실측 확인).

즉 **전환은 정상 동작하되 즉시가 아니다** — sw.js에 `skipWaiting()`이 있어도, 앱 페이지가 열려 있는
동안에는 넘어가지 않았다. 사용자 입장에서는 "이번에 열었을 때는 이전 버전, 앱을 닫았다가 다시 열면
새 버전"이다. v271 릴리스 때의 production smoke는 **구버전 SW가 없는 깨끗한 프로필**에서 했기 때문에
이 경로를 지나지 않았다 — 이번에 처음 실측했다.

- **실패로 판정하지 않았다**: PM 지시 §8·§14가 정한 기준(새 SW 등록 → cache v272 → 새로 열린 페이지
  v272 → asset 정상) 네 가지를 모두 충족한다.
- **다음 릴리스에서 주의**: "배포 직후 같은 탭에서 새 버전이 안 보인다"는 것은 장애가 아니다.
  확인하려면 해당 origin을 떠났다가 다시 열어야 한다.
- 이 동작을 바꾸려면(예: 새 버전 알림 후 즉시 전환) `sw.js`에 message 핸들러를 넣는 등의 **제품 결정**이
  필요하다. 현재 sw.js에는 message 핸들러가 없다(실측). **임의로 만들지 않았다.**

### 다음 세션에게

- 실제 미결 0건 · PM 결정 대기 0건. 새 backlog를 임의로 열지 않는다.
- `.claude/launch.json`은 사용자 로컬 변경이다. blob `2a39711674f3af2df32a46825454020b34599670` ·
  mtime `2026-09-08 22:35:15`. **수정 · 복원 · 삭제 · checkout · commit 모두 금지.**
  v272 commit에도 포함하지 않았다(확인 완료).
- `baseline/v262/` 변경 금지 · freeze-baseline 실행 금지(§65-4 — `--help`도 실제로 파일을 덮어쓴다).
- 다음에 js/를 고치면 반드시 `sw.js` CACHE_NAME과 `index.html` appVersionLabel을 함께 올린다.
  Release Guard가 이것을 잡는다(v272에서 실제로 FAIL → PASS 전이를 확인했다).

---

## 🏁 v271 FINAL RELEASE — v270 운영본 전수 통합 테스트 발견사항 전건 종결 (2026-09-27 · 직전 릴리스 · **출시 완료**)

> **상태**: **출시 완료 · 실제 미결 0건 · PM 결정 대기 0건 · 운영 조치 미실시 0건.**
> (2026-09-27 PM 최종 종결 — KIS Token · r.jina.ai · P-9 전부 CLOSED · SoT **§65**)
> **버전 변경**: v270 → **v271**
> **release commit**: `26113e9` · **handover commit**: 이 커밋
> **branch**: `main` (origin/main · master 브랜치는 만들지 않았다)
> **production**: https://key4125-netizen.github.io/jasan/ · **tag**: `v271` (annotated)
> **SoT**: `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§63 · §64**
> **PM 결정 원장**: `docs/closeout/PM_DECISION_LOG.md` (ISSUE-C · ISSUE-E · ISSUE-D · ISSUE-F 4건 추가)

### 이번 릴리스에서 종결한 것

| 항목 | 내용 | 처리 |
| --- | --- | --- |
| ISSUE-A | 팝업 28개 중 둘만 배경 클릭으로 닫히지 않았다(수익률 관리 · CMA 추천) | 구현 — 다른 24개와 같은 패턴만 추가 |
| ISSUE-B | "환노출이 있는가"와 "고를 수 있는 환헤지형이 실재하는가"가 한 조건에 묶여 정반대 문제가 동시에 났다 | 구현 — 두 축으로 분리 |
| ISSUE-C | IVV · VTI Return Key 기준 | **PM 결정 · 현행 유지** |
| ISSUE-D | 혼합형 상품이 이름 속 지수 브랜드에 걸려 미국주식 100% 가정을 받았다 | 구현 — §Phase 45 혼합 규칙을 빠진 한 단계에도 적용 |
| ISSUE-E | MIXED 상품 Market Risk Benchmark 기준 지수 | **PM 결정 · 현행 유지** |
| ISSUE-F | 과매도 검증이 "저장하는 거래가 매도일 때"만 돌아, 매수 수량을 줄이면 안내 없이 저장되고 계산이 조용히 잘라냈다 | 구현 — 같은 규칙을 매수 수정 경로에도 적용 |
| D-8 | 되돌릴 수 없는 초기화가 끝났는데도 「데이터 관리」 팝업이 남았다 | 구현 — 실제 성공했을 때만 닫는다 |
| e2e/114 F-7 | `page.evaluate: Resulting promise was garbage collected` | **원인 규명 후 코드 수정 없이 CLOSED**(아래) |

### ISSUE-B — 환노출 판정과 환헤지 선택 제공의 분리 (핵심)

한 조건에 두 질문이 묶여 있어 정반대 방향의 문제가 동시에 났다.

- **해외 거래소 직접 상장**(SCHD · QQQM · SPY · VOO · AAPL 등)은 달러로 사서 달러로 보유하므로
  같은 종목의 환헤지형이 **없는데도** 선택지가 떴고, 잘못 고르면 MC 자산군이 US_EQUITY_HEDGED로
  바뀌어 σ가 13.72 → 16.64로 **실제로 달라졌다**. → 이제 묻지 않고 「환노출」이라고 표시만 한다.
- 반대로 **국내 상장 해외 ETF**(133690 등)는 원장에 없고 공식 종목마스터가 "KOSPI 상장 ETF"까지만
  말해 주어, 사용자가 '국내'로 저장하면 환노출이 없다고 판정돼 선택지가 **사라졌다**. → 환노출 판정에
  "이미 승인된 자산 성격"을 읽는 단계(③-2)를 넣어 자산 성격 · Return Key와 같은 근거로 묶었다.

새 키워드 · 새 추정 규칙 없음. 이미 저장된 환헤지 값은 자동으로 고치지 않고, 값이 있으면 칸을 그대로
보여 주어 사용자가 직접 되돌릴 수 있게 했다.

관련 함수(js/01): `fxExposureStateOf` · `fxHedgeChoiceStateOf` · `fxExposureNoticeFor` ·
`FX_EXPOSED_ASSET_CHARACTERS`. **이 판정은 표시 조건 전용이라 계산 경로에서 호출되지 않는다**
(소스 스캔 테스트로 고정 — `test/fx-hedge-choice-scope.test.js`).

### e2e/114 F-7 최종 처리 — Playwright/CDP promise lifecycle 현상 · 코드 수정 없이 CLOSED

PM 결정 C안(원인 규명 우선) → 규명 완료 → **A안 채택(무수정 CLOSED)**.

확인된 사실:
1. 실패 회차에서도 `page.evaluate` 내부 함수는 **마지막 단계까지 실행**됐다(진행표시 `modal`).
2. 관련 비동기 호출 6건이 모두 정상 settle했다(각 4~6ms).
3. 실패 회차 소요 79~88ms = 성공 회차 80~101ms — **멈춘 것이 아니다**.
4. page crash 0 · pageerror 0 · 실패 직후 되읽기 evaluate 성공(실행 컨텍스트 살아 있음) →
   페이지 lifecycle 문제 아님.
5. 제품 코드 경로는 `fetchWithTimeout`(AbortController+12초) · `Promise.any` · try/catch로
   **settle하지 않을 수 있는 await가 없다**.
6. 하네스 왕복 타이밍을 넣고 뺄 때만 재현률이 0% ↔ 25~35%로 변했다(제품 호출은 전 변이 동일).
7. 강제 GC(CDP HeapProfiler.collectGarbage 연속)만으로는 재현되지 않았다(0/12).
8. 원문 그대로의 반복 스트레스는 실패 0(48회 · 96회@12 worker · 24회×2 = 192회).

분류: **Playwright/CDP promise lifecycle 현상**. 제품 코드 결함 · 테스트 assertion 결함 ·
페이지 lifecycle 문제는 확인되지 않았다. **V8 inspector 내부의 정확한 GC trigger는 직접 증명
불가 → 세부 메커니즘은 미확정으로 남긴다.**

금지사항(재발 시에도 동일): e2e/114 코드 구조 변경 · `page.evaluate` 구조 변경 · assertion
변경/약화/삭제 · `retries` 추가 · timeout 확대 우회 · test skip · Playwright 설정 변경 ·
오류를 숨기는 예외처리.

### 릴리스 게이트 결과 (모두 현재 tree 기준 실측)

| 게이트 | 결과 |
| --- | --- |
| Unit | **928 / 928 PASS · fail 0** |
| Full E2E | **1302 / 1302 PASS · fail 0** (16.3분) |
| ESLint | **PASS** (error 0) |
| Data Guard | **PASS** (추적 311개 · 사용자 데이터 파일 없음) |
| Secret Scan | **PASS** (변경·신규 32개 파일에 실제 secret 값 0건) |
| Risk Regression | **PASS** — v270 승인 baseline과 숫자 하나까지 동일 |
| MC Regression | **PASS** — 사분위 전부 0.00% · μ지문 동일 · σ 변경 0건 · errors=[] |
| Excel | **PASS** (e2e/128 · e2e/20 · e2e/117 포함) |
| Backup/Restore | **PASS** (e2e/117 · e2e/25 · e2e/115 포함) |
| Sync (Bond 포함 · D-3 · D-6 유지) | **PASS** (동기화 관련 123건 통과) |
| Data Integrity | **PASS** (e2e/47 · e2e/117) |
| Release Guard | **PASS** (v271 marker · APP_SHELL 32) |
| Production Smoke | **PASS**(단, Monte Carlo 수치 산출은 production 미실행 — 아래) |

Risk baseline(불변): `score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192
MDD=-2.662509179 corr=0.9022471287 beta=0.931428547`
MC μ지문(불변): `af875582fc001dc2` / `a36f5ba2112d4d44`

### Production Smoke 결과 (https://key4125-netizen.github.io/jasan/)

- 화면 버전 **v271** · `sw.js` CACHE_NAME **smart-asset-manager-v271** (HTTP 직접 확인 + 화면 확인)
- Service Worker **activated** · scope `/jasan/` · **캐시 목록에 `smart-asset-manager-v271` 하나뿐**
  (구버전 캐시 없음). 사용자 기기의 v270 → v271 전환은 `sw.js` install의 `skipWaiting()`과
  activate의 "CACHE_NAME이 다른 캐시 전부 삭제"가 담당한다(sw.js:677~684).
- app shell: index + js 29개 + `data/fx/usdkrw-h10.json` 전부 200 · 404 0건
- 외부 라이브러리 4종 로드 정상(Chart.js · lucide · XLSX · Tailwind)
- 탭 4개 전환 정상 · 자산등록 팝업 · 거래등록 팝업 열림/닫힘 정상 · 데이터 관리 팝업 정상 ·
  동기화 설정 팝업 정상(미연결 상태 확인만 — **비밀번호 입력하지 않음**)
- Risk: `computeAdvancedRiskMetrics()` 실제 실행 성공(holdings 4 · beta 4건 산출)
- ISSUE-A: 수익률 관리 · CMA 추천 두 팝업 모두 **배경 클릭 → 닫힘 / 내부 클릭 → 유지** 확인
- ISSUE-B: `FX_EXPOSED_ASSET_CHARACTERS` 4종 · SCHD/AAPL → `선택제공=false · FOREIGN_DIRECT_LISTING` ·
  국내상장 해외ETF → `선택제공=true · KR_LISTED_FX_EXPOSED` · 순수국내 → `NO_FX_EXPOSURE` 확인
- ISSUE-D: 혼합형 이름 → `UNRESOLVED` · 순수 지수 이름 → `S&P500/nameKeyword` 확인
- ISSUE-F: `findOversellAfterTransactionEdit` 배포본에 존재 확인
- **Monte Carlo 수치 산출은 production에서 수행하지 않았다.** 새 브라우저 프로필에는 수익률 기준이
  설정돼 있지 않아 앱이 정책대로 실행을 거부했고(안내 문구 정상 출력), 억지로 설정을 만들지 않았다.
  MC 수치는 로컬 회귀(0.00% · μ지문 동일)와 전체 E2E의 MC spec에서 확인했다.
- console error: **r.jina.ai 401 다수**. 이것은 `CORS_PROXIES`의 **6번째(최후순위) 공개 프록시**가
  이제 API 키를 요구해서 나는 것이다 — 사용자 본인 Worker(`asset-manager-proxy`)는 **200 정상**이고
  매크로 지표(VIX · 환율 · 미 10년물 · 금 · 달러인덱스)가 실제 값으로 표시된다. js/01의 기존 주석이
  "정책이 바뀔 수 있고 실패해도 경쟁 구조상 다른 소스가 이어받는다"고 이미 적어 둔 상황이며,
  **v271이 만든 문제가 아니다**(v271은 시세/프록시 코드를 건드리지 않았다).
- KIS 프록시 경로 — v271 릴리스 smoke에서는 확인하지 않았으나, **2026-09-27 종결 조사에서**
  production 공개 route 1건을 실제 호출해 **정상 동작을 확인**했다(반환값은 시세 · 밸류에이션 지표뿐).

### 운영 조치 — 0건 (2026-09-27 CLOSED)

> **[해소됨 → SoT §65-1]** v270부터 이어지던 **KIS Proxy Access Token 교체**는 PM 최종 결정
> (2026-09-27)으로 **교체하지 않는다 · CLOSED**가 됐다. 아래 원문은 그때의 기록이다.

- ~~**KIS Proxy Access Token 교체** — Cloudflare 대시보드에서 수행한다. v270 종결 때부터 이어지는
  운영 항목이며 이번 릴리스 코드 변경과 섞지 않았다.~~

**최종 결정 요약** — KIS Proxy Access Token: **현재 근거상 교체 불필요. 운영 미결사항 CLOSED.**
향후 재검토 조건은 SoT **§62-8 · §62-14 ⑦**에 명시돼 있다.

규명된 사실(전문은 SoT §62-14 · 결정은 §65-1)

- 이 값은 **공개 proxy 접근용 helper token**이며 실제 KIS APP KEY · APP SECRET이 아니다
  (그 둘은 Cloudflare Worker 환경에만 있다).
- `js/01-core-state.js`를 건드린 커밋 53개 전수 확인 — 값이 **2026-08-27 도입 이래 바뀐 적이 없다**
  (해시와 길이로만 비교 · 명칭만 `KIS_CLIENT_SHARED_SECRET` → `KIS_PROXY_ACCESS_TOKEN`).
  따라서 "이전 값"과 "현재 값"이 같고, 이력뿐 아니라 **현재 배포본에도 그대로 있다**(§62 D안).
- Worker route는 **공개 시장정보 5개뿐**이다. 자산 · 수량 · 계좌 · 잔고 · 주문 · 거래내역 ·
  개인정보 route는 없다(코드 실측 + production 실제 호출 확인).
- **노출 사고 · 남용 · 정책 변경 증거 없음**(근거 확인 불가). 성격은 예방적 운영 위생 권고였다.
- 새 값으로 바꿔도 정적 앱에 똑같이 공개되므로 **보안 이득이 없고**, Cloudflare 값만 바꾸면
  배포본이 소스 기본값을 써서 **KIS 조회가 401로 중단**된다(§61-2에서 실제로 겪은 상태).
- **하지 않는 것**: Cloudflare 토큰 변경 · 새 토큰 생성 · 실제 토큰 출력/복사/기록 · 인증체계 변경.
  실제 토큰 값은 이 인계장에도 적지 않는다.

### r.jina.ai 401 — 현행 유지 (2026-09-27 CLOSED · SoT §65-2)

- 401의 정체는 r.jina.ai가 **익명 요청을 호출 환경의 IP 평판으로 차단**한 것이다. 제품이 익명
  티어를 없앤 것이 아니며, **서로 다른 두 네트워크에서 같은 401**이 재현됐다.
- 앱은 `Promise.any` 동시 경쟁이라 1순위 own-worker가 먼저 200으로 응답해 값을 채택한다.
  r.jina.ai는 `CORS_PROXIES` 6개 중 **최후순위**이고 **기능 · 데이터 · 계산 영향 없음**이다.
- PM 결정 **A안(현행 유지 · 코드 변경 없음)**. 제거 · API Key 추가 · proxy/fallback 구조 변경
  전부 하지 않는다. IP 평판이 정상화되면 코드 변경 없이 다시 동작한다.
- 새 OPEN 이슈로 만들지 않는다 — 실제 장애가 생길 때만 새 PM 이슈로 연다.

### P-9 Production Baseline — v262 유지 (2026-09-27 CLOSED · SoT §65-3)

- `baseline/v262`는 영구 보존 대상이고 원본 그대로 있다(MANIFEST `createdAt`
  `2026-09-19T23:16:01.426Z` · `baselineCommit 4ac65bd` · 파일 36건).
- v262 이후 v266 · v268 · v270 · v271까지 regression harness와 measurement가 누적돼 있어
  기존 기준선으로 회귀 확인이 정상 수행된다. **v271 신규 baseline을 만들지 않는다.**
- ⚠ **`scripts/closeout/freeze-baseline.js`는 `--help`를 지원하지 않는다.** 인자를 붙여도 그대로
  실행되어 `baseline/v262`를 현재 상태로 **덮어쓴다**. 2026-09-27 조사 중 실제로 덮어써졌고
  `git restore --source=HEAD`로 즉시 복원해 원본과 일치함을 확인했다.
  **조사 · 확인 목적으로 이 스크립트를 실행하지 않는다.**

### 미결로 집계하지 않는 참고 항목

- **정책상 비목표 7건**(SoT §53-10 · 전부 "하지 않음") — Return Key 자동 확정 · CMA ACTIVE 자동
  승격 · SEC EDGAR 연결 · 채권 API 프록시화 · ETF 기초지수/환헤지 자동수집 · 미국 외 해외시장 ·
  기존 저장 데이터 일괄 변환. PM 승인 없이 착수하지 않는다.
- **구조적 제약 6건**(종결 대장) — D-2 · D-3 · D-4 · D-6(NOT_AVAILABLE) · G-5 · P-7
  (EXTERNAL_ACTION_REQUIRED). 해결하려고 새 데이터 원천 · 외부 서비스 · 기능을 추가하지 않는다.

### 주의사항 (다음 세션이 지켜야 할 것)

- `.claude/launch.json`은 **사용자 로컬 변경**이다. 수정 · 되돌리기 · checkout · restore ·
  stage · commit 전부 금지. 이번 릴리스에서도 건드리지 않았다
  (blob `2a39711674f3af2df32a46825454020b34599670` · mtime `2026-09-08 22:35:15.477209800` 유지).
- 공식 브랜치는 `main`뿐이다. `master`를 만들지 않는다.
- §4의 PM 결정(ISSUE-C · ISSUE-E · ISSUE-F clamp · Bond · 환헤지 · Return Key · MC · Risk ·
  Exposure Master · Sync · KIS · CMA)은 **재오픈하지 않는다**.

---

## 🏁 v270 FINAL RELEASE — 채권 입력 보존 · 안내 정확성 · 동기화 안전성 · 보안 정책 정리 (2026-09-26 · 직전 릴리스 · **출시 완료**)

> **상태**: **출시 완료 · 미결 0건.**
> **버전 변경**: v269 → **v270**
> **release commit**: `177076c` · **handover commit**: 이 커밋
> **production**: https://key4125-netizen.github.io/jasan/ · **tag**: `v270`
> **SoT**: `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§58 · §59 · §60 · §61 · §62**

### 공식 상태

| 구분 | 건수 |
| --- | --- |
| 코드 · 구현 미결 | **0** |
| PM 결정 대기 | **0** |
| 운영 조치 | **1** (아래) |

PM 결정 — 전부 CLOSED

| 결정 | 내용 | 상태 |
| --- | --- | --- |
| D-1 | 목표비중 행을 자동 연결하지 않는다(A안 · 구현 없음) | CLOSED |
| D-2 | 외화 채권 환헤지를 자산 값으로 폴백(A안) | CLOSED |
| D-3 | 채권 레코드를 동기화 차이 검사에 포함(B안) | CLOSED |
| D-4 | KIS Proxy Access Token 정책 예외(D안) | CLOSED |
| D-5 | 배포본 공급 방식 → §62 D안으로 해소 | CLOSED |
| D-6 | 동시 업로드 race window를 구조적 제약으로 수용(A안) | CLOSED |

### 무엇이 바뀌었나

**데이터가 사라지던 결함 2건**

- **ISSUE-01** (js/07) 자산 폼의 채권 저장 조건이 화면의 11개 칸 중 **4개만** 보고 있었다.
  발행인 유형만 고르고 저장하면 조용히 버려졌고, 그 항목만 들어 있던 **기존 레코드는 오히려
  지워졌다**. 채권의 장기 자산군은 발행인 유형 하나로 갈리므로, 사용자가 정확히 그 값을 고칠 때
  정보가 사라지는 경로였다. → 화면에 있는 칸은 무엇 하나라도 채워지면 저장한다.
- **§60-4** (js/12) **업로드가 상대 기기의 업로드를 덮어썼다.** "덮어쓰기 전 확인" 가드가 확인
  시점에만 있고 쓰는 시점에는 없었다 — 그 사이에 암호화(PBKDF2 · AES-GCM)가 들어 있어 실제로 길다.
  상대가 올린 거래가 클라우드에서 사라지고 버전이 과거로 되돌아가는 것을 재현해 확인했다.
  → 쓰기 직전에 다시 확인한다. 단 "버전이 바뀌었다"만으로 물러나지 않는다 — 각 경로가 처음
  판단할 때 쓴 기준으로 다시 본다(상대가 **같은 내용**을 다시 올린 경우까지 막으면
  [이 기기 데이터 올리기]가 이유 없이 실패한다 — 실측으로 확인해 다듬었다).

**사실과 달랐던 안내 3건**

- **ISSUE-02** (js/16) 원화 채권에 환헤지를 채우라고 했다. 실제 규칙은 원화면 발행인 유형 하나,
  외화면 발행인 유형 + 환헤지다. 통화별로 문구를 갈랐다 — 계산 무변경.
- **ISSUE-03** (js/16) 자산군 캐치올처럼 특정 채권을 가리키지 않는 목표 행에도 "채권 정보를
  채우면 반영된다"고 말했다. 그 행은 채권 분류에 닿을 수 없어 **사실이 아니었다**.
  해야 할 일이 다르면 카드도 나눈다(`BOND_RISK_TARGET_NOT_LINKED`).
- **ISSUE-04** (js/04) 비중조절 검색 0건의 이유를 말하지 않았다. 다른 지역 탭 · 절세계좌 ·
  다른 소유자 · 이미 목표에 있음 · 정말 없음을 구분해 알린다.

**막혀 있던 입력 경로 2건**

- **§58 D-5 · D-7 · D-8** 채권 표준코드(ISIN)를 해외로 판정하던 **옛 함수 하나**가 두 증상을
  만들고 있었다 — 비중조절에서 국고채권이 검색되지 않고, 원화 국채에 환헤지를 물었다.
  판정 경로 4곳을 통일(D-7) · 옛 판정으로 굳은 원화 채권을 부팅 1회 교정(D-5 · `isDomestic`
  하나만 · 거래내역이 원천인 것만 자동 · 사용자가 정했을 수 있는 값은 확인 대상으로 남긴다) ·
  거래내역이 원천이라 [수정]이 숨겨진 자산의 국내/해외를 자산 상세에서 고칠 수 있게 했다(D-8).
- **§60-2 D-2** 외화 채권의 환헤지를 **채권 레코드 → 자산 값** 순으로 읽는다. 거래내역으로
  등록한 외화 채권은 채권 레코드에 환헤지를 넣을 경로가 없어 영원히 미분류였다. 두 값이 모두
  있고 서로 달라도 **항상 1순위가 이긴다**.

**조용히 합쳐지던 동기화 1건**

- **§61-1 D-3** 차이 검사가 자산 · 거래 · 목표비중 · 미래예측만 보는데 pull은 채권 레코드를
  병합했다. 상대가 만기 · 쿠폰 · 발행인 유형 · 환헤지만 고치면 §57의 "사용자 모르게 병합하지
  않는다"가 적용되지 않았다. 비교 대상은 손으로 적지 않고 `makeBondPosition`이 실제로 저장하는
  값 전부를 구조에서 파생시킨다(35개 · 나중에 늘어도 빠뜨리지 않는다).
  **[클라우드 데이터 받기]가 채권에 손대지 않던 결함**도 함께 고쳤다 — 고른 쪽이 그대로
  적용된다는 원칙이 깨져 있었다.

**보안 정책 정리**

- **§62 D-4 → D안** KIS Worker 접근값은 한국투자증권이 발급한 자격증명이 아니라 **사용자가 직접
  정한 문자열**이고, 정적 공개 페이지가 매 요청에 실어 보내므로 **원리상 공개값**이다(Worker
  소스도 같은 말을 적고 있다). 이름을 사실에 맞췄고(기존 명칭 `KIS_CLIENT_SHARED_SECRET` →
  정책 재정의 후 `KIS_PROXY_ACCESS_TOKEN`), Secret Scan에 **조건 7개를 매번 확인하는** 정책
  예외를 두었다(무조건 제외가 아니다 · catch-all 금지). 실제 KIS APP KEY · APP SECRET은 그대로
  Worker 서버 환경에만 있다. Worker 실행 코드 · env 변수명 · 헤더명 · Origin 허용목록 ·
  요청 수 제한 · 라우트 구성은 전부 무변경.
- **§62-12 D-6 = A안** 동시 업로드의 잔여 race window는 **구조적 제약으로 수용**한다. 저장소에
  조건부 쓰기가 없어 클라이언트만으로 닫을 수 없고, 발생해도 덮어써진 기기에 원본이 남아
  다음 동기화의 차이 화면에서 복구할 수 있다. `e2e/122`가 주요 경로를 확정적으로 고정한다.

### 계산 무변경 (v269 기준선과 완전 일치)

```
score=45  vol=14.83527456  VaR=-1.075213608  CVaR=-1.211565192
MDD=-2.662509179  corr=0.9022471287  beta=0.931428547
7종목 beta 전부 동일 · MC errors=[] · μ지문 af875582fc001dc2 / a36f5ba2112d4d44 무변경 · σ 변경 0건
Master EM=58 Index=11 resolution=58 tickerMaster=16706
```

유일한 계산 변화는 PM이 승인한 **D-2** — 외화 채권이 분류되면 공식 장기가정(J.P. Morgan LTCMA)
σ를 그대로 받는다(1e-9 이내 일치 · 임의 조정 코드 없음). 그 외 Risk Score 산식 · Portfolio Beta ·
Tracking Beta · MC 엔진/seed/분포/상관 구조 · Return Key μ · Macro 모델 · 저장 schema · Excel ·
Backup payload 전부 무변경.

### 검증

| 항목 | 결과 |
| --- | --- |
| ESLint | PASS |
| Unit | **884 / 884** (v269 823 → +61) |
| E2E | **1237 / 1237** (v269 1210 → +27) |
| Data Guard | PASS |
| Secret Scan | 신규 실제 secret **0건** · 허용된 정책 예외 1건 · KIS APP KEY/SECRET 0건 · private key 0건 · Bearer 리터럴 0건 |
| Release Guard | **PASS** |
| Risk / MC 회귀 | v269 기준선과 완전 일치 |
| Production smoke | PASS (아래) |

**신규 테스트** — `test/v270-bond-region`(12) · `v270-bond-input-guidance`(19) ·
`v270-bond-hedge-fallback`(12) · `v270-sync-bond-diff`(16) · `v270-kis-proxy-token-policy`(14) ·
`e2e/120`(17) · `e2e/121`(15) · `e2e/122`(3) · `e2e/123`(9)

**Production smoke (2026-09-26 실측)** — 화면 버전 v270 · Service Worker 캐시
`smart-asset-manager-v270` 1개 · 앱 셸 정상 · v270 핵심 함수 8종 로드 확인 ·
국내/해외 판정(ISIN+KRW → 국내) · 환헤지 표시 조건 · D-2 우선순위(자산값 폴백 `source: asset`) ·
D-3 비교 필드 35개 · MC `errors: []` · 채권 위험 요약 정상 · 탭 전환 정상 ·
375px 다크모드 가로 오버플로 0 · **KIS Worker 직접 호출 200 정상**.

> 콘솔의 401 3건은 외부 CORS 프록시 `r.jina.ai`의 응답이며 **KIS Worker와 무관**하다(KIS는 200).
> stooq CORS 차단 · 일부 404도 외부 시세 원천의 기존 조건이다. 앱은 프록시 폴백 체인으로 넘어간다.

### ⚠ 운영 조치 1건 — 코드 미결이 아니다

**KIS Proxy Access Token 교체 (Cloudflare 대시보드)**

- 이전 토큰 값이 **git 이력에 남아 있다**(§61-2 이전 커밋에서 꺼내 볼 수 있다).
- 그래서 운영 차원에서 Cloudflare Workers → Settings → Variables의 `CLIENT_SHARED_SECRET`을
  **새 값으로 교체**하는 것이 필요하다.
- 교체하면 코드를 고치지 않고 반영할 수 있다(§62-9):
  `globalThis.JASAN_RUNTIME_CONFIG.kisProxyAccessToken` 또는
  `localStorage` 키 `sam_kis_proxy_access_token_v1` → 없으면 소스 기본값.
- 이 토큰은 **실제 KIS APP KEY · APP SECRET과 별개**다(그 둘은 Worker 서버 환경에만 있다).
- **토큰 교체는 운영 절차이며 코드 변경사항이 아니다.** v270 릴리스를 막지 않는다.
- 실제 값은 이 문서 · 보고서 · 로그 어디에도 적지 않는다.

### 다음 세션에게

- **코드 미결 0건 · PM 결정 대기 0건 · 운영 조치 미실시 0건.** 새로 시작할 backlog는 없다.
- 이후 새로 발견되는 사항은 §62-13에 누적하지 말고 **별도 이슈로 관리한다.**
- `.claude/launch.json`은 사용자 로컬 환경 파일이다. **수정 · 복구 · stage · commit 하지 않는다**
  (git status에 계속 수정으로 보이는 것이 정상이다).
- D-6은 **PM 결정 A안으로 CLOSED**다. A/B를 다시 묻지 않는다.

---

## 🏁 v269 FINAL RELEASE — 입력 UX 정합성 · UI 개선 4건 · 채권 조회 구조 · 동기화 사용자 선택 복귀 (2026-09-23 · **출시 완료**)

> **상태**: **출시 완료 · 프로젝트 종료.**
> **버전 변경**: v268 → **v269**
> **release commit**: `0c5b3b8` · **handover commit**: 이 커밋
> **production**: https://key4125-netizen.github.io/jasan/ · **tag**: `v269`
> **SoT**: `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§55 · §56 · §57**

### 무엇이 바뀌었나 (네 배치)

**§55 장기 수익률 기준 · 환헤지 입력 UX**
- 같은 값을 화면마다 다르게 부르던 것을 「장기 수익률 기준」으로 통일(내부 필드명 `rateMatchOverride` ·
  엑셀 컬럼명은 호환성 때문에 그대로).
- 자동 추천이 없을 때의 안내를 **사실대로 정정**했다. 예전 문구 "비워두면 계산할 때 시스템이 정하고…"는
  Phase 47-A 이후 사실이 아니다 — 근거를 못 찾으면 **장기 수익률 0%로(성장 없이)** 계산한다.
- 환헤지는 **환노출이 있는 상품에만** 묻는다(`js/01 fxExposureStateOf` — 표시 조건 전용, 계산에 쓰지 않는다).
  국내 원화 자산에서는 무엇을 골라도 계산이 달라지지 않으므로 아예 보여 주지 않는다.
- 거래 추가 폼에도 같은 조건으로 환헤지 칸을 두었다(기존 `fxHedgeStatus`에 저장 · 새 필드 없음).

**§56 UI 개선 4건**
- **채권 ISIN 위치** — 자산군이 '채권'이면 종목 검색 UI가 있던 자리에 표준코드(ISIN) 입력/조회 칸이 온다.
  조회 로직(`applyKnownBondMasterToTxForm` · `lookupBondFromKis` · KIS 호출)은 **그대로**이고 위치와 표시 조건만 바꿨다.
- **수동입력 기본 OFF** — 주식 · ETF · 채권 모두 OFF에서 시작하고 자산군을 바꿔도 승계하지 않는다.
  예전에는 채권에서 강제로 켜고 비활성화해, 그 ON 상태가 다음 자산군으로 따라가 검색이 막혔다.
- **Macro 세부내용 팝업** — 「상세 현황 보기」 아코디언을 제목 우측 **[세부내용]** 버튼 + 팝업으로 옮겼다.
  펼치면 카드가 길어져 아래 위험 점수가 화면 밖으로 밀려나던 문제가 없어졌다(카드 높이 불변 · 내용·계산 무변경).
  375px에서 제목과 한 줄에 들어가야 해 라벨은 「세부내용」이다(이모지를 넣으면 두 줄로 밀린다 — 실측).
- **목표비중 dropdown** — 누른 적 없이 펼쳐지던 원인은 **이벤트 충돌이 아니라 빗맞은 탭**이었다.
  375px에서 [엑셀]과 [비중조절] 사이가 6px뿐인데 예전 필터는 두 버튼 **요소만** 제외했다.
  제외 범위를 **버튼 줄 전체**(`[data-rebalance-actions]`)로 넓혔다. setTimeout 같은 임시방편은 쓰지 않았다.

**D-2 채권 조회/채권명 구조 (PM 최종 결정)**
- 「채권 조회」(ISIN · [조회] · 안내문)와 「채권명」을 나누고, 조회 영역을 채권명 바로 위에 두었다.
- 조회되면 채권명 · 발행조건이 자동으로 채워지고, 조회되지 않아도 직접 적어 저장할 수 있다(`required` 유지).
- **자산군 전환 시 채권명 누출 차단** — 채권명이 주식/ETF/현금으로 바꿔도 종목명 칸에 남던 결함을 막았다.
  판정은 "이름칸이 가리키는 대상이 바뀌는 경계"(채권명 ↔ 종목명/티커) 하나이며, 직전 자산군 한 값만 기억한다.

**§57 동기화 — 사용자 선택으로 복귀**
- **두 곳이 같으면 묻지 않고, 다르면 앱이 고르지 않는다.** 사용자가 [클라우드 데이터 받기] ·
  [이 기기 데이터 올리기]를 고른다(§30 v243 규칙 복귀).
- v267(§53-9)의 "손실이 생길 수 있는 차이만 묻는다" 완화를 되돌렸다 — `syncDifferenceNeedsReview` 제거.
  updatedAt 최신 우선 · last write wins · 순수 추가 자동 병합이 사용자 모르게 일어나지 않는다.
- **팝업 종료 결함 수정** — [동기화 끄기]와 [클라우드 데이터 초기화]가 완료 메시지만 띄우고 설정 팝업을
  닫지 않았다(실측 재현). 원인은 `closeSyncSettingsModal()` 호출 누락 하나였고, 빠진 호출을 넣었다.
  초기화는 **성공했을 때만** 닫는다(취소 · 이미 비어 있음 · 실패에서는 남겨 재시도).

### 바뀌지 않은 것 (회귀 보호)

Risk Score 산식 · Portfolio Beta · Tracking Beta · MC 엔진/seed/분포/상관 구조 · Return Key μ ·
Bond 모델 · Macro 모델 · Stress · VaR · CVaR · MDD · 저장 schema · Transaction schema ·
Excel 컬럼 · Backup payload · 암호화 · Cloud schema · localStorage 키 · Worker API.

**승인 baseline(릴리스 시점 재확인 · 완전 일치)**
```
score = 45           vol  = 14.83527456
VaR   = -1.075213608 CVaR = -1.211565192
MDD   = -2.662509179 corr = 0.9022471287
portfolioBeta = 0.931428547
MC errors = []  keys = assets · diagnostics · finalValue · milestones · mode · modelVersion · simulations · years
Master EM=58 · Index=11 · resolution=58 · tickerMaster=16706
종목별 Beta 7종: 005930.KS 1.157894735 / AAPL 1.312500001 / 069500.KS 0.8947368405 /
                 360750.KS -0.001153408318 / 237370.KS 0.5789473674 / SCHD 0.8125000044 / 278530.KS 0.7894736829
```

### 게이트 결과 (v269 트리)

| 항목 | 결과 |
| --- | --- |
| Unit | **811 / 811 PASS** |
| Full E2E | **1,193 / 1,193 PASS** (확인 실행 clean) |
| ESLint | 0 problems |
| Data Guard | PASS (staged 25 · 추적 298파일 · 사용자 데이터 0) |
| Secret Scan | PASS (credential 값 0 · 계좌/주민번호 패턴 0) |
| Risk Regression | PASS (위 baseline 일치) |
| MC Regression | PASS (errors=[] · 키 구성 동일) |
| Sync Scenario | **20 / 20 PASS** (15 Case + 설정 + 무결성 + 정책 2) |
| Release Guard | **PASS** (CACHE_NAME/appVersionLabel 모두 v269) |

### 신규/갱신 테스트

신규 — `test/v269-input-ux.test.js`(11) · `test/v270-ui-batch.test.js`(18) ·
`test/sync-user-choice.test.js`(20) · `e2e/118-ui-batch-v270.spec.js`(25) ·
`e2e/119-sync-user-choice.spec.js`(9).
기대값 갱신(사양이 바뀐 지점 · 전부 사유 주석 포함) — `e2e/37` · `e2e/39` · `e2e/79` · `e2e/80` ·
`e2e/99` · `e2e/100` · `e2e/108` · `e2e/115` · `e2e/117`.

### production smoke (2026-09-23 · 실측)

- HTTP 200 (index.html · sw.js · js/12 · js/06 · data/ticker-master.json)
- appVersionLabel = **v269** · Service Worker CACHE_NAME = **smart-asset-manager-v269**
- v268 캐시 → v269 캐시 전환 확인(브라우저 캐시 목록에 v269만 남음)
- 네 배치 마커 전부 프로덕션에 반영(`tx_bondIsinWrap` · 「채권 조회」 · `macroDetailBtn` ·
  `data-rebalance-actions` 2개 · 구 아코디언 0 · `syncDifferenceNeedsReview` 0)
- Core UI 4탭 정상 · Risk 진단 표시 · Market/Tracking Beta 해소 · **채권은 Beta 대상에서 제외**(정책 유지)
- Monte Carlo 실행 성공("Monte Carlo 시뮬레이션 완료" · P50 표시 · 오류 0)
- 연도별 추가 투자 → MC 월 인덱스 매핑 정상 · 환헤지 HEDGED → `US_EQUITY_HEDGED` 전환 정상
- 채권 입력 순서(자산군 → 채권 조회 → ISIN → 채권명 → 장기 수익률 → 역할 → 만기일) 정상
- 자산군 전환 누출 0 · Macro 팝업 카드 높이 불변 · 목표비중 빗맞은 탭 4지점 전부 안 열림
- Backup → Restore 왕복 정상 · 동기화 팝업 열기/닫기 정상
- 375 / 390 / 1440 × Light/Dark × 4탭 = **24조합 가로 overflow 0 · console error 0 · unhandled rejection 0**

### 보호 상태

- `.claude/launch.json` — **사용자 로컬 변경 그대로 보존.** 이번 릴리스 커밋의 staged 파일에 0개.
  수정 · revert · checkout · reset · commit 모두 하지 않았다.
- force push · reset · rebase · history rewrite 없음.
- 실제 사용자 금융데이터를 source/fixture에 넣지 않았다(테스트는 전부 합성 ZZ 데이터).

### 프로젝트 상태

**종료.** 이번 릴리스로 §55 · §56 · D-2 · §57 네 배치가 모두 출시됐다.
새 backlog를 열지 않는다. 다음 작업은 PM 지시가 있을 때만 시작한다.

---

## 🏁 v268 FINAL RELEASE — ETF 사용자 확인 · 연도별 추가 투자 · 채권 KIS 통합 (2026-09-23 · 위 v269 절이 더 최신 · **출시 완료**)

> **상태**: **출시 완료 · 이번 개선 프로젝트 종료.**
> **버전 변경**: v266 → **v268** (v267은 중간 단계로 출시하지 않았고 이번 릴리스에 함께 포함됐다).
> **release commit**: `c977885` · **handover commit**: 이 커밋
> **production**: https://key4125-netizen.github.io/jasan/ · **tag**: `v268`
> **정책 원문**: `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§54**.
>
> 이 릴리스에는 **두 단계가 함께** 들어갔다.
>   · v267(미출시) — 종목 마스터 원천 사실 기반 자동 판정 전반(§53)
>   · v268 — ETF 사용자 확인 · 연도별 추가 투자 · 채권 KIS 통합 · PM 결정 1·2(§54)

### 무엇을 했나 (PM 지시문 [통합 개선 배치] 7항목)

| 항목 | 결과 | 핵심 파일 |
| --- | --- | --- |
| E-01 ETF Market Beta 사용자 확인 | **완료** — 자동 우선, 미확인은 사용자가 KOSPI/KOSDAQ/SP500 중 선택. 확정값이 최우선. 확인 자리는 **자산 입력 폼 + 자산 상세 팝업 두 곳**(거래내역 관리 자산은 입력 폼이 열리지 않으므로 상세 팝업이 필수) | `js/01`(sanitize) · `js/09`(resolver) · `js/07` · `js/08` · `index.html`(UI) |
| E-02 ETF 환헤지 사용자 선택 | **저장·보존·화면 완료 / MC 연결은 PM 결정 대기** | `js/01` · `js/09` · `js/07` · `js/12` · `js/25` |
| E-03 QQQM·SPYM 근거 보강 | **완료** — 운용사 1차 자료로 교체 · A등급 부여 | `js/28` |
| E-04 PR/TR 확인 | **재확인 완료 · 변경 없음** — 운용사는 PR/TR을 표기하지 않는다 | (조사) |
| B-01 채권 자산등록 KIS 통합 | **완료** — 거래등록과 같은 어댑터 재사용, 공공데이터 경로 제거 | `js/07` |
| MC-01 연도별 추가 투자 | **완료** — "매년 투자금 증가율" 폐지 · 연도별 직접 입력 | `js/01` · `js/05` · `js/15~19` · `index.html` |
| UX-01 "적립금 설정" 문구 | **완료** — 일반계좌 모달·버튼 → "투자금 설정". PM 추가 지시로 팝업 상단 💡 "적립 기간" 안내 문단도 삭제(설명은 입력칸 title 툴팁에 유지 · §54-6-2) | `index.html` |

### ⚠️ PM 결정이 필요한 것 하나 — ETF 환헤지 MC 반영

실측으로 확인한 것:
- **이 앱의 MC에는 FX 단계가 아예 없다**(js/15~19에 환율 코드 0건). 환율 영향은 원화 기준 CMA
  자산군의 μ/σ/상관 **안에** 들어 있다.
- 기존에 환헤지가 MC에 반영되는 유일한 방식은 **해외채권**뿐이며, 원문의 환헤지/환노출 **행을 고르는** 것이다.
- JPM LTCMA 2026 KRW 원문에 `U.S. Large Cap hedged`(5.8% · 16.640%)가 **실재하고**, 환노출
  `U.S. Large Cap`(4.7% · 13.722%)과 짝을 이룬다(이미 등록된 Dataset · 2026-09-22 원문 재대조 비트 동일).
- **그런데** 지금 US_EQUITY의 σ는 PRIMARY(AllianzGI · **USD 기준**) 16.6%다. 여기에 JPM의
  16.640%를 붙이면 σ는 +0.040%p만 움직인다 — 환율 효과(+2.917%p)가 아니라 **기관 차이**다.
  반면 상관은 0.412 → 0.693으로 크게 바뀐다.

→ 임의로 연결하지 않았다. 코드는 **활성 CMA 세트가 연결할 때만** 동작하는 게이트를 두었으므로
(`js/16 applyUserHedgeToAppClass`), PM이 정하면 **데이터 한 줄**로 열린다.
선택지 A(US_EQUITY를 JPM 쌍으로 이전 · 기존 MC 결과 변경) / B(보류 · 현재) / C(혼합 · 권장 안 함)는 §54-3 참고.

### 그 밖에 하지 않은 것
- 연도별 추가 투자 → **결정론 시나리오 카드(js/05)** 반영 안 함(지시문이 MC로 한정 · §54-7)
- 연도별 추가 투자 → **소유자별 MC** 반영 안 함(가구 기준 입력이라 배분 근거 없음)
- ETF PR/TR 확정 안 함(지수 산출기관 S&P DJI · Nasdaq이 자동 접근 403 차단)

### 새 데이터 필드(전 경로 보존 확인됨)
- `asset.marketBetaIndexOverride` : 'KOSPI' | 'KOSDAQ' | 'SP500' | undefined
- `asset.fxHedgeStatus` : 'HEDGED' | 'UNHEDGED' | undefined(=UNRESOLVED)
- `state.projection.yearlyExtraContributions` : `[{year, amount}]`
- `state.projection.contributionGrowthRate` : **필드는 남기되 읽지 않는다**(데이터 보존 · 이중 반영 금지)

### 검증 결과

| 게이트 | 결과 |
| --- | --- |
| Unit | **762 / 762 PASS**(신규 17 · **기존 단위 테스트 수정 0건**) |
| E2E | **1,157 / 1,157 PASS**(12.9m) · 신규 `e2e/116` 15건. 기존 E2E **16건은 기대값 갱신** — 전부 PM 지시로 제거한 "매년 투자금 증가율" · "적립금 설정" 문구를 기대하던 테스트다(파일별 내역은 §54-9) |
| ESLint | 0 |
| Data Guard | PASS |
| Secret Scan | 신규 0건(기존 `KIS_CLIENT_SHARED_SECRET` 1건만) |
| Release Guard | PASS (v268) |
| Risk regression | `score=45 vol=14.83527456 VaR=-1.075213608 CVaR=-1.211565192 MDD=-2.662509179 corr=0.9022471287 beta=0.931428547` — **v266 승인 기준선과 동일** |
| MC invariant | HEAD(v266 `91e28bf`)의 js/15 · js/26과 **직접 A/B** — 월정밀 · 연근사 모두 **비트 동일**. CMA는 계산에 쓰이는 부분(appClasses · primary · benchmarks) 비트 동일, 차이는 `unmapped` 사유 기록 3건뿐. 기록: `docs/closeout/measurements/mc-v268-integrated.json` |

### PM 결정 2건 반영 완료 (2026-09-22)

| 결정 | 내용 | 구현 |
| --- | --- | --- |
| **PM 결정 1 · A안** | ETF 환헤지를 MC에 실제 반영. HEDGED/UNHEDGED를 **동일 provider · 동일 원문의 짝**으로 처리(혼합 C안 금지) | US_EQUITY riskProvider를 JPM으로 이전(σ 16.6 → 13.722) + US_EQUITY_HEDGED 신설(σ 16.640). 상관은 이미 JPM에서 오고 있어 **값 변화 없음**. `data/cma/app-asset-class-map.json` → `js/26` 재생성 |
| **PM 결정 2** | 연도별 추가 투자를 결정론 시나리오 카드에도 반영 | `js/05 simulateYearlyExtraContributionGrowth` · 가구 단위 · MC와 **시점 함수 공유**(`yearlyExtraContributionMonthIndex`) |

### 통합 더미데이터 검증에서 찾아 고친 것

1. **[데이터 손실]** JSON 백업 복원이 `marketBetaIndexOverride` · `fxHedgeStatus`를 읽지 않았다
   (js/12 복원 핸들러의 세 번째 필드 목록 누락 · Phase 47-E와 같은 유형). **수정 완료** · e2e/117로 고정.
2. **[UX]** 장기 가정 출처가 모든 줄을 PRIMARY 기관으로 표기했다 → 줄마다 실제 기관 표기로 정정.

### 프로젝트 종료 상태 (2026-09-23)

이번 자산관리앱 업그레이드 개선 작업은 **공식 종료**됐다.
PM 지시에 따라 **추가 개선사항 · 새 backlog를 열지 않는다.**

미결로 남은 것은 아래 두 가지뿐이며, 둘 다 **이번 범위 밖으로 확정**된 항목이다.

| 항목 | 상태 | 비고 |
| --- | --- | --- |
| 주식 자산군 provider 통일(KR · EM도 JPM으로) | 열지 않음 | §47-3 riskProvider 구조상 현재 혼재가 허용된다(채권이 이미 같은 형태). 필요해지면 **PM이 새로 지시**할 사항 |
| ETF PR/TR 확정 | 열지 않음 | 지수 산출기관(S&P DJI · Nasdaq)이 자동 접근을 차단한다. 운용사 자료에는 표기가 없어 임의 확정하지 않는다(§54-6) |

### 다음 세션이 이 저장소에서 작업할 때
1. `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md`를 먼저 읽는다(§53 · §54가 최신 정책).
2. `.claude/launch.json`은 **절대 건드리지 않는다**(사용자 로컬 변경 · commit 금지).
3. PM 지시 없이 새 기능 · 새 정책 · 새 backlog를 만들지 않는다.

---

## 🤖 v267 통합 자동화 — 앱이 아는 사실은 다시 묻지 않는다 (2026-09-22 · 위 통합 개선 배치 절이 더 최신)

> **APPLICATION VERSION: v267 / 구현 및 전체 회귀검증 완료 · PM Release 승인 대기(push · tag · deploy 전)**
> **이 절이 현재 상태다. 새 세션은 여기서 시작한다.**
> 아래 v266 절은 역사적 기록으로 보존한다.

### 한 문장

사용자가 직접 입력·판단하던 것 중 **앱이 공식 원천으로 이미 알 수 있는 것**을 전부 자동 판정으로
옮겼다. **계산 모델은 한 줄도 바꾸지 않았다** — Risk 하네스 전 지표가 v266 승인 baseline과 완전히
같고, MC는 두 시나리오 모두 변화 0.00% · μ 지문 동일 · σ 변경 0건이다.

---

### 1. 핵심 결과 (숫자)

| 항목 | v266 | v267 |
| --- | --- | --- |
| Market Beta 기준지수 판정 (국내) | 27건 (0.7%) | **2,706건 (69.0%)** |
| Market Beta 기준지수 판정 (미국) | 31건 (0.2%) | **3,886건 (30.4%)** |
| 합계 (주식·ETF 대상 16,706건 중) | 58건 (0.3%) | **6,592건 (39.5%)** — 113배 |
| Exposure Master 원장 크기 | 58건 | **58건 (변화 없음)** |
| 자산군을 원천 사실로 판정 | 0건 | **16,701 / 16,706건** |
| 자산 등록 입력 필드 | 25개 노출 | 핵심 **5개**(종목·소유자·계좌·수량·취득가) |
| 거래 등록 입력 | 23개 노출 | 핵심 **3~4개**(종목·수량·체결가[·거래일 확인]) |

### 2. 무엇을 바꿨나

**원천 데이터 (scripts/update-ticker-master.js · schemaVersion 2)**
지금까지 KIS 원본에서 **읽고도 버리던** 사실을 저장한다.
- 국내: `securityGroup`(ST 주권 · EF ETF · RT 리츠 · DR 예탁증서 · FS 외국주권) · `currency`
- 해외: `securityType` · `currency` · `drFlag` · `drCountry`
  (`securityType`은 예전에도 읽었지만 **필터에만 쓰고 버렸다**)
- 신규 원천: **거래소 공식 종목 디렉터리**(Nasdaq Trader) → `isEtf` · `securityName`(증권 클래스)

실측 분포 — KOSPI: ST 892 · EF 1,176 · RT 23 · DR 1 · FS 1 / KOSDAQ: ST 1,803 · FS 11 · DR 9

**Instrument Fact 계층 (js/01)**
`resolveInstrumentFacts` · `resolveUsSecurityVerdict` · `categoryFromInstrumentFacts` ·
`KR_SECURITY_GROUP_CATEGORY` · `KR_AUTO_EXPOSURE_GROUPS` · `EXCHANGE_TO_MARKET`

**경제적 노출 runtime 판정 (js/09 `resolveRuntimeMarketExposure`)**
원장에 없으면 끝내던 자리에서 공식 종목 마스터로 이어간다. **원장은 확대하지 않았다** —
`marketExposure` 소비처가 js/09 두 곳뿐이고 MC는 이 값을 읽지 않으므로(MC는 `assetClass` 경로)
runtime 판정은 MC에 **구조적으로** 영향이 없다. 실측으로 확인했다.

**그 밖**: 자산 등록 폼이 거래 폼과 같은 판정기(`resolveInstrumentMetadata`)를 쓰게 배선 ·
통화를 시세 응답이 아니라 마스터에서 확정 · 채권 ISIN 자동 조회(버튼 제거) ·
거래일/거래유형 기본값 · 중복 거래 탐지 · 베타 미산출 사유 24종 사용자 문구 ·
MC 주의사항 실행 전 표시 · Excel 사전검증 · 백업 sha256 · 동기화 자동 병합

### 3. 정책 변경 (SoT §53 · 코드/테스트와 동일 상태)

| # | 정책 | 변경 |
| --- | --- | --- |
| PC-1 | §51-3 "원장에서만" | → "**승인된 A등급 사실원천**에서" (§53-2로 개정) |
| PC-2 | §52-2 D2-Q2 "원장 대량 생성 금지" | **유지** — 커버리지는 runtime 판정으로 해결 |
| PC-3 | D-06 ADR/외국주권 추정 금지 | → 원천 사실(DR·FS 그룹코드 · 거래소 증권클래스)로 배제 |
| PC-4 | PM 결정 ④ 국내 우선주 | **무효 상태였던 것을 복원** (우선주도 ST → 상장시장 지수) |
| PC-5 | classifyCategory 이름 키워드 | → 공식 Master 우선 (저장 데이터는 변환하지 않는다) |
| PC-6 | 동기화 "차이 있으면 무조건 확인" | → **순수 추가만** 자동 병합 (아래 5항 참고) |

### 4. ⚠️ 구현 중 발견해 PM에게 보고한 2건

**① 같은 종목에 두 가지 답을 내던 불일치 (해소함)**
v266에는 `resolveRiskBenchmark` 분기 ③이 종목 마스터의 상장거래소만 보고 Tracking Beta 지수를
배정하고 있었다. 그래서 **Market Beta는 미확정인데 Tracking Beta는 코스닥으로 계산**되는 종목이
있었다(실측: 140860.KQ · 005385.KS). 이제 두 경로가 같은 사실 계층을 본다.

**② 동기화 "한쪽만 변경 자동 병합"은 구현하지 않았다 — PM 결정 필요**
PM 지시 §21은 이것도 요구했으나 **현재 메타데이터로는 안전하게 판정할 수 없다.**
레코드마다 `updatedAt`이 있고 기기마다 마지막 동기화 시각이 하나 있을 뿐이라,
"내 변경은 이미 올렸다"와 "클라우드 값이 내 상태의 후속이다"를 구분하지 못한다.
회귀 테스트가 실제 손실 경로를 잡았다(e2e/89 S-04) — 휴대폰이 120으로 고쳐 올린 뒤 PC가
[이 기기 데이터 올리기]로 100을 덮으면, 휴대폰에서는 자기 변경이 "이미 동기화됨"으로 보여
자동 병합 대상이 되고 **120이 조용히 사라진다.**
→ **값이 다르면 무조건 확인받는다.** 레코드별 동기화 값 해시(버전 벡터)가 선행돼야 한다.

### 5. 동기화 최종 규칙 (§53-9)

| 차이 | 처리 |
| --- | --- |
| 로컬 신규(직전 동기화에 없던 id) · 원격 신규 | **자동 병합** |
| 원격이 지운 항목 · 이 기기가 지운 항목을 저쪽이 보유(삭제 vs 수정) | **확인** |
| 같은 항목의 값이 다름 | **확인** |
| 목표비중 · 미래예측 설정 변경 | **확인** |

### 6. 검증 결과

| 게이트 | 결과 |
| --- | --- |
| Unit | **739 / 739 PASS** (v266 718 → +21 신규) |
| E2E | **1,121 / 1,121 PASS (12.4m · failed 0 · flaky 0)** (v266 1,105 → +16 신규) |
| ESLint | **0** |
| Data Guard | **PASS** |
| Release Guard | **PASS (v267)** |
| Secret Scan | 신규 0건 (기존 `KIS_CLIENT_SHARED_SECRET` 1건만 — v264 이전부터) |
| 종목마스터 Diff Gate | **APPLY** — 신규 15 · 삭제 40 · 거래소 변경 0 · 국내 시장 이동 0 · 펀드형 판정 변화 0 · **핵심 종목 영향 0** |

**Risk 회귀** — v266 승인 baseline과 **완전 일치**
```
score=45  vol=14.83527456  VaR=-1.075213608  CVaR=-1.211565192
MDD=-2.662509179  corr=0.9022471287  beta=0.931428547
```
**MC 불변** — equityOnly · withSyntheticBonds 두 시나리오 모두
p10/p50/p90/평균 **0.00%** · μ지문 `af875582fc001dc2` · `a36f5ba2112d4d44` 동일 · σ 변경 **0건**
측정 파일: `docs/closeout/measurements/mc-v267-automation.json`

### 7. 하지 않은 것 (§53-10)

Return Key 자동 확정(D-16 유지) · CMA ACTIVE 자동 승격 · SEC EDGAR 연결 · 채권 API 프록시화 ·
ETF 기초지수·환헤지 자동 수집 · 미국 외 해외시장 · 기존 저장 데이터 일괄 변환 ·
동기화 "한쪽만 변경" 자동 병합(위 4항 ②)

**⚠️ 미구현 사유를 실측으로 다시 확인했다(2026-09-22) — 앞선 기록이 틀렸던 부분이 있다.**
**다섯 건 중 "데이터를 구할 수 없어서" 막힌 것은 하나도 없다.**

| 항목 | 데이터 확보 | 실제로 막고 있는 것 |
| --- | --- | --- |
| SEC EDGAR | **가능**(무료·공개·인증 불필요) | 이 개발 PC의 **IP 차단**. 403 본문이 "Request Rate Threshold Exceeded"다 — UA 4종 모두 동일, `data.sec.gov`도 동일. **연락처 문제가 아니었다.** 다른 네트워크(GitHub Actions 등)에서는 될 가능성이 높다 |
| ETF 기초지수·환헤지 | **가능성 높음** | 금융위 `GetSecuritiesProductInfoService/getETFPriceInfo`가 **403 SERVICE_KEY_IS_NOT_REGISTERED_ERROR**를 반환 = 서비스 실재. OpenDART도 살아 있다. 남은 것은 **활용신청 + 응답 스키마 확인**. KRX 직접 조회는 세션 요구("LOGOUT")라 쓰지 않는다 |
| 채권 API 프록시 | **이미 받아오는 중** | 공공누리 **제2유형(상업적 이용금지)** 해석 하나 |
| 미국 외 해외시장 | **가능**(실측) | KIS가 도쿄·홍콩·상해·심천·하노이·호치민 마스터를 전부 제공(HTTP 200). 막는 것은 **앱 계산 코어가 KRW/USD 전제**라는 점 |
| 동기화 한쪽만 변경 | **외부 데이터 불필요** | 앱의 동기화 저장 구조(레코드별 동기화 값 지문 부재) |

### 8. 알아둘 점

- **`RT`(상장 리츠)를 '부동산'이 아니라 '주식'으로 분류한다.** PM 지시 문구("RT → 부동산형")에서
  벗어난 유일한 항목이다. '부동산'은 `NON_TRADABLE_CATEGORIES`라 시세 조회에서 빠져 **평가금액이
  멈춘다** — 매일 호가가 서는 상장 리츠에 쓰면 데이터가 죽는다. 사유는 §53-3에 기록했다.
- **구버전 마스터 하위호환**: 사용자 브라우저는 종목 마스터를 최대 20일 캐시한다. 증권그룹이 없는
  옛 캐시에서도 기존 판정이 유지되도록 폴백을 넣었다(국내는 자산군 '주식'이면 상장시장,
  미국은 예전처럼 미확정 + **기존 사유 코드 그대로**).
- **남은 오탐**: Royal Caribbean Cruises Ltd처럼 외국 설립이면서 거래소가 "Common Stock"으로
  표기하는 종목은 자동확정된다. SEC EDGAR만이 확정할 수 있다(§53-4).
- 자동화로 **Risk Score가 바뀌는 것은 정상**이다. 새 산식이 아니라, 근거가 없어 비워 두던 입력이
  공식 근거로 채워진 결과다(EXISTING MODEL INPUT CORRECTION).

### 9. 다음 세션이 지켜야 할 것

1. 시작 전 `git pull` — 이 파일 맨 위 절이 가장 최신이다.
2. `.claude/launch.json`은 사용자 로컬 변경이다. **수정 · 복원 · 삭제 · commit 금지.**
3. 실제 사용자 금융정보 · KIS credential을 소스 · fixture · 로그에 넣지 않는다.
4. Risk 계산식 · Beta 산식 · MC 엔진/seed/분포/상관 · Return Key μ · CMA · Bond Risk ·
   데이터 SoT는 PM 승인 없이 변경하지 않는다.
5. 정책 충돌 · 데이터 손실 가능성 · 보안 문제를 발견하면 임의 구현하지 말고 STOP 보고한다.

---

## 🏁 v266 FINAL RELEASE · 프로젝트 종료 — D-2 Market Beta · 최종 종합감사 · 최종 UX 감사 (2026-09-22 · 위 v267 절이 더 최신)

> **APPLICATION VERSION: v266 / PRODUCTION RELEASE 완료 · tag `v266`**
> ~~**이 절이 현재 상태다.**~~ → v266은 Production 배포까지 끝난 **직전 릴리스**다.
> 현재 작업 상태는 맨 위 v267 절을 본다. 아래 v264 절은 역사적 기록으로 보존한다.

### 한 문장

시장 민감도(베타)를 **무엇과 비교할지**를 최종 확정하고(D-2), 그 위에서 앱 전체를 기능·계산·데이터·
UI/UX·모바일·보안 관점으로 종합감사한 뒤 PM이 승인한 항목만 반영해 **v266으로 릴리스하고 프로젝트를
종료**했다. **Risk Score 계산식 · Risk Model · MC 엔진 · Return Key · Macro · 채권 위험 계산은 바뀌지
않았다**(회귀 측정에서 변동성 · VaR · CVaR · MDD · 상관 · MC 전 지표가 비트 단위로 동일).

---

### 1. v266 최종 상태

| 항목 | 값 |
| --- | --- |
| 앱 버전 | **v266** (`index.html` `#appVersionLabel` · `sw.js` `CACHE_NAME = 'smart-asset-manager-v266'`) |
| Release commit | `이 커밋 자신 (`release: v266 final closeout`)` — `release: v266 final closeout` |
| 직전 baseline commit | `a72e984` (v265 · D-2 직전 frozen baseline · 이번에 함께 push됨) |
| tag | **`v266`** (release commit에 부여) · 기존 `v264` 유지 |
| remote | `origin/main` — normal fast-forward push (force · history rewrite 없음) |
| Production | GitHub Pages — https://key4125-netizen.github.io/jasan/ |

---

### 2. 최종 PM 승인사항 (재설계·재논의 금지)

**D-2 Market Beta 최종 정책 (§51)**

- **국내 경제적 노출** → 상장 시장 지수. 코스피 상장 → KOSPI · 코스닥 상장 → KOSDAQ.
- **미국 경제적 노출** → 상장 거래소와 **무관하게 S&P500**. 나스닥 · 뉴욕 · 아멕스 · 국내 상장 미국 ETF 모두 동일.
- 경제적 노출시장은 **승인된 Exposure Master 원장에서만** 읽는다. 티커 접미사 · 거래소 · 상품명으로
  추정하지 않는다. 근거가 없으면 **미확정**으로 둔다(추정보다 침묵).
- ADR · 상장지 미확인 해외주식은 미확정 유지.
- 결과: 뉴욕 9종목 · 아멕스 4종목이 미확정 → 실제 계산으로 전환, 원장 58건 전부에 기준이 생겼다.

**최종 종합감사 · UX 감사 승인사항 (§52)**

| 코드 | 내용 | 처리 |
| --- | --- | --- |
| D2-Q1 | 미국 채권 ETF(TLT · IEF)는 미국 노출이어도 주식 시장지수 베타를 받지 않는다 (`assetClass === 'BOND'` → `unresolved('bondAssetClass')`) | 구현 |
| D2-Q2 | 혼합구조 상품의 기준 변경 | **변경 없음** (코스피 유지 · 화면에 혼합구조임을 표시) |
| UX-1 | 미래 예측 실패 시 "입력값을 확인해주세요" 대신 무엇을 해야 하는지 알려준다 | 구현 |
| UX-2 | — | **변경 없음** |
| UX-3 | 직접 관리 자산에 거래를 저장하면 수량이 그대로임을 저장 직후 알린다 (정책 무변경) | 구현 |
| UX-4 | 검색 안내문을 실제 동작에 맞춘다 (한글 종목명은 보유 여부와 무관하게 검색) | 구현 |
| UX-5 | — | **변경 없음** |
| UX-6 | 용어가 줄 사이에서 쪼개지지 않게 한다 | 구현 |
| UX-7 | 첫 화면에서 부동산 포함 총자산 표시 · 반올림 0% → "0.01% 미만" | 구현 |
| UX-8 ①②③ | 터치 대상 44px 이상 · 아이콘 안내문 19곳 행잡기(hanging indent) · 모달 스크롤 초기화 | 구현 |
| UX-9 | 안내 문장 보강 | 구현 |
| T-2 / T-3 | 거래 팝업 닫기 버튼 44px + `aria-label` · 저장 버튼 `id`/`aria-label` | 구현 |
| A-2 / A-3 | 최초 자산등록 안내문 명확화 · 닫기 버튼 44px + `aria-label` + `type="button"` | 구현 |
| **A-1** | "최초 자산등록 빈칸 저장 무반응" | **결함 없음으로 종결** (아래 3항) |
| 위험관리 영역 | 「⚠️ 위험 관리」 제목 + `#riskScopeNote` | **PM 결정으로 삭제** (아래 4항) |

---

### 3. A-1 — 결함 없음으로 종결

UX 감사에서 "최초 자산등록에서 빈칸으로 저장하면 아무 반응이 없다"고 보고했으나 **오진이었다.**
감사 프로브가 `showToast`만 가로채고 `window.alert`는 보지 않아 생긴 착오다. 실제 앱은
`js/07-table-render-modals.js:1042`에서 `alert('종목명을 입력해주세요.')`를 띄운다.
**코드를 고치지 않았고, PM이 "결함 없음으로 종결"로 확정했다.** 다시 열지 않는다.

### 4. 「위험 관리」 영역 삭제 — PM 최종 결정

PM이 처음 지시한 것은 "위험 관리 영역을 위험점수 ⓘ 팝업으로 **이동**"이었다. 조사 결과 **이동할 정보가
이미 ⓘ 팝업 안에 전부 있었고**, 남는 작업은 화면에서의 제거뿐인데 그 제거가 기존 PM 결정 2건과
정면으로 충돌했다 — ① §46 TXT-46-2(제목 「위험 관리」 고정) ② V1.3 P1-1(`#riskScopeNote` 상시 노출).
임의 진행하지 않고 `[POLICY CONFLICT]`로 보고했고, **PM이 "삭제"로 최종 결정**해 아래를 실행했다.

| 대상 | 조치 |
| --- | --- |
| `<h3>⚠️ 위험 관리</h3>` 제목 블록 | `index.html`에서 **제거** |
| `#riskScopeNote` (진단 대상 고지) | `index.html`에서 **제거** · `js/03`의 죽은 `setText` 호출도 제거 |
| ⓘ 팝업 `#portfolioRiskInfoModal` | **변경 없음** — 같은 설명이 이미 들어 있다 |
| 위험 경고 팝업 `riskAlertModal`의 진단 대상 줄 | **유지** — 별도 고지이며 삭제 대상 아님 |

**개정된 기존 정책 2건** (SoT §52-13에 기록)
- **V1.3 P1-1** — "메인 RISK 카드에 `#riskScopeNote` 상시 노출"은 개정됐다. 범위 고지는 ⓘ 팝업과
  위험 경고 팝업 두 자리에 남는다. §50-18 보존 목록의 해당 항목은 §52-13으로 대체된다(취소선 표기).
- **§46 TXT-46-2** — 화면 명칭 4개 중 「위험 관리」 제목 항목이 빠진다(나머지 3개와 옛 이름 금지는 유지).

**바뀌지 않은 것**: 위험점수 계산 · 등급 · 6대 요인 · 진단 대상 집합
(`RISK_ELIGIBLE_CATEGORIES = ['주식','ETF']`) · Portfolio/Market/Tracking Beta · Bond Risk ·
위험 감지 건수 · 경고 발생 조건 · Risk 화면의 나머지 카드 배치.

---

### 5. 주요 구현 위치

| 파일 | 내용 |
| --- | --- |
| `js/09-price-fx-risk-engine.js` | `resolveMarketRiskBenchmark()` 재작성(D-2 핵심) · `riskListingMarketOf()` · `riskExposureFactsOf()` 신설 · holding record에 `exposureMarket`/`exposureStructure` 추가 |
| `js/10-risk-translation-alerts.js` | `RISK_BENCHMARK_MARKET_LABEL` · `benchmarkMarketLabel()` · `betaBenchmarkMixHtml()`(「기준시장 구성」) · `bondAssetClass` 사유 문구 · 추적 베타 툴팁 정정 · 행잡기 19곳 · `tap44` |
| `js/28-exposure-master.js` | 2건 변경 — 360200.KS(fxExposure/hedgeStatus/conversionMethod/근거 추가 → RESOLVED) · 472170.KS(hedgeStatus 추가) |
| `js/19-monte-carlo-ui.js` | UX-1 — `MC_USER_REASON_RULES`(13) · `monteCarloUserReason()` · 실행 전 preflight |
| `js/06-transactions.js` | UX-3 — `notifyManualAssetMismatchAfterSave()` |
| `js/02-dashboard-kpi.js` | UX-7 — `kpiTotalValueInline` · "+0.01% 미만" |
| `index.html` | `.tap44` CSS · `min-height:44px` · UX-7/UX-9 문구 · T-2/T-3/A-2/A-3 · **위험관리 영역 삭제** |
| `js/03-filters-charts-tabs.js` | 죽은 `setText('riskScopeNote', …)` 제거 |
| `js/04-rebalancing.js` | UX-4 검색 안내문 2곳 |
| `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` | §51(D-2) · §52(감사+UX) · §52-12(팝업 잔여) · §52-13(A-1 종결 + 위험관리 삭제 + 정책 개정) · §50-18 취소선 |

**⚠️ `.tap44`의 제약 (되돌리지 말 것)**: `::after`를 `width:100%; height:44px`로 **세로 방향만**
확장한다. `width:44px`로 가로까지 넓히면 "가로 넘침 0" 계약이 깨져 E2E 15건이 실패한다(실측 확인).

### 6. 신규/갱신 테스트

- **신규**: `test/d2-market-beta-policy.test.js`(22) · `e2e/113-d2-market-beta.spec.js`(5) ·
  `e2e/114-final-ux-fixes.spec.js`(14)
- **갱신**(계약을 없애지 않고 확인 지점만 ⓘ 팝업으로 이동): `test/risk-engine` · `risk-fx-krw` ·
  `risk-honesty` · `integrated-benchmark-index` · `exposure-master-activation` · `wording-review` ·
  `e2e/40` · `72` · `79` · `101` · `103` · `107` · `111` · `smoke`

---

### 7. 최종 검증 결과 (Release 직전 실측)

| 게이트 | 결과 |
| --- | --- |
| Unit (`npm test`) | **718 / 718 PASS** |
| E2E (`npx playwright test`) | **1,105 / 1,105 PASS (12.2m · failed 0 · flaky 0)** |
| ESLint | **0 error** |
| Data Guard | **PASS** |
| Release Guard | **PASS (v266)** |
| Secret Scan | 1건 검출 — **기존 항목**(`js/01-core-state.js:251` `KIS_CLIENT_SHARED_SECRET`). v264 이전부터 존재하며 코드 주석에 봇 스캔 임계값 용도로 문서화되어 있다. 이번 변경으로 생긴 것이 아니다. |

**Risk 회귀** (`scripts/closeout/regression-harness.js`) — 승인 baseline과 **완전 일치**

```
score=45  vol=14.83527456  VaR=-1.075213608  CVaR=-1.211565192
MDD=-2.662509179  corr=0.9022471287  beta=0.931428547
```

**Monte Carlo 회귀** (`scripts/closeout/measure-mc.js`) — 두 시나리오 모두 **변동 0**

- p10 / p50 / p90 / mean 변화율 전부 **0.00%**
- μ fingerprint `af875582fc001dc2` · `a36f5ba2112d4d44` — 동일
- σ 변경 **0건** · NaN **false** · Infinity **false** · null **0건**

**Bond** — Bond Risk 계산식 · Duration · Modified Duration · ±100bp 무변경. D2-Q1은 *주식 시장지수
베타 대상에서 제외*하는 변경일 뿐 채권 위험 계산에는 손대지 않았다.

**Return Key** — 계산 · 매칭 정책 무변경. 회귀 측정값 동일.

**측정 파일**: `docs/closeout/measurements/mc-d2-market-beta.json` · `mc-final-v266.json` ·
`risk-d2-market-beta.json`

---

### 8. Production Release 상태

- push: `origin/main` normal fast-forward. **force · `--force-with-lease` · history rewrite · reset ·
  rebase 전부 사용하지 않았다.**
- tag `v266` 생성.
- GitHub Pages 배포 후 Production smoke 수행(상세는 최종 보고 참조).

### 9. 남은 NOT VERIFIED 항목

- **KIS 실계좌 실시간 연동** — 자동화 테스트는 mock/fixture 기준이다. 실제 KIS 응답을 이용한
  end-to-end는 사용자 환경에서만 가능하며 이번 릴리스에서 실환경 재검증을 수행하지 않았다.
- **실제 사용자 데이터에서의 장기 사용** — 테스트는 전부 익명화·합성 데이터(ZZ 접두어) 기준이다.
- **iOS Safari / 실제 단말 PWA 설치 동작** — Playwright(Chromium) 기준으로만 검증했다.
- `Calibration 4c` (`test/monte-carlo-calibration.test.js:128`) — 시드 없는 `Math.random()`을 써서
  드물게 흔들린다. **이번 변경과 무관한 기존 성질**이며 연속 3회 재실행 전부 PASS를 확인했다.

### 10. 프로젝트 종료 상태

**v266으로 프로젝트를 종료한다.** 대장(§51 · §52)의 미결항목은 전부 종결됐고, PM이 Release와
Closeout을 최종 승인했다. 다음 작업은 새 PM 지시가 있을 때 새 프로젝트로 시작한다.

**다음 세션이 지켜야 할 것**
1. 시작 전 `git pull` — 이 파일 맨 위 절이 가장 최신이다.
2. `.claude/launch.json`은 사용자 로컬 변경이다. **수정 · 복원 · 삭제 · commit 금지.**
3. 실제 사용자 금융정보 · KIS credential을 소스 · fixture · 로그 · 스크린샷에 넣지 않는다.
4. Risk 계산식 · Risk Model · Beta 엔진 · Bond Risk · MC 엔진/seed/분포/상관 · Return Key ·
   Macro · CMA · Exposure Master 범위 · 데이터 SoT는 PM 승인 없이 변경하지 않는다.
5. 정책 충돌 · SoT 불명확 · 데이터 손실 가능성 · 보안 문제를 발견하면 임의 구현하지 말고
   `[POLICY CONFLICT]`로 STOP 보고한다.

---

## 🚀 v264 Release 준비 완료 — Bond Stage 2(KIS) · 포트폴리오 위험 안내 UI · 전체 통합검증 (2026-09-21 · 위 v266 절이 더 최신)

> **APPLICATION VERSION: v264 / RELEASE 준비 완료 · push 안 함 · deploy 안 함 · tag 없음**
> 로컬 `main` 커밋 3건: Stage 1 `7600e17` · 인계장 `f829233` · v264 `46792ca`.
> ~~**다음 세션은 여기서 시작한다.**~~ → **이 기록은 종료됐다.** v264는 v265 · v266으로 이어졌고,
> v266에서 실제 Release · tag · deploy까지 완료했다. 현재 상태는 맨 위 v266 절을 본다.

### 한 문장

채권을 거래내역으로 관리하고(Stage 1), 그 위에 KIS 시장정보를 붙여 채권 위험을 시장가로 평가하며
(Stage 2), 위험점수 안내를 정리했다. **Risk Score · Beta · MC · Return Key · Macro 계산은 바뀌지 않았다.**

### Bond Stage 2 — PM 최종 승인 사항 (재설계 금지)

- **Bond Risk valuation**: `VALID MARKET → MARKET`, `MARKET unavailable → PURCHASE`. (BOND-41)
- **가중평균 Modified Duration 변화 승인**: PURCHASE **7.920540** → MARKET **7.148548**.
  MARKET 도입으로 가중치가 시장가치 기준이 된 정상 결과다. **PURCHASE 기준으로 되돌려 고정하지 않는다.**
  채권별 Duration · Modified Duration · ±100bp **계산식은 무변경**이고 값도 비트 단위로 동일하다.
- **BOND-42** bond-price는 `rt_cd`만으로 판정하지 않는다. 실측: 없는 ISIN에도 `rt_cd "0"` ·
  "정상처리"로 답하면서 값이 전부 0이고 `stnd_iscd`가 빠진다. stnd_iscd 존재 · 요청 ISIN 일치 ·
  유효 가격 · 유효 가격기준액면을 모두 통과해야 MARKET이다.
- **BOND-43** 거래 quantity는 액면 10,000원 단위 유지. 가격기준액면은 별도로 처리한다.
- **BOND-44** 가격기준액면은 **종목마다 응답 자체로 확인**한다(가격 ↔ 수익률 ↔ 발행조건 대조).
  후보는 1,000 · 10,000 · 100,000 · 1,000,000뿐이고 2배 이내일 때만 확정. 확인 안 되면 PURCHASE.
  국고채에서 본 10,000을 **다른 채권에 일반화하지 않는다**.
- **BOND-45** 유효하지 않은 시세를 0원 · 임의값으로 Bond Risk에 반영하지 않는다.
- **BOND-46** 이 변경은 valuation source에 한정한다. Beta · MC · Return Key · Macro · Equity Risk 무변경.

### KIS 실측으로 확정된 것 (2026-09-21 · 운영 Worker 직접 호출)

- `/api/kis/bond-info` (search-bond-info · CTPF1114R · PDNO=ISIN · PRDT_TYPE_CD=302)
- `/api/kis/bond-price` (inquire-price · FHKBJ773400C0 · FID_COND_MRKT_DIV_CODE='B')
- **과거 코드(`70c49b3`)의 추정 필드명은 bond-info 8개 중 8개가 틀렸다** — 한 개도 가져오지 않았다.
  실제: `ksd_rcvg_bond_srfc_inrt`(표면이율) · `rdpt_dt`(만기) · `issu_dt` · `int_caltm_mcnt` ·
  `ksd_bond_item_name` · `bond_clsf_kor_name` · `pdno` / 시세는 `stnd_iscd` · `bond_prpr` · `ernn_rate`.
- 날짜는 YYYYMMDD이고 **값 없음은 `"00000000"`**(null 아님).
- `iso_crcy_cd`가 **빈 문자열로 오는 채권이 실제로 있다** → 그때는 기존 통화를 덮어쓰지 않는다.
- **발행인명 필드가 없다** → issuer는 null. `padf_plac_hdof_name` · `krx_issu_istt_cd` ·
  `bond_clsf_kor_name`을 issuer로 쓰지 않는다.
- 가격 단위 = **액면 10,000원당 원화**(이론가 대조 편차 −0.53%, 100 기준이 아님).
- 권한 오류 0건. 캐시 적중 확인(발행정보 30일 · 시세 20분) — 같은 ISIN을 반복 호출하지 않는다.
- ⚠ **Worker는 사용자가 이미 배포했다. 임의로 다시 배포하지 않는다.**

### 이번에 바뀐 화면

- 점수 이름 → **「포트폴리오 종합 위험점수」**(표시 명칭만. 점수 · 등급 계산식 무변경).
- 6대 요인 설명을 카드 위쪽에서 **점수 옆 (i) 팝업**(`#portfolioRiskInfoModal`)으로 옮겼다.
- **`#riskScopeNote`는 옮기지 않았다.** V1.3 P1-1(v226 RELEASE)이 "진단 대상 고지는 숨김 · 툴팁이
  아니라 상시 노출"로 확정했고 `e2e/40` "5" · `e2e/72` A-1이 고정하고 있다. 팝업에도 같은 내용을
  넣되 화면의 한 줄은 남겼다. **다음 세션도 이 줄을 팝업으로 옮기지 않는다.**
- (i) = "이 점수가 무엇인가" / [🔍 세부내용] = "실제로 계산된 수치". 역할을 합치지 않는다.
- 채권 위험 카드에 **평가 기준 한 줄**(시장가 / 매입원가 / 혼합 + 사유)이 추가됐다.

### 문구 정합성 감사에서 고친 것 (4건)

1. 자산 상세의 채권 안내가 Stage 2 이전을 전제로 했다 → 이 화면 현재가는 여전히 자동 갱신되지
   않지만 채권 위험 카드는 조회한 시장가로 평가한다는 사실을 함께 적었다.
2. 채권 위험 카드의 "이 값은 … 모형값"이 바로 위 「평가 기준: 시장가」를 가리키는 것처럼 읽혔다
   → "금리 민감도(듀레이션)는 …"으로 대상을 못박았다.
3. 점수 계산 불가 안내만 옛 이름이었다 → 「포트폴리오 종합 위험점수 계산 불가」로 통일.
4. 자산 폼 ISIN 안내가 공공데이터 조회를 단정했다(그 원천은 현재 닿지 않는다) → 닿지 않으면
   직접 입력하라고 적었다. **동작은 바꾸지 않았다.**

### 검증 결과 (v264 bump 이후 재실행)

Unit **681/681** · E2E **1,077 중 1,076** · ESLint 0 · Data Guard PASS · Secret Scan 0 ·
**Release Guard PASS(v264)** · MC baseline **P10 · P50 · P90 · Mean 전부 0.00% · μ지문 동일 · σ 0**
(두 시나리오) · Risk 회귀 하네스 **779건 = v263 승인값과 동일(추가 차이 0)**.

**E2E 실패 1건은 `e2e/78-p1-1-sync-direction.spec.js`다.** v235부터 존재하는 **알려진 간헐 실패**이며
이번 변경과 무관하다. 이번 세션에서 두 번 관찰됐고(T-03 / T-06~T-08, 매번 다른 테스트)
**두 번 모두 단독 재실행 16/16 PASS**로 확인했다. Release Blocker로 취급하지 않는다.
테스트를 삭제 · skip하지 않았다.

### 통합검증 (`e2e/111` 17건) — 가상 포트폴리오 하나로 끝에서 끝까지

국내주식 2 · 해외주식 1 · 국내ETF 1 · 해외ETF 1 · 채권 1(거래기반) · 현금 KRW/USD · 부동산 1.
거래내역 → Position → Asset Sync → Bond Position → Bond Risk → Portfolio Risk → Beta →
Return Key → MC Input 전 구간이 같은 수를 가리키는 것을 고정했다.
대표 실측: 거래 1건 → Position 1,000@9,800 → Asset(채권 · ledger) 1,000 →
BondPosition(LEDGER · 액면 10,000,000 · 매입원가 9,800,000) →
BondRisk(MARKET · 6,785,000 · 기준액면 10,000) · Equity Risk 대상 아님 · 중복 레코드 0.
MC는 보유가 아니라 **목표비중**에서 instrument를 만든다(실측) — 채권 비중 0.3이 사라지지 않고
σ가 NaN이 되지 않는 것을 고정했다.

### 손대면 안 되는 것 (v263 · Stage 1 항목에 더해)

- **`.claude/launch.json`** — 사용자 로컬 변경. 이번에도 수정 · 스테이징 · 커밋하지 않았다
  (mtime 2026-09-08 22:35:15). working tree에 ` M` 그대로 둔다.
- Bond Stage 2 구조를 재설계하지 않는다: MARKET/PURCHASE · price basis 로직 · 가중평균
  Modified Duration 변화 · 개별 Duration · ±100bp.
- KIS raw response · 조회한 시세를 저장소나 영구 저장소에 넣지 않는다.
- Worker를 임의로 다시 배포하지 않는다(필요하면 PM 보고 후 중단).
- `#riskScopeNote`를 팝업으로 옮기지 않는다(P1-1).
- `baseline/v262`를 덮어쓰지 않는다.

### 다음 단계

**PM의 최종 Release 승인 → push → GitHub Pages deploy → production smoke.**
승인 전까지 push · deploy · tag를 하지 않는다.

### 남은 OBSERVE

- `e2e/78` 간헐 실패(위).
- 자산 폼의 채권 [조회]는 여전히 공공데이터를 쓰고 그 원천은 닿지 않는다. KIS 조회는 거래 입력
  화면에만 연결돼 있다. 자산 폼까지 KIS로 바꾸는 것은 **기능 추가**라 이번 범위 밖으로 두고
  문구만 정확히 고쳤다.
- `computeBondYields`의 "오늘 시장가격이 없습니다(채권 시세는 저장하지 않습니다)" 문구는 현재
  화면에서 호출되는 경로가 없다(UI 호출부 0건). 사실도 여전히 맞아 건드리지 않았다.
- 채권 위험 팝업의 6대 요인 한 줄 설명과 [세부내용]의 요인별 점수 설명은 개념이 겹친다. PM 지시가
  팝업에 6대 요인을 넣으라고 명시했고 두 글의 목적(정의 vs 계산결과)이 달라 그대로 두었다.

---

## 🧾 Bond Transaction Core — Stage 1 완료 · 커밋됨 (2026-09-21)

> **APPLICATION VERSION: v263 유지 · RELEASE 안 함 · push 안 함 · deploy 안 함**
> 로컬 `main` 커밋 2건만 있다: 구현 `7600e17` + 이 인계장.
> (Stage 1 시점의 기록이다. 그 뒤 Stage 2와 v264 준비가 끝났다 - 위 절을 본다.)

### 무엇이 바뀌었나 — 한 문장

채권을 **자산관리 화면에서 총액을 직접 고치는 방식**에서 벗어나 **실제 거래내역이 보유의 유일한
원천**이 되게 했다. 구조: `Bond Master → Transaction → Transaction 파생 Position → 자산관리 · Bond Risk · MC`.
**KIS는 Position의 원천이 아니라 기본정보 · 가격 Provider일 뿐이고, 이번 단계에서 손대지 않았다.**

### 정책(SoT) — §49 신설

`docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§49**에 PM FINAL POLICY **BOND-01 ~ BOND-40**을
조항으로 편입했다(CLAUDE.md Governance §5 - 정책은 구현과 같은 변경단위로 SoT에 들어온다).
§47-7(Bond Domain V1)은 폐기되지 않았다 - 그 절의 4계층(A 공식 발행조건 / B 사용자 보유 / C 시장 /
D 파생)은 그대로이고, 이번에 바꾼 것은 **B 계층의 원천**뿐이다.

### 구현된 것 (전부 실제 동작 검증 완료)

| 항목 | 위치 |
|---|---|
| ISIN(ISO 6166) identity - 새 필드 없이 기존 `ticker` 칸에 담는다 | `js/01` `isBondIsin()` |
| `classifyCategory` ISIN 예외 → 무조건 '채권' | `js/01` |
| 액면 1만원 단위(`faceAmount = quantity × 10,000`) | `js/29` `BOND_FACE_UNIT` · 환산 2종 |
| 거래 파생 Position 해석(LEDGER / MANUAL / NONE + closed) | `js/29` `resolveBondHolding()` |
| 거래 폼 자산군 선택 · 채권 전용 칸 · 불일치 저장 차단 | `index.html` · `js/06` |
| Bond Master 조회(로컬) · 저장 시 upsert | `js/06` `findBondMasterByIsin()` · `upsertBondMasterFromTxForm()` |
| 계좌 목록을 실제 데이터에서 생성(자동 정규화 금지) | `js/06` `refreshAccountTypeDatalist()` |
| legacy 수동 채권 ↔ 거래 충돌 차단(수동 → 거래 방향) | `js/06` `findConflictingManualBond()` |
| 자산 [최초등록] ↔ 거래 관리 채권 중복 생성 차단(반대 방향) | `js/07` assetForm submit 가드 |
| Bond Risk 가중 PURCHASE 원천 교체 · 전량매도분 제외 | `js/29` `computeBondRiskSummary()` |
| 듀레이션 · 수익률에도 거래원장 관통 | `js/29` `computeBondDuration()` · `computeBondYields()` |
| 전량매도 후 현금흐름 CLOSED | `js/29` `buildBondCashFlows()` |
| 채권 레코드 백업 · 기기 간 동기화(id + `updatedAt` LWW + 삭제 기준선) | `js/12` · `js/01` `LS_SYNC_MERGED_BOND_IDS` |
| 자산 삭제 시 유령 채권 레코드 정리(거래 남아 있으면 유지) | `js/08` `cleanupOrphanBondPositionForAsset()` |

매수 · **추가매수 합산** · 부분매도 · 전량매도 · **거래 수정/삭제 재계산**은 기존 원장 로직
(`computePositionsAndRealizedPnL` · `syncAssetsFromTransactions`)을 **그대로 탄다 - 재구현하지 않았다**.

### 사용자 요구사항 실측 결과 (PM 추가 확인 지시 · `e2e/109`)

**과거 거래일 입력** — 거래일 관련 validation은 코드에 아예 없다(과거 · 미래 모두 차단 없음).
기존 보유 채권을 과거 매수일로 재구성할 수 있다.

| 입력 날짜 | 수량 | 단가 | 저장 |
|---|---|---|---|
| 2024-01-15 | 300 | 9,800 | ✓ |
| 2024-06-20 | 500 | 10,100 | ✓ |
| 2025-03-05 | 200 | 10,400 | ✓ |

→ Transaction 3건 · 날짜 그대로 보존 · **quantity 1,000 · faceAmount 10,000,000 ·
purchaseAmount 10,070,000** · 채권 레코드 1개 · 자산 1개(채권 · ledger) ·
듀레이션 커버리지 100%(수정듀레이션 5.0169).
이어서 오늘 400좌 부분매도 → 잔량 600 · 액면 6,000,000, 과거 매수 3건은 그대로.

**자산 화면 직접 수정 방지** — 경로를 전수 확인했다.

| 경로 | 결과 |
|---|---|
| 자산 상세 [수정] · [삭제] | 숨김(거래 추적 자산) |
| 자산관리 목록 인라인 편집 | 입력칸 0개(읽기 전용) |
| 자산 레코드를 9,999로 강제 변경 후 부팅 재계산 | 1,000으로 복구 |
| 자산 폼 [최초등록]으로 같은 채권 재등록 | **차단**(아래 참고) |

> ⚠ **이번에 잡은 결함 1건.** 수정 전에는 자산 폼 [최초등록]으로 같은 `ISIN + owner + account`를
> 만들 수 있었고, 그러면 채권 레코드가 둘로 갈라져 **Bond Risk가 같은 채권을 두 번 셌다
> (count 1 → 2)**. 보유수량 자체는 원장이 이겨서 어긋나지 않았지만 포트폴리오 수준 채권 노출이
> 두 배가 됐다. `js/07` assetForm submit 선두 가드로 차단했고, BOND-09(수동 → 거래)와 합쳐
> **양방향 모두 막혀 "한 채권은 한 가지 방식으로만 관리된다"**가 성립한다. §49-2에 조항으로 적었다.

### 검증 결과 (커밋 시점 · 전부 실제 실행)

Unit **643/643** · E2E **1050/1050**(11.6분) · ESLint 0 · Data Guard PASS · Secret Scan 0 ·
MC baseline(release263 → bond-stage1) **P10 · P50 · P90 · Mean 전부 0.00% · μ지문 동일 · σ 변경 0**
(equityOnly · withSyntheticBonds 둘 다) · Risk 회귀 하네스 **779건 = v263 승인값과 동일(추가 차이 0)**.
측정 기록: `docs/closeout/measurements/mc-bond-stage1.json`.
새 테스트: `test/bond-transaction-core.test.js`(23) · `e2e/108`(12) · `e2e/109`(6, PM 추가 확인).

**Release Guard는 FAIL이다 — 의도된 상태다.** "APP_SHELL이 바뀌었는데 CACHE_NAME이 v263 그대로"만
지적한다. 이번 단계는 version bump 금지였으므로, **Release 단계에서 v263 → v264로 함께 올리면 해소된다.**
이 FAIL을 없애려고 임의로 버전을 올리지 않는다.

### PM 확정 사항

- **BOND-10 계좌 입력은 `<datalist>` 방식으로 PM 승인 완료.** 순수 `<select>`로 바꾸지 않는다
  (바꾸면 목록에 없는 새 계좌를 만들 수 없고, 이 입력칸을 직접 채우는 기존 E2E 4개도 함께 고쳐야 한다).
- **KIS Stage 2 미착수.** `/api/kis/bond-info` · `/api/kis/bond-price` 복원은 다음 단계이며,
  **과거 코드(`70c49b3`)를 그대로 복사하지 않는다** - 실제 raw response 확보 → 필드 · 단위 · 날짜 검증 →
  호출량 검증 후 현재 구조에 맞게 재작성한다(되돌린 이력 `e9b33cb`의 원인 2가지가 미해결이라서).

### 손대면 안 되는 것 (v263 항목에 더해)

- **`.claude/launch.json`은 사용자 로컬 변경이다.** 이번에도 수정 · 복원 · 커밋하지 않았고,
  working tree에 ` M` 상태로 그대로 남아 있다. 다음 세션도 건드리지 않는다.
- `baseline/v262`를 덮어쓰지 않는다(`freeze-baseline.js`는 `--verify`로만).
- Bond Risk 모델 · MC 수식 · Beta 정책 · Macro · Return Key 정책을 바꾸지 않는다.
- 새 Bond Data Provider · Account Master/ID · Transaction category schema를 만들지 않는다.
- 6자리 채권 종목코드 조회는 원천이 없다(범위 밖 · BOND-39).
- 쿠폰 수령 회계 · 세무회계 · 신용위험 수치화 · manual bond 강제 전환은 범위 밖이다.

### 다음 단계 — PM 결정 필요

**Stage 2(KIS 복원)와 Release(v263 → v264) 중 무엇을 먼저 할지 PM이 정한다.**
Release를 고르면 version bump + Release Guard 통과 + production 배포 + smoke 순서로 진행한다.

### 추가 검토사항 (이번 범위 밖 · 비차단 · 기록만)

- **자산 엑셀 업로드**는 자산 화면이 아니지만 ledger 자산의 수량을 잠시 덮어쓸 수 있다.
  `positionSource='ledger'`라 다음 재계산(부팅 포함)이 원장 값으로 되돌리는 것을 실측 확인했다.
  항구적 불일치는 생기지 않지만, 되돌아가기 전까지 화면에 다른 숫자가 보인다. 필요하면 별도 지시.

---

## 🏁 v263 릴리스 완료 — 데이터 업데이트 거버넌스 · 프로젝트 종료 (2026-09-20)

> **APPLICATION VERSION: v263 / RELEASED · production 배포 완료 · smoke 완료**
> main `c800a21`(릴리스 `56f0437` + 자동화 커밋 2건) · production `https://key4125-netizen.github.io/jasan/` v263
> (이 절은 v263 릴리스 시점의 기록이다. 그 뒤 진행된 Bond Stage 1은 위 절을 본다.)

### 무엇이 배포됐나 — 두 겹이다(중요)

이번 push는 v263의 §48 변경만 나간 것이 아니다. **main이 v262(`d4459a7`)에 멈춰 있었기 때문에,
`integration/v262-closeout` 브랜치에 쌓인 28커밋 전체가 이번에 처음 운영에 도달했다.**

1. **v262 종결 프로젝트 본체**(이번에 처음 운영 반영) — Index Master · Exposure Master EM-2026.2 ·
   D-11 HOME_COMMON v2 · D-06 · C-1 CMA-2026.2 · C-3 지표별 관측기간(250/500/750) ·
   D-7/D-9 스트레스 실측 낙폭(원화 표 포함) · BOND-1~5 Bond Domain V1 · F-7 · Q-1 저장 복원력 ·
   B-1~B-4 Worker 보안 · G-1~G-4.
   → **운영 계산 결과가 의도대로 바뀐다**(회귀 하네스 기준 779건 · 전부 승인된 변경).
   대표 예: 삼성전자 Benchmark가 `exposureMaster → KOSPI`로 확정되고, AAPL·GOOG도
   HOME_COMMON 근거로 `NASDAQ` 확정된다(배포 전 운영 v262에서는 `listingDomicileUnconfirmed`였다).
2. **v263 §48 데이터 업데이트 거버넌스**(이번 신규) — 아래.

### v263에서 새로 생긴 것 — 종목 마스터 Diff Gate (체크리스트 §48)

`data/ticker-master.json`은 매달 자동 갱신되는데, 이 파일이 **Risk Benchmark 판정**을 바꾼다
(js/09:725-730 — 상장 거래소 + `looksLikeFundName(자산명 + 마스터 nameKr + nameEn)`).
즉 앱 버전을 올리지 않아도 사용자의 베타 · 위험등급 · 스트레스 손실이 달라질 수 있었다.

- `scripts/update-ticker-master.js`는 `TICKER_MASTER_OUT`가 있으면 그 경로에 쓴다(수집·파싱 로직 무변경).
- 워크플로가 **임시 파일**에 먼저 만들고 `scripts/ticker-master-diff-gate.js`가 변경량을 본다.
- 임계값(PM 확정): 신규 1000 · 삭제 500 · 거래소 10 · 이름 1000 / 신규·삭제 5% · 이름 10% /
  **무조건 STOP**: 국내 KOSPI↔KOSDAQ 이동 · 핵심 58종목(Exposure Master) 판정 영향 ·
  국내 종목 `looksLikeFundName` 판정 뒤집힘.
- STOP이면 **마스터를 교체하지 않고** 감사만 커밋한 뒤 작업을 실패로 끝낸다.
  **강제 통과 플래그는 없다** — 사람이 감사를 확인하고 원인이 해소되면 `workflow_dispatch`로 재실행한다.
- 감사 원장: `docs/closeout/ticker-master-audit.json`(`auditId` = `TMG-<UTC>-<지문>`, 커밋 메시지에 포함).
- 판정 함수는 앱 코드를 그대로 빌려 쓴다(`test/risk-sandbox.js` 경유) — 키워드 목록을 복사하지 않았다.
- rollback은 Git revert. **클라이언트 localStorage 20일 캐시 제약은 그대로다**(캐시 무효화 미구현 · PM 확정).

### P-2 자동화 복귀 · 최초 실행 (전부 success)

| 워크플로 | run | 결과 |
|---|---|---|
| Update ticker master | 35511133269 | Diff Gate 첫 가동 · 16,731→16,731(전 항목 0) · **APPLY** · `TMG-20260920T123722Z-d22150` · 커밋 `574bef4` |
| Update USD/KRW (H.10) | 35511194823 | **사상 첫 자동 실행** · 2000-01-03~2026-09-11 · 6,965행/유효 6,693 · 회귀가드 3항목 PASS · 커밋 `c800a21` |
| CMA update check | 35511219990 | **사상 첫 자동 실행** · 원천 6곳 확인 주기 전이라 건너뜀 · Guard 통과 · **자동 ACTIVE 없음**(CMA-2026.2 유지) |

⚠ CMA는 fetch·parse·validate 경로가 아직 한 번도 돌지 않았다(주기 때문). **다음 정기 실행(매월 3일)이 그 경로의 첫 가동**이다.

### 확정된 정책 4건(§48)

- **§48-1** 종목 마스터 Diff Gate(위)
- **§48-2** 거래 엑셀 가져오기 · 거래 직접 저장/삭제는 **원장 기준으로 legacy 자산을 재계산한다**(확정).
  자동 경로(부팅 `js/14` · 클라우드 병합 `js/12`)는 예전대로 legacy를 보호하고,
  `positionSource==='manual'`은 **모든 경로에서** 보호된다. §17-2 B-7의 "가능성" 표현은 종결됐다.
- **§48-3** Q-2 일별 스냅샷 = **SOLVED_WITH_CONSTRAINT**. 보존 상한 기능은 없다(연 약 140KB · Q-1이 저장 실패를 흡수).
- **§48-4** FX-P1 · UX-P1 = **정의되지 않은 로드맵 단계로 종결**. 과거 범위를 추정해 복원하지 않는다.

### 검증 결과 (배포 후 재실행)

Unit **620/620** · E2E **1032/1032** · ESLint 0 · Data Guard PASS · Secret Scan 0 ·
Release Guard PASS(v263) · Ledger 69건 OPEN 0 · PM 결정 필요 0 ·
MC invariant 4지표 **0.00%** · μ지문 동일 · σ 변경 0 ·
Risk 회귀 **779건**(778 + 1) — 늘어난 1건은 `tickerMaster.generatedAt` 타임스탬프뿐이다(계산 변화 아님) ·
freeze-baseline `--verify` 18건 CHANGED(16 + 자동화가 갱신한 FX·ticker 2건) · **baseline/v262는 덮어쓰지 않았다**.

Production smoke: v263 표시 · 캐시 `smart-asset-manager-v263` 단독(v262 삭제됨) · SW 갱신 정상 ·
CMA-2026.2 · 원장 58 · Index Master 11 · 관측창 250/500/750 · 스트레스 표 6/4/6/4(KOSPI 2020 −35.71) ·
Benchmark 삼성전자 KOSPI(exposureMaster) · AAPL·GOOG NASDAQ(HOME_COMMON) ·
Return Key 삼성전자 KOSPI 7% · BOND.STOCK 0% + 가정없음 경고 · Bond 도메인 함수 적재 ·
CDN 9종 전부 로드 · Worker 3종 실호출(KIS 200 · asset-proxy 200 · sync 404 not_found) · H.10 200.

### 대장 최종 상태 — 69건

SOLVED 49 · SOLVED_WITH_CONSTRAINT 13 · NOT_AVAILABLE 4 · EXTERNAL_ACTION_REQUIRED 3
**OPEN 0 · HOLD 0 · BACKLOG 0 · PM_DECISION_REQUIRED 0 · 미판정 0**

남은 EXTERNAL 3건(전부 릴리스 비차단)
- **G-5** KIS 영문 혼합 종목코드(0052D0) 수용 여부 — KIS 문의/마스터파일 확인 필요
- **P-7** 보안 연락처 환경변수 등록(선택) — 구조는 완료
- **P-9** 최종 Production Baseline — **v262 기준선은 보존했다.** v263 기준선을 새로 뜰지는 PM 결정 사항이며,
  `freeze-baseline.js`를 인자 없이 실행하면 v262 기준선을 덮어쓴다(779건 분류 근거가 사라진다) — **하지 말 것**

### 다음 세션이 알아야 할 것 / 손대면 안 되는 것

- `.claude/launch.json`은 이번에도 **손대지 않았다**(기존 사용자 변경 그대로 · blob `2a39711674f3af2df32a46825454020b34599670`).
- `baseline/v262`를 덮어쓰지 않는다. `freeze-baseline.js`는 `--verify`로만 쓴다.
- Diff Gate에 **bypass 플래그를 추가하지 않는다**. STOP은 사람이 확인하고 재실행으로 푼다.
- 임계값 6개는 PM 확정값이다 — 코드에서 조정하지 않는다(`test/ticker-master-diff-gate.test.js`가 고정).
- CMA 자동 ACTIVE 전환을 만들지 않는다. 워크플로 Guard가 `active.json` · `js/26` 변경을 막는다.
- 착수 금지 유지: AI · 새 Risk Score · Macro→Risk 정량 결합 · FX stochastic · 복잡한 Bond 모델 ·
  새 자산군 · Expert 설정 · 대규모 sector map 확장 · 새 Macro 지표 · 새 자동화 영역.
- 기존 OBSERVE 유지: `e2e/78` T-03 간헐 실패(v235부터 · 오늘 2회 중 1회 재현) · 터치타깃 24/20/25px ·
  OBS-2/3/4 · 구 키 `sam_daily_backfill_done_ids_v1` 잔존 · asset-proxy 요청 수 제한 부재(B-3 범위 밖 · 비차단).
- §46-4 수기 Risk fixture 고정값은 C-3(관측기간 변경)으로 **반드시 달라진다**. 실제 보유 데이터로
  다시 재서 새 기준값을 기록해야 한다 — 과거 값과 다르다는 이유로 실패로 보지 않는다(EXPECTED CHANGE).

---

## 🚦 (이전 기록) 릴리스 대기 — B-1 외부 조치만 남음 (2026-09-20 · 위 절이 더 최신)

> 상태: **[EXTERNAL ACTION PENDING]** · 버전 v262 유지 · 배포 없음 · main `d4459a7` 무변경
> 내부 구현 · 검증은 전부 끝났다. **릴리스를 막고 있는 것은 Cloudflare 작업 하나뿐이다.**

**지금 막혀 있는 것 — B-1(사용자 작업)**
운영 Worker 3종이 아직 **옛 코드**다. 비밀값 없이 상태코드만 확인한 실측(2026-09-20):

| Worker | 허용 Origin | 목록 밖 Origin | 판정 |
|---|---|---|---|
| kis-proxy | 401 · `ACAO: *` | 401 · `ACAO: *` | 비밀키 검사는 동작 · **CORS 허용 목록 미적용** |
| asset-proxy | 200 · `ACAO: *` | **200 · `ACAO: *`** | 아무 사이트나 이 프록시를 쓸 수 있다 |
| sync | 404 · `ACAO: *` | 404 · `ACAO: *` | 미적용 |

→ 저장소 코드와 테스트는 완료됐지만 **운영에는 반영되지 않았다.** 그래서 Security Final Gate의
CORS · rate limit · fail-closed는 "코드 PASS · 운영 미적용"으로 적었다(운영 PASS로 표시하지 않는다).
실행 순서와 검증 명령은 `docs/closeout/RELEASE_PLAN.md` §8 0단계에 있다.

**이번에 새로 확정한 것**
- **B-2 종결(SOLVED)** — KIS 「오픈 API 서비스 이용 약관(고객)」(제정 2022-08-08) 원문 확인.
  제5조 ③: *"시세정보를 고객이 직접 개발한 프로그램 등 **개인의 업무에 한하여** 이용해야 하며,
  **제3자에게 제공해서는 아니 된다**"*. → 저장 · 파생계산은 개인 범위에서 가능, **재배포 금지**.
  KIS 지수를 앱에 싣지 않는 현행 정책(D-01 ⑤)에 약관 근거가 생겼다. 기록: source-terms.json `SRC-KIS-OPENAPI`.
- **G-5 판단 유지(EXTERNAL)** — 공식 문서상 `FID_INPUT_ISCD`는 **Length 12**라 길이 제약은 우리
  Worker 정규식 쪽이다. 다만 영문 혼합 코드(0052D0) 수용은 문서에 없다 → 추정하지 않고 현행 유지.
  부수 발견: 현재 Worker는 ETN(Q+6자리)도 거부한다(이번 범위 밖 · 기록만).
- **P-7** — 저장소 이메일 리터럴 0건 확인. 구조 완료 · 릴리스 차단 아님.
- **P-2 · P-9** — 릴리스 직전 단계라 아직 실행하지 않았다(조기 실행하면 다시 해야 한다).
- **NOT_AVAILABLE 4건(D-2 · D-3 · D-4 · D-6)** 근거 재확인 — 새 원천이 없어 그대로 유효.

**종결 대장 69건** — OPEN 0 · HOLD 0 · BACKLOG 0 · PM_DECISION_REQUIRED 0 · 미판정 0
SOLVED 49 · SOLVED_WITH_CONSTRAINT 11 · NOT_AVAILABLE 4 · **EXTERNAL_ACTION_REQUIRED 5**(B-1 · G-5 · P-2 · P-7 · P-9)

**다음 세션이 할 일** — 사용자가 Cloudflare 작업을 마쳤다고 알려 주면 RELEASE_PLAN §8을
0단계 검증부터 순서대로 실행한다. 그 전까지 **버전을 올리지 않는다**(Release Guard FAIL이 정상 상태다).

---

## 🧷 PM FINAL DECISION & CLOSURE — PM 결정 19건 전수 종결 (2026-09-20 · 위 절이 더 최신)

> 브랜치 `integration/v262-closeout` · main(`d4459a7`) 무변경 · **버전 미변경(v262) · 배포 없음**
> 종결 대장 69건 · **OPEN 0 · PM_DECISION_REQUIRED 0** · SOLVED 48 · WITH_CONSTRAINT 11 · NOT_AVAILABLE 4 · EXTERNAL 6

**이번에 실제로 바뀐 계산 3가지 — 다음 세션이 먼저 알아야 한다**

1. **Risk 관측기간이 지표별로 나뉘었다(C-3 · §47-10).** 가격 조회 `range`가 1y → **3y**로 바뀌었고,
   `RISK_OBSERVATION_WINDOWS`(기술 250 · 변동성/베타/상관 500 · VaR/CVaR/MDD 750)로 잘라 쓴다.
   §44 제7조가 원래 정해 둔 값을 이행한 것이다. **사용자가 보는 위험 숫자가 전부 바뀐다** —
   특히 최대낙폭이 커진다(1년 창이 과소평가했다). MC는 영향 없다(σ는 CMA에서 온다).
   되돌리려면 `RISK_OBSERVATION_WINDOWS`를 전부 250으로, fetch 기본값을 '1y'로.
2. **스트레스 낙폭 상수를 실측으로 맞췄다(D-7 · D-9).** 코스닥 2020 −33.0 → **−38.15**,
   나스닥 종합 신규 추가, 그리고 **원화 기준 낙폭 표**가 생겨 원화 환산 베타에는 원화 낙폭을 곱한다.
   스트레스는 6대 위험요인 점수 밖이라 위험점수 자체는 이 변경으로 바뀌지 않는다.
3. **위험 기여도의 음수 clamp를 없앴다(F-7).** 포트폴리오와 반대로 움직인 종목이 음수(−N%)로 나온다.
   자르지 않아야 기여도 합이 100%로 맞는다.

**BOND-4 재검토 결과(§47-9)** — PM 원지시 "MC 대상에서 제외"를 안 A(universe 제거)와 안 B(원금 유지 ·
위험 미반영)로 나눠 같은 조건에서 측정했다. 안 A는 **채권 30%가 주식으로 흡수**되고(P90 +50%)
**절세계좌 채권 원금 400만원이 사라진다**. 그래서 안 B를 확정하고, "MC 대상에서 제외 = 위험
시뮬레이션에서 제외(자산·원금 제외가 아님)"를 §47-9로 명문화했다.

**C-2는 조사 결과가 더 중요하다(§47-11)** — "FX 모형이 없다"보다 정확한 사실은 **통화 기준이 섞여
있다**는 것이다. 국내주식 σ가 AllianzGI(USD) 29.4% vs JPM(KRW) **19.36%**다. 원화 투자자에게
환위험이 없는 국내 주식에 USD 환산 변동성을 쓰고 있다. 이번 릴리스에는 이미 계산 변경이 두 건
있어 **변경 격리**를 위해 바꾸지 않았다 - 다음 단계의 실행안이 §47-11에 적혀 있다.

**그 밖의 구현** — F-1/F-2/F-5(베타 불가 사유 · Dimson 설명 · PR/TR 미확인 표시) · F-3(팝업 열림 시
토스트 위치) · G-1(종목 분석 모달을 §44 제10조 경로로 통일 · 옛 근사 집합 제거 · 사용자 화면 변화 0) ·
G-3(엑셀 무수정 왕복 시 categorySource 승격 방지) · Q-1(저장 실패 시 캐시 정리 후 재시도 + 안내) ·
P-5(규칙 버전 소급 대상 조회 · 현재 0건) · M-1(동기화 동작을 테스트로 확정) · G-5(Worker 미지원 형식 구분).

**NO_CHANGE로 종결한 것** — C-4(Backtest Gate: §50이 요구하지 않고 기존 회귀로 충족) · G-4(이미 해결됨) ·
Q-2(스냅샷 연 140KB로 압력 아님) · Q-3(죽은 경로 아님) · Q-4(v254 PM 결정 보존) · M-2 나머지 6건 ·
M-3(§46 TXT 규칙 보존).

**§13 계좌 기준 확인(§47-13)** — "현재 자산 · 매달 투자는 일반계좌 기준" 문구를 계산과 대조한 결과
**불일치 없음**. 현재 자산은 `getProjectionGroupStats`(절세·부동산 제외), 매달 투자는
`monthlyContributionByOwner`(절세 적립은 별도), 20년 후 값은 일반/절세/합계를 나눠 표시한다.

**남은 외부 조치 6건** — B-1(Cloudflare 키 회전 · Worker 3종 재배포) · B-2(KIS 약관) · G-5(KIS 코드 형식) ·
P-2(workflow 복귀) · P-7(SEC 연락처) · P-9(최종 기준선 재생성).

**주의** — §46-4의 수기 Risk fixture 값(19.6615 · 1.2130 등)은 C-3로 **반드시 바뀐다**.
실제 보유 데이터로 재측정해 새 기준값을 기록해야 한다(자동 테스트 골든은 이미 갱신했다).

---

## 🏁 PM EXECUTION DIRECTIVE 실행 완료 — 승인 7건 구현 · 대장 전수 종결 (2026-09-20 · 위 절이 더 최신)

> 브랜치 `integration/v262-closeout` · main(`d4459a7`) 무변경 · **버전 미변경(v262 유지) · 배포 없음**
> 커밋 4개: `cb232f2`(SoT §47 · D-11 · C-1 · Bond 모듈) → `696edd2`(BOND-4 · BOND-5) →
> `3944161`(Bond UI · 채권 위험 카드 · B-1 보안 · D-5) → `da86a82`(대장 전수 종결 · B-3/B-4 · G-2 · 릴리스 계획)

**다음 세션이 반드시 알아야 할 것**

1. **CMA ACTIVE 세트가 CMA-2026.2로 바뀌었다**(AllianzGI 2026 Q2 · 기준일 2026-03-31).
   Korea σ 27.9→29.4 · NA 16.5→16.6. μ는 Return Key에서 오므로 불변. 되돌리려면
   `node scripts/cma-update.js activate --primary AGI-LTCMA-2026Q1-USD --benchmark JPM-LTCMA-2026-KRW`.
2. **채권 σ=0 정책이 끝났다**(§47-3). 분류된 채권은 JPM LTCMA KRW에서 σ를 받고(국공채 5.357% ·
   회사채 2.540%), 분류 근거가 없는 채권은 변동성을 만들지 않되 WARNING으로 명시한다.
   **원금은 그대로 굴러간다** — universe에서 빼면 채권 원금이 미래예측에서 사라지는 것을 실측해서
   그렇게 하지 않았다(PM_DECISION_LOG.md의 BOND-4 "실행 중 확인한 사실" 참고).
3. **포트폴리오 베타의 "전부 또는 무"가 폐지됐다**(§47-2). `computeBetaAggregate`가 구한 종목만
   가중평균하고 coverage를 함께 준다(하한 50%). 되돌리려면 `BETA_COVERAGE_MIN`을 1.01로 두면 된다.
4. **js/29-bond-domain.js가 새로 생겼다**(Bond Domain V1). 자산 폼에 채권 11개 항목이 붙고
   `state.bondPositions`(`sam_bond_positions_v1`)에 저장된다 — 기존 자산 저장 키는 무변경.
   값이 없으면 0이 아니라 `{status:'UNAVAILABLE', reason}`을 돌려주는 것이 이 모듈의 계약이다.
5. **Worker 3종이 전부 바뀌었다**(§47-8) — CORS 허용 목록 · fail-closed · 요청 제한. **아직 배포
   안 했다.** Cloudflare 대시보드 작업(키 회전 + 재배포)은 EXTERNAL ACTION으로 남아 있다.
6. **Release Guard는 지금 FAIL이 정상이다** — APP_SHELL 파일이 바뀌었는데 버전을 올리지 않았기
   때문이다. 최종 릴리스 때 `CACHE_NAME`과 `#appVersionLabel`을 한 번만 올린다(현재 v262).

**종결 대장 68건 · OPEN 0건**
SOLVED 29 · SOLVED_WITH_CONSTRAINT 10 · EXTERNAL_ACTION_REQUIRED 5 · NOT_AVAILABLE 4 ·
PM_DECISION_REQUIRED 20. 마지막 20건은 "구현은 가능하지만 계산 모델 · 사용자 화면 · 데이터 의미를
바꾸므로 PM 승인이 선행돼야 하는" 항목이다 — 각 항목에 결정 질문과 다음 실행이 적혀 있다.

**새로 생긴 문서 · 도구**
- `docs/closeout/PM_DECISION_LOG.md` — 승인 7건의 판단 근거 · SoT 관계 · 영향 · 다음 실행
- `docs/closeout/RELEASE_PLAN.md` — 사용자 영향 고지 · 롤백 · 자동화 복귀 · 기준선 · Security Gate 12항목
- `scripts/closeout/measure-mc.js` — 동일 seed 3단계 MC 측정기(`--save` · `--compare`)
- `docs/closeout/measurements/mc-{base,step1-cma-q2,step2-bond-cma}.json`

**게이트** — Unit 595/595 · ESLint 0 · Data Guard PASS · 대장 정합성 PASS ·
E2E 1032/1032(11.7분 · CMA 기대값 3건 갱신 후 전체 통과) · Unit에 bond-domain 14 + bond-mc-mapping 6 + kis-worker-security 8 신규 ·
`.claude/launch.json` 무변경(diff 해시 `216cbb7b12fed0a2` · 절대 stage 금지).

---

## 🧩 PM Solution Closure — 미결 10건 해결안 확정 (2026-09-20 · 위 절이 더 최신 · 커밋 `9270b11` · 문서만 · 코드/데이터/정책 변경 0)

> 브랜치 `integration/v262-closeout` · main(`d4459a7`) 무변경 · Production v262 유지 · **버전 변경 없음**.
> 산출물: `docs/closeout/research/PM_SOLUTION_CLOSURE.md`(신규) + Bond 문서 3종 추가 절 + 대장 갱신.

**핵심 결론(다음 세션이 알아야 할 것)**
- **BOND-4 해소** — "국내채권 CMA가 없다"는 제약은 실제로 없다. `data/cma/datasets/JPM-LTCMA-2026-KRW.json`에 **Korean Government Bonds 3.0/5.357 · Korean Corporate Bonds 3.5/2.540 · Korean Cash 2.2/0.476** 과 외화채 hedged/unhedged 쌍이 이미 있다. 필요한 것은 데이터가 아니라 **§37 역할 승격(BENCHMARK → μ·σ 근거) PM 승인**이다.
- **BOND-3 해소** — 듀레이션은 가격이 아니라 현금흐름 구조에서 나오므로 **시세 없이 계산된다**(산식은 BOND_DOMAIN_DESIGN.md §14-2). 신용위험은 수치화하지 않고 등급 표시까지만.
- **D-5** — "ETF를 KOSPI200 proxy로 쓰자"는 안은 **무의미함을 확인**했다(proxy 후보가 베타를 구하려는 ETF 자신 → 베타 정의상 1). 실효 경로는 사용자 공공데이터 키 직접조회(지수 API는 CORS 허용 실측 확인) 또는 KRX 라이선스뿐.
- **D-11** — HOME_COMMON_RULE_V2("본국 발행 지분증권, ADR·우선주·ETF 제외") 적용 시 GOOG = RESOLVED/NASDAQ. **측정 완료: RESOLVED 33→34 · UNRESOLVED 15→14 · 검증 위반 0.**
- **B-1** — 저장소 `cloudflare-worker-kis-proxy.js`에 실제 결함 2건: ① `Access-Control-Allow-Origin: '*'` ② `CLIENT_SHARED_SECRET` **미등록 시 인증 통째로 생략(fail-open)**. 수정안 + Cloudflare 대시보드 절차는 PM_SOLUTION_CLOSURE.md §9. **비밀값은 문서 어디에도 기록하지 않았다.**
- **C-1** — CMA Q1→Q2 영향 측정(동일 seed 20260101 · 2,000회 · 20년 · 원장 49건): **P10 −1.97% · P50 +1.52% · P90 +4.77% · mean +3.84% · μ 불변**(Return Key에서 오므로 CMA 무관 — 정책 경계 정상 작동). 권고는 Q2 활성화이나 **BOND-4와 동시 적용 금지**(순차 + 각각 전후 측정).

**PM 결정 대기 6건** — BOND-1(표시 계층) · BOND-2(Risk 편입) · BOND-5(포트폴리오 베타) · BOND-4 역할 승격 · C-1(Q2 활성화) · D-11(규칙 v2) · D-5(경로 선택).
**SoT 변경안 4건** — §7-1 Risk 대상 · §7-2 제10조 베타 · §7-3 MC 채권 자산군 · §7-4 HOME_COMMON v2 (전부 PM_SOLUTION_CLOSURE.md §12에 CURRENT/PROBLEM/PROPOSED/WHY/IMPACT/REGRESSION/ROLLBACK 형식).
**즉시 착수 가능(결정 불필요)** — Bond Ledger 스키마 · ISIN 조회 어댑터 · 현금흐름/매입 시 YTM 엔진 · 입력 UI(기존 폼 확장).

**게이트** — Unit 566/566 · ESLint 0 · Data Guard PASS · secret 문자열 0건 · `.claude/launch.json` 무변경(diff 해시 `216cbb7b12fed0a2` 유지 · 절대 stage 금지).

---

## 🚧 PHASE 0 완료 — v262 → 전체 미결사항 종결 프로젝트 (2026-09-20 · 위 절이 더 최신)

> **현재 단계: PHASE 0 완료(STATUS = PASS · PM 최종 게이트 2026-09-20) · PHASE 1(데이터 경로 전수 조사 · 결정 패키지) 대기.**
> 작업은 전부 **`integration/v262-closeout`** 에서 한다. main(`d4459a7`)은 건드리지 않았고 Production은 v262 그대로다(버전 변경 없음).

**이번 세션 완료**
- integration branch 생성 · origin push(base `d4459a7` · 문서 등록 커밋 `4ac65bd`)
- 시작점 Snapshot · 기준문서 무결성 · 문서 diff 검증 → `docs/closeout/PHASE0_SNAPSHOT.md`
- v262 Frozen Baseline(`baseline/v262/MANIFEST.json` · 36파일 해시 · H.10 사본) — `node scripts/closeout/freeze-baseline.js --verify`
- Risk/MC/Master 회귀 하네스(`scripts/closeout/regression-harness.js`) + 기준선 `baseline/v262/regression/*.json`
- 종결 대장 초판 61건 · 데이터 경로 조사 착수표 16건(`docs/closeout/` · 원본은 JSON · `node scripts/closeout/ledger.js render`로 .md 생성)
- 게이트 시작 상태: Unit 566/566 · **E2E 1032/1032** · ESLint 0 · Data Guard PASS · Release Guard PASS

**단계 체계** — 계획서 §50이 정의한 **PHASE 0~12**가 유일한 체계다(PHASE 5 = CMA + MC FX + MC policy). `ledger.js`가 계획서에서 직접 읽어 대장 표기를 자동 검사한다.

**다음 착수 지점(PHASE 1)** — 조사표 우선순위 1·2부터: DP-01(SEC EDGAR 본국 보통주) · DP-10(지수 역사 낙폭 직접 계산) · DP-03/04(코스피200 PR·TR) · DP-07/08/09(ETF 지수·PR/TR·헤지) · DP-11(CMA 2026Q2 결정 패키지)

**⚠️ 자동 workflow 3종 비활성화 상태(2026-09-20 · PM 결정 · 대장 P-1 완료)**
- `Update USD/KRW (Fed H.10)` 361810246 · `Update ticker master` 343557860 · `CMA update check` 359962356 = **disabled_manually**
- `pages-build-deployment` 320103714 = **active 유지**(최종 릴리스에 필요)
- `.github/workflows/*.yml` 파일은 **무변경**. 프로젝트 종료 후 `gh workflow enable <id>` + `gh workflow run <id>`로 복귀하고 건너뛴 갱신을 수동 실행한다(대장 **P-2**).
- **이 기간 동안 H.10 · 종목마스터 · CMA는 자동 갱신되지 않는다.** 데이터가 오래된 것처럼 보이면 이 통제 때문이다.

**실행 묶음 B 7차 — Bond Domain 최종 설계 · PM Decision Table (2026-09-20 · 문서만 · 코드 변경 0)**
- 산출물 3종: `BOND_DECISION_PACKAGE.md`(**PM Decision Table** BOND-1~6 + D-5·D-11·B-1·C-1) ·
  `BOND_DOMAIN_DESIGN.md`(4계층 분리 · 스키마 · 가격 의미 · ISIN 조회 UX 6상태 · 현금흐름 · 수익률 8종 · Risk · MC · 외화 · 보안 · 구현 순서) ·
  `BOND_DATA_SOURCE_MATRIX.md`(원천 8종 · 라이선스 · 자동화 판정 · 제4유형 변경금지 해석표)
- 핵심 설계 원칙: **A 공식 상품사실 / B 사용자 보유사실 / C 시장사실 / D 파생** 4계층을 절대 섞지 않는다.
  **자동 갱신은 A에만** 적용하고 B(매입일·수량·매입단가)는 어떤 자동 경로도 건드리지 않는다.
  기존 `sam_assets_v5` 무변경 · 새 키(`sam_bond_positions_v1`)로 1:1 연결 · 마이그레이션 없음.
- **기존 정책 충돌 3건을 신규 P-16으로 등록**(임의 해결 금지): §7 채권 σ=0 ↔ BOND-4 / RISK_ELIGIBLE_CATEGORIES ↔ BOND-2 / §44 제10조 포트폴리오 베타 ↔ BOND-5
- N-1 · M-4 · M-5 → **PM_DECISION_REQUIRED**(사실·설계는 닫힘, 정책 선택만 남음)

**실행 묶음 B 5차 — OpenDART 실조회 · Bond 원천 이용조건 · 결정 패키지 (2026-09-20 · 조사만)**
- **OpenDART 키 등록됨 · 실호출 성공**(운용사 4곳 status 000). 다만 **document.xml은 표지만** 준다 — 투자설명서 본문은 첨부문서라 API 범위 밖(9건 전부 COVER_ONLY · 정정/원본 무관).
- **368590 지수 변경**: DART 전체 공시유형 2020-10~2026 검색 → 관련 공시 4건뿐이고 **기초지수를 바꾼 기록 없음**(2022 매매회전율 · 2026 운용인력/작성기준일). 상품명만 KBSTAR→RISE. 발행사 웹 공지 원문은 여전히 못 읽음 → **REVIEW 유지**.
- **Bond 데이터 원천 이용조건 확정**:
  · **금융위원회_채권기본정보**(공공데이터 15059592) = 만기·표면이율·이자유형·지급주기·발행일·통화·잔액·금리구분, 조회키 **ISIN** · **공공누리 2유형(출처표시+상업적이용금지)** → 개별채권 등록 사실 대부분 공식 확보 가능
  · 금융위원회_채권시세정보(15094784 · KRX 원자료) = 시가/고가/저가/종가/거래량/**수익률** · **4유형(+변경금지)**
  · **KRX 지수 데이터는 라이선스 상품** — index.krx.co.kr 원문 "본 내용을 사용하시려면 한국거래소 지수 정보상품을 신청하셔야 합니다" (D-5 · BOND-6에 직결)
- **BOND-1~6 결정 패키지 초안** 작성: `docs/closeout/research/BOND_DECISION_PACKAGE.md`(각 8개 축 + 권고안)
- **도구 한계 발견(신규 P-15)**: **PDF 텍스트 추출 불가**(렌더러 미설치) → ICE 지수 방법론·삼성 fact sheet·간이투자설명서 모두 못 읽음. HTML 공시(KRX **KIND**)는 읽힘을 확인.
- NYSE Composite · iSelect 산출기관: **공식 원문 확인 실패 → 미확정 유지**(검색 요약은 근거로 쓰지 않음)

**실행 묶음 B 4차 — OpenDART 검증 · Bond N-1 착수 (2026-09-20 · 조사만 · 코드 변경 없음)**
- **OpenDART 기술검증 완료**(`docs/closeout/research/opendart-feasibility.json`): 필요한 문서(투자설명서(집합투자증권))가 DART에 **실재**함을 공시검색으로 확인 · `list.json`(검색) + `document.xml`(원문) 경로 확인 · 무료 · 한도 약 2만건/일 · **CORS 미지원 → 앱에 못 넣음(조사 전용)** · robots 금지 경로(웹 뷰어)는 사용하지 않음.
- **인증키 상태**: 사용자가 신청했다고 했으나 **이 실행 환경에는 없음**(셸·Windows 사용자/시스템 환경변수·저장소 .env·GitHub Secret 모두 없음). 필요한 이름은 **`OPENDART_API_KEY`** 하나. 값은 요구/출력/기록하지 않음. 확인: `node scripts/closeout/research/opendart-etf-docs.js`
- **호출 준비 완료**: 운용사 고유번호 확보(삼성 00260453 · 미래에셋 00259776 · KB 00104500 · 한국투자 00324548) → 키만 들어오면 360200 환헤지 · PR/TR 4건을 원문으로 확정 가능.
- **Bond N-1 1차 조사 완료**(`docs/closeout/research/BOND_N1_SURVEY.md`): 현재 구조(직접채권은 Risk 제외·σ=0) · 자산유형별 필요 사실 · 경제적 정의 3후보 비교 · Risk 모델 5후보 · MC 입력 후보 · 결정 후보 BOND-1~6.
  · **핵심 발견: KRX 공식 지수 사이트가 채권지수 일별 시계열(총수익·순가격·시장가격)을 로그인 없이 제공**(주가지수는 현재값만) → 채권 쪽 데이터 접근성이 오히려 낫다. 이용조건은 미확인.
- **D-13 = RETAINED**(PM 지시): 혼합형 2종은 단일 혼합지수를 쓰므로 **1:N 엔진 만들지 않고 현행 MIXED 유지**. Bond 모델 확정 시 재검토.
- Fact 상태 표기를 **필드 단위**로 바꿨다(상품 단위 ACTIVE 표기 폐지 · `etf-facts.json` fieldStatus).

**실행 묶음 B 3차 — ETF · 지수 기준정보 전수 확인 (2026-09-20 · 원장/Index Master 변경)**
- 조사 경로 정리: **발행사 공식 페이지를 브라우저로 직접 열어 본문을 읽었다**(WebFetch는 KB·삼성·한국투자 페이지에서 본문이 비어 실패). 삼성은 `m.samsungfund.com/api/v1/kodex/product.do` 상품 데이터로 `currencyRisk`(환노출 여부)까지 확인 가능.
- **PR/TR 확정 6건**: 458730 PR · 487230 PR · 0052D0 PR · 278530 TR · 069500 PR · 102110 PR
  · 지수 제공기관 확인: S&P 500 · DJ US Dividend 100 대표값이 **Price Return**(S&P DJI 공식) · 코스피 200/200 TR 정의(KRX 공식 index.krx.co.kr)
  · **미확정 4건**: 360750 · 360200 · 368590 · SCHD(상품 자료에 지수 PR/TR 표기 없음)
- **환헤지**: 368590 "환노출형 ETF" → **UNHEDGED 확정 · HOLD 해제**. 360200만 미확인(페이지에 문구 없음).
- **혼합형 구성비 확정**: 237370 = 코스피 배당성장 50 **30%** + KTB **70%** / 472170 = Indxx US Tech Top10 + KIS 국채 3-10년(TR) **5:5**(2025-10-31 4:6→5:5). 둘 다 **단일 혼합지수**를 쓴다 → 1:N 구조 도입 여부는 신규 **D-13(PM 결정)**.
- **Index Master**: `KOSPI200_PR` 신규 등록(KRX · PR · availability **UNAVAILABLE**). 069500 · 102110에 기재.
- 측정: `docs/closeout/measurements/CHANGE-B3-001-etf-index-facts.md` — Risk 차이 누적 19건(값은 불변, **상태 코드만 정확해짐**: BENCHMARK_UNRESOLVED → SOURCE_UNAVAILABLE) · **MC 차이 0건** · 상태 분포 확인32→33 / 원천없음5→7 / 헤지미확인2→1 / 미해결17→15
- Unit 566/566(기대값 7건 갱신) · ESLint 0 · Data Guard PASS

**실행 묶음 B 2차 — 미국 개별주 본국 보통주 반영 (2026-09-20 · 코드 변경 있음)**
- **D-1 종결**: 원장 미국 개별주 20건 중 **19건에 `equityListing: HOME_COMMON` · `evidenceGrade: A`** 기재(js/28). 판정 규칙 **HOME_COMMON_RULE_V1** = ①SEC EDGAR 설립지(미국 주) ②연차보고서 10-K ③거래소 디렉터리·10-K 표지의 보통주 표기. 거래소 상장만으로는 판정하지 않음.
  · GOOG 1건은 등록증권이 "Class C Capital Stock"이라 REVIEW → **신규 D-11(PM 결정)**
  · 판정기: `node scripts/closeout/research/us-home-common.js` · 근거: `docs/closeout/research/{sec-filer-facts,us-home-common}.json`
- **측정**(`docs/closeout/measurements/CHANGE-B1-001-us-home-common.md`): Risk 차이 10건(AAPL benchmark 복원·β 1.2353·신뢰도 78→81) · **MC 차이 0건**(D-16 경계 유지) · Benchmark 상태 분포 확인22→32 / 미해결27→17
- **Unit 566/566**(기대값 갱신 6건 · 사유 주석 포함) · ESLint 0 · Data Guard PASS
- NYSE 상장 9종목은 본국 보통주가 확인돼도 **앱에 NYSE 종합지수가 없어 여전히 미해결**(D-2). `^NYA` 수신은 확인했으나 정의·PR/TR 미확인이라 ACTIVE 안 함(PM 지시).
- ETF: **458730** 기초지수 "Dow Jones U.S. Dividend 100 **Price Return** Index"·환헤지 없음 A등급 확인 → Index Master의 `DJ_US_DIV100_PR` PR 표기 근거 확보(D-12 일부 해소). **SCHD**는 지수의 PR/TR 표기가 자료에 없음(NOT STATED).
- **P-12 재배포 원칙 PM 확정** → COMPLETED(재배포 허용 자료만 저장소 커밋·CDN 배포).

**실행 묶음 B(Risk 기준정보) 1차 조사 — 2026-09-20**
- 확보: 지수 7종(^IXIC ^GSPC ^NDX ^DJI ^KS11 ^KQ11 ^NYA) **일별 전체 이력 → 낙폭 직접 계산 완료**(달러·원화 양쪽) → `docs/closeout/research/index-drawdowns.json`. 앱 상수와 비교 가능(코스닥 2020은 앱 -33.0 vs 실측 -38.15로 차이 큼).
  · 주의: Yahoo `range=max&interval=1d`는 **솎인 월/분기 시계열**을 준다. period1/period2 5년 분할로 받아야 진짜 일별이다(스크립트에 품질 검사 내장).
- 확보: 360750 TIGER 미국S&P500 — 발행사 원문으로 기초지수·**환헤지 없음** 확인(원장과 일치). **PR/TR은 상품 페이지에 없음 → 여전히 UNCONFIRMED**(투자설명서·지수 methodology로 이동).
- 이용조건 조사 기록: `docs/closeout/research/source-terms.json`

**🚫 PM 결정 / 사용자 조치 대기 6건**
0. **P-14 OpenDART 인증키**(신규 · 가장 큰 잠금 해제) — `OPENDART_API_KEY` 환경변수(로컬) 또는 동명 GitHub Actions Secret만 있으면 360200 환헤지 + PR/TR 4건을 원문으로 끝낼 수 있다. 값은 알려주지 않아도 되고 등록만 하면 된다.
1. **D-5 코스피200 PR/TR 경로** — 공공데이터포털 API는 **CORS 허용(브라우저 직접 호출 가능 · 프록시 불필요)**, 인증키 필요, 공공누리 4유형(제3자 재배포 금지). (가)사용자 키 입력 방식 (나)KRX 유료 라이선스 (다)NOT_AVAILABLE. UI는 결정 전 만들지 않는다.
2. **D-11 GOOG Class C** — 무의결권 capital stock을 본국 보통주로 볼지(규칙 확장 여부).
3. **P-7 SEC 연락처** — 1회 조사는 완료됐고, **주기적 자동 재검증**에 필요. `SEC_CONTACT_EMAIL` 환경변수/Actions Secret만 등록하면 된다(값은 코드·커밋·보고서에 남기지 않음. `node scripts/closeout/research/us-home-common.js --verify-sec`로 설정 여부만 확인).
4. **B-1 KIS/Worker 보안** — 저장소 밖 조치(사용자 권한)
5. **C-1 CMA 2026Q2** — 활성화 여부(PHASE 5 결정 패키지)

**규칙(계속 적용)**
- 최종 상태는 COMPLETED · RETAINED · NOT_AVAILABLE · PM DECISION RESOLVED 4개뿐. "데이터 없음"으로 미루지 않되 **없는 값은 만들지 않는다**.
- 중간 version bump 금지 · main push 금지 · force push/reset/rebase 금지 · `.claude/launch.json` 무접촉(diff 해시 `216cbb7b12fed0a2`).
- 중간 단계 Release Guard FAIL은 예상 상태, 최종 릴리스 직전만 PASS 필수.
- 매 세션 종료 시 이 절과 종결 대장을 갱신해 integration branch에 push한다.

---

## 📌 기준문서 등록 — v262 → 전체 미결사항 종결 통합작업계획서 FINAL (2026-09-20 · PHASE 0 직전 기록)

> **PM이 `docs/PROJECT_V262_CLOSEOUT_FINAL_PLAN.md`를 이 프로젝트의 실행 기준문서로 확정했다(FINAL · PM APPROVED · 55개 절).**
> 이 세션에서 한 일은 **문서 등록뿐이다. 코드 · 데이터 · 정책 · 버전 · 브랜치 · 워크플로 변경 없음.**

- **등록 시점 상태**: Production **v262**(release `b9ff90e`) · main `d4459a7` · 작업트리는 `.claude/launch.json`(사용자 로컬 변경)만 존재 · 버전 변경 없음.
- **등록 변경 파일**: `docs/PROJECT_V262_CLOSEOUT_FINAL_PLAN.md`(신규) · `CLAUDE.md`(CURRENT PRIORITY 포인터) · `CLAUDE_HANDOVER.md`(이 절).
- **문서 위계**: 정책 원문 SoT = `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` (변함없음) / 실행 기준문서 = 위 계획서.
- **핵심 실행 규칙(계획서 요약 — 원문 우선)**
  - 종결 상태는 COMPLETED · RETAINED · NOT_AVAILABLE · PM DECISION RESOLVED 4가지뿐. HOLD/BACKLOG/FUTURE/TBD를 남기지 않는다(§0 · §51).
  - "데이터가 없다"를 먼저 결론으로 쓰지 않는다. 동시에 **없는 값을 만들어내지 않는다**(§0-1 · §0-2 · §54).
  - 작업 브랜치 `integration/v262-closeout`(origin push 허용) · main 갱신·버전업·배포는 **최종 릴리스 1회**(§4).
  - 종목마스터 자동 workflow는 **2026-10-01 00:00 UTC 이전**에 DRY-RUN/integration 방식으로 전환(§5).
  - 매 세션 종료 시 종결 대장·진행 상태를 integration branch에 보존(§6).
  - 외부 수집 준수·원문 미보관·연락처 secret 주입·대상 범위 제한(§7~§10).
  - 회귀는 Frozen baseline(v262 고정)과 Current data를 분리(§14~§16 · §42).
  - 중간 Release Guard FAIL은 예상 상태, 최종 릴리스 직전 PASS 필수(§44). 롤백은 버전 번호를 올려서 수행(§45).
  - 최종 릴리스 산출물에 사용자 영향 고지 포함(§46).
  - PM 결정 대기 시 해당 항목·의존 항목만 STOP, 독립 작업은 계속(§41).
- **실행 순서**: PHASE 0(재감사·브랜치·workflow 통제·frozen baseline·회귀 하네스·종결 대장) → PHASE 1~12(§50).
- **다음 착수 지점**: PHASE 0 → **2026-09-20 PM 지시로 착수 · 완료(위 절 참조)**

---

## ✅ 운영 v262 확정 · 자산 계산체계 통합(Risk Benchmark / Index / Exposure Master / MC) (2026-09-19 · 직전 릴리스 기록)

> **현재 production = v262**(release 커밋 **b9ff90e**). v261 이후 "자산관리 계산체계 통합 프로젝트"(PM 지시: 1차 통합 구현 → 2차 통합 보완 → v262 Release)의 결과다. 정책 원문은 checklist **§44 44-16 · 44-16-2**(D-01 · D-05 · D-06 · D-16 · Index Master · Evidence Grade · 공유표 · 0052D0). 새 작업은 PM 지시로만 시작한다.

**주요 변경**
- **Index Master**(js/28 `INDEX_MASTER_ENTRIES`): Benchmark(무엇과 비교) ≠ 지수 가격 원천(어디서 받나). 10개 지수(기존 6 + 코스피200 TR · DJ Korea Div30 PR · iSelect AI전력 PR · DJ US Div100 PR - 뒤 4개는 원천 없음 UNAVAILABLE). 지수는 수준값(INDEX_LEVEL)을 통계 가격으로 쓴다(D-01).
- **Exposure Master 58건**(EM-2026.1 48 + EM-2026.2 10): 공식 기초지수 매핑(278530 · 0052D0 · 487230 · 360750 · 458730 · SCHD 갱신), 환헤지 A등급 미확인 HOLD(368590 · 360200), 혼합 MIXED(237370 · 472170). 새 필드: `evidenceGrade`(A만 자동 연결) · `exposureStructure: MIXED` · `underlyingReturnType` · `equityListing`(HOME_COMMON/ADR).
- **Risk Benchmark**(js/09 `resolveRiskBenchmark` · `finalizeRiskBenchmark`): 원장 → (동결) ETF 라벨 → 국내 상장 개별주만 상장시장 지수 → UNRESOLVED. **세 상태 분리**: Benchmark RESOLVED / `priceSource: UNAVAILABLE` / 베타 null(SOURCE_UNAVAILABLE). 종목에 `benchmarkPriceSource · benchmarkAlignment · benchmarkFx · betaMethod · betaComponents` 진단 필드.
- **D-05 비동기**(js/09 `computeAsyncDimsonBeta` · `buildAsyncDimsonRows` · `RISK_MARKET_CLOSE_ORDER`): 국내 상장 해외 ETF ↔ 미국 지수는 같은 날짜 정렬 금지, Dimson 시차 0 + 1(기울기 합), 비헤지 원화 상품은 지수를 H.10으로 원화 환산. 최소 120 · 1년. 헤지 미확인 → HOLD, 헤지형 → 헤지비용 없음 UNRESOLVED. 원화 환산 베타가 있으면 스트레스 null. 실데이터 360750 β 0.889(n 228).
- **D-06**: 해외 개별주는 원장에 본국 보통주 근거(`equityListing: HOME_COMMON` · A등급)가 있을 때만 원장 Benchmark. **현재 기재 0건** → 미국 개별주 전부 UNRESOLVED(v261에서 NASDAQ이던 11종목 포함). 거래소 지수 fallback 없음. 국내 우선주는 현행(상장시장 지수) 유지(PM ④).
- **D-16**: 원장 → 자산 성격(js/05 `resolveAssetCharacter` 1-1단계) → MC 자산군(js/16 basis `exposureMaster`). Return Key 계층 3곳은 `{ exposureMaster: false }` - 원장은 자동 Return Key 근거가 아니다(μ 불변).
- **0052D0 · KRX 영문 혼합 코드**(js/01 `KRX_SHORT_CODE_PATTERN` · `isKrxShortCode`): 정규화 · 가격조회(코스피/코스닥 동시) · 네이버 · 종목분석 · 거래 입력 통화. 예전 키로 저장된 포지션 · 수익률 · 운용보수는 js/05 `legacyKrxAlphaStoredKey`로 그대로 사용(저장값 무변경). 생성기(scripts/update-ticker-master.js)도 받음, `data/ticker-master.json` 재생성(16,731건 · 영문 코드 +367).
- 공유표(`ETF_HOLDINGS_MAP` · `SECTOR_MAP`) 신규 추가 동결 · 역할 분리(섹터 노출 고유 / 성격은 원장 우선 / Benchmark는 원장 + Index Master).
- SoT: §40 P-4 · P-5(나스닥 대체 낙폭 문구를 실제 구현 null로 정정) · 40-3 · §44 제5·8·10조 · 44-15 · 44-16 · 44-16-2. CLAUDE.md CURRENT PRIORITY 갱신.

**MC 영향 · 불변**
- v261 원장 49건: 자산군 49/49 · MC 입력 · 고정 seed 결과 동일(단위 `test/mc-exposure-invariant.test.js` + 브라우저 v261 트리 vs v262 4케이스 결과 전문 동일, P50 19.45억 / 19.67억 / 19.05억 / 19.24억).
- 신규 원장 자산 + 사용자 정의 Return Key: v261 "자산군 없음" 차단 → 원장 자산군으로 실행(PM ① 허용 · EXPECTED). 가정 없음이면 σ = 0 그대로. Return Key · μ는 58건 전체 불변.

**Risk fixture(p25 · 005930 + AAPL · 실제 H.10)**: 2026-09-11 · 254 · 19.6615 · -1.7207 · -2.1546 · -10.1092 · 1.2130 · 0.8662 모두 v261과 동일, **포트폴리오 베타 1.1117 → null · Score 69 → 70** - 원인은 D-06(AAPL 본국 보통주 근거 없음) 하나(시험용 근거를 붙이면 v261과 완전 동일).

**검증**: Unit 566/566 · 전체 E2E 1032/1032(v262 버전업 후 처음부터) · ESLint · Data Guard · Release Guard PASS · 배포 전 운영 동등 스모크(v261 → v262 캐시 교체 · 0052D0 전 경로 · Risk · MC · 네트워크 차단 · 375px) PASS · 운영 URL 스모크는 이 커밋 push 후 수행(결과는 PM 보고).

**알려진 OPEN**
- 앱은 종목 마스터를 jsDelivr(`@main`)에서 받는다 - push 후 CDN 캐시(약 12시간) · 기기 캐시(20일) 뒤에 새 마스터가 반영된다(0052D0의 정규화 · 원장 · 가격 · Risk 경로는 마스터와 무관하게 동작). CDN purge는 PM 결정 사항.
- 지수 원천 없음으로 베타 불가: 278530(코스피200 TR - KIS 약관 대기) · 0052D0 · 487230 · 458730 · SCHD. HOLD: 368590 · 360200. 혼합: 237370 · 472170. PR/TR 미확인: 360750 · SCHD.
- 채권 ETF 1개만 보유해도 포트폴리오 베타 null(v252 이후 동작, Bond Domain BACKLOG).
- KIS 보안(사용자 조치): 공개 저장소 클라이언트 shared secret 교체 · Origin 허용목록 · rate limit · fail-closed · Worker 재배포 · KIS Terms 확인.
- `.claude/launch.json`은 사용자 로컬 변경 - 커밋 · 복원 · stage 금지(diff hash 216cbb7b12fed0a2).

**PM 신규 지시 워크스트림 (2026-09-20 · 착수 전 · 정책 정의 선행)**
- **채권관리 프로세스 구축**: 개별채권의 경제적 정의(만기보유 vs 시가평가) → 채권 사실 원장(만기 · 쿠폰 · 듀레이션 · 신용등급 · 통화 · 식별자) → 채권/금리 지수 원천 · 라이선스 → 채권 Risk 모델(금리 민감도 · 신용 · 주식 베타 복사 금지) → 점수 편입 여부(§40 P-8 변경) → MC(채권 σ · 상관 · 해외채권 Return Key) → 혼합 1:N → 화면 안내. 현재 구조는 식별 · 분류 · 지수 계층만 재사용 가능하고 계산 계층에는 채권 자리가 없다(§9 · §44 제43조 BACKLOG 해제가 선행).
- **Risk 기초데이터 · MC 데이터 자동 업데이트**: 지금 자동인 것은 종목 마스터(월 1회) · H.10 환율(주 1회) · CMA 출처 확인(월 1회, 활성화는 수동)뿐이다. Exposure Master · Index Master(가용성 포함) · 미국 개별주 본국 보통주 근거 · 공유표 · 스트레스 낙폭 · 장기 패널은 코드 고정이라 사람이 갱신한다. 권고 구조는 CMA와 같은 "확인 → 검증 → 검토 대기 → PM 승인 → 반영"(앱 실행 중 조회 금지 · §44 제39조 · 라이선스 기록 제40조).

**v262 이후 후속 과제(구현 안 함 · PM 지시 대기)**
1. 미국 개별주 HOME_COMMON 근거 조사 - SEC EDGAR(company_tickers.json → submissions: 설립지 미국 주 + 10-K = 본국 기업, 20-F/40-F · 외국 설립 = 아님. SHOP처럼 외국 설립 10-K 사례 주의). 빌드 단계 · 검토 대기 방식 제안. NYSE 종목은 Index Master에 NYSE 지수가 없어 별도 결정 필요.
2. Risk UI 상태 설명 개선 - 개별 종목 베타가 사유와 무관하게 "데이터 부족"으로 나온다(HOLD · 혼합 · 원천 없음 · 본국 근거 없음 구분 필요), 비동기 베타 정의 안내, 베타 참고 비중의 미확정 사유 문구.
3. Master 사실 데이터 주기적 재검증 - Exposure Master · Index Master는 코드 고정(자동 갱신 없음). Index 가용성 월간 재확인 · 원장 확인일 경과 표시 등(검토 대기 방식) 제안.
4. 구형 `analyzeTickerForModal` Benchmark 경로(js/09 `getBenchmarkKeyForTicker` 근사 규칙) 정리 - 현재 화면에 표시하지 않지만 새 정책과 다른 규칙이 남아 있다.
- 그 밖의 장기 BACKLOG: MC 환율 모델(§44 제6조 6-2) · 지표별 기간(제7조) · Backtest Gate · Bond Domain(§9) · 혼합 노출 1:N · 원화 기준 역사적 낙폭.

**상태 정정 기록 (2026-09-20)**
- 릴리스 직후 CLAUDE.md CURRENT PRIORITY와 체크리스트 §44 44-16 · 44-16-2 제목이 "배포 전"으로 남아 있었고, 44-8 로드맵 표의 ②(Gate A층) · ④ · ⑤(Exposure Master Phase 1A/1B) · ⑥(Risk 개선)이 "미착수"로 남아 있었다. 실제 시행 사실(② 2026-09-18 확정 · ④⑤ v257 · ⑥ v258 · v259 · v262 부분 완료)에 맞게 **상태 문구만** 고쳤다. 정책 내용 · 결정 사항 · 과거 기록은 바꾸지 않았다(문서 전용 커밋 · 버전 무변경).

**주의(다음 세션)**
- 이 저장소의 릴리스 브랜치는 `main`이다(CLAUDE.md 문구의 origin/master는 옛 표기).
- scratch 비교 실험은 route로 파일을 제공한다(8644 서버는 저장소 파일을 서빙 - v261 절 참고).
- 테스트에서 "근거가 있는 경우" 계산 경로를 볼 때는 `test/risk-sandbox.js` `markHomeCommonListing(tickers)`(시험용 근거) · 가상 원장 주입(`lookupExposureRecord` 교체)을 쓴다 - 실제 보유 종목을 fixture에 넣지 않는다.

---

## ✅ 운영 v261 확정 · 최종 개편 완료 (2026-09-19 · 이후 v262가 이어짐 — 위 절 참고)

> 아래 "운영 v259 확정" 절 이후 v260 · v261이 이어서 배포됐다. **현재 production = v261**(origin/main **0377ac3**). 이 프로젝트는 PM 최종 정책 결정서 v1.0에 따른 **마지막 개편**으로 마무리됐다 - 임의로 다음 과제를 만들지 않는다. 새 작업은 PM 지시로만 시작한다.

**v260 — UI 개편 (커밋 297696a · 2026-09-19 운영 확인, checklist §45)**
- 매크로 지표별 용어 · 공용 차트 실패 문구 · 포트폴리오 베타 계산 불가 안내 · 전역 `word-break: keep-all` · 총자산 소유자 칩 · MC 장기 가정 출처를 상단 ⓘ로 통합 · 화면 내부 코드 비노출. 계산 무변경
- 검증: Unit 515 · E2E 1020 · ESLint · Data Guard · Release Guard PASS, 운영 스모크(v259 → v260 캐시 교체 · 375px) PASS
- 이전 절의 "다음 과제 후보: 앱 전체 문구 점검"은 v260 전후 문구 점검(§45 포함)으로 **완료**

**v261 — 최종 개편 (커밋 0377ac3, checklist §46)**
- 베타 기준 참고 비중(js/04 `computeBetaReferencePlan` · `computeBetaReferenceApplyAll` · `computeBetaReferenceApplyOne` · `roundPctsByLargestRemainder`): 베타 1.0 대체 폐지(유한한 양수만 사용 · 하한 없음) · 미확정 종목(null · 0 이하 · 미보유 · Risk 결과 없음)은 현재 비중 유지 · 남은 비중만 1/β로 배분 · 개별/전체 적용 모두 '주식' 합계 보존 · 0.1% 최대 잔여법 · 계산 불가 사유 문장(`#stockAllocationBetaNote`)과 [전체 적용] 비활성
- 매크로 티커 직접 검색(js/10 `runStockAnalysis`): ^TNX · KRW=X · ^KS11 · ^VIX · GC=F · DX-Y.NYB 등은 종목 분석 대신 매크로 타일과 같은 지표 팝업(검색 팝업 위에 겹쳐 열림). 이름표 `MACRO_KEY_NAMES` · 단위표 `MACRO_VALUE_UNITS`(js/10)
- 지표 팝업 차트 단위(js/08 `formatMacroChartValue` · `valueUnit`): 금리 % · 원/달러 원 · 지수값 · 금 $ (예전 `isIndexPoint` 대체)
- 문구: 환율 실패 안내(js/11) · 화면 명칭 4개(금융자산 오늘/전체 평가손익 · 위험 관리 · 📊 위험 세부내용) · 수익률 근거 ⓘ 설명 쉬운 말(js/05) · 정리(monteCarloDesc · RISK_METRIC_LABELS · 옛 주석 · 테스트 제목). js/21 `assessDataSufficiency` · `assessCorrelationPair`는 테스트 계약이라 유지
- 테스트: `test/beta-reference-weights.test.js`(20개 상태) · `e2e/107-final-revamp.spec.js` · wording 테스트 보강 · `test/risk-sandbox.js`에 `extraFiles` 옵션(js/04 로드)
- 무변경: Portfolio Beta(§40 P-2) · Risk · MC · CMA · Return Key · 데이터 구조 · Risk fixture

**검증(1차 → 수정 → 2차 → v261)**
- 1차: Unit 535 PASS · E2E 1030/1032 - 실패 2건은 테스트 문제로 확인해 테스트만 고침(§46-5)
  - e2e/89 S-10: E2E의 시세 · 환율 실패 토스트가 [클라우드 데이터 받기] 버튼을 덮어 클릭이 늦어지고, 그 사이 자동 동기화가 먼저 돌았다(환율 안내 문구가 길어져 드러남 - v260 때 "원인 미확인"이던 의존성의 실제 원인). 누르기 직전 무관한 토스트를 지움
  - e2e/29 #12: 팝업 열림 애니메이션 중 측정(43.99px) → 애니메이션 끝난 뒤 측정
- 2차: Unit 535/535 · 전체 E2E 1032/1032 · ESLint · Data Guard PASS · Risk fixture 동일(2026-09-11 · 254 · 19.6615 · -1.7207 · -2.1546 · -10.1092 · 1.2130 · 0.8662 · 1.1117 · 69) · MC 계산 파일(js/15~19 · 26 · 27 · data/cma) 무변경 + 같은 합성 포트폴리오 · 고정 시드 MC 결과 영역 전체가 v260과 동일(5,000 · 10,000회)
- v261 올린 뒤: Release Guard PASS · Unit · ESLint · Data Guard · 버전 관련 E2E(104 · smoke · 107 · 49) PASS
- 운영 스모크(격리 브라우저): v260 → v261 캐시 교체 · 신규 방문자 v261 · 명칭 4개 · 위험 세부내용 · 실제 베타로 참고 비중(미확정 1개 유지 · 합계 30 보존) · 매크로 직접 검색 실제 데이터 단위(^TNX 4.98% · 원/달러 1,370.1원 · 금 $4,379.36) · MC ⓘ · 375px 넘침 0 · 페이지 오류 0(콘솔 오류는 기존 외부 프록시 실패뿐)

**주의(다음 세션)**
- **E2E를 스크래치 복사본에서 돌릴 때**: `playwright.config.js`는 `reuseExistingServer`라 8644 포트에 이미 떠 있는 `dev-static-server`(보통 저장소 폴더 기준)를 그대로 쓴다. 복사본의 파일이 아니라 **저장소 파일이 서빙**되므로 복사본 비교 실험은 서버를 따로 띄우거나 route로 파일을 제공해야 한다(이번에 이 때문에 S-10 원인 조사 한 번이 무효였다).
- 추가 발견(미구현 · PM 판단 대상): 화면 아래 고정 토스트(z-9999)가 열린 팝업의 아래쪽 버튼을 최대 8~9초 가릴 수 있다(§46-5).
- 범위 밖으로 확정된 것(§46 · 결정서 ⅩⅦ): 새 매크로 지표 · Macro→Risk 연결 · Risk/MC 모델 · 새 CMA · 새 API/데이터 · AI · Bond · NYSE/AMEX 지수 · T7/T8/Backtest · js/21 테스트 계약 함수 삭제.

---

## ✅ 운영 v259 확정 · Risk/MC 개선 프로젝트 공식 종료 (2026-09-19 · 이후 v260 · v261이 이어짐 — 위 절 참고)

> 바로 아래 "📍 현재 상태(v259 RC GO · 커밋 대기)" 절은 **배포 직전 시점의 기록**이다. 현재 상태는 이 절이 기준이다.

**배포**
- **production = v259** (origin/main **019efc3**, GitHub Pages 빌드 성공 · 2026-09-19 02:14 UTC). push 7d2af02 → 019efc3(15커밋, 일반 push · fast-forward)
- 운영 파일이 로컬 HEAD와 바이트 단위로 동일: sw.js · index.html · js/09 · js/10 · js/28 · js/15 · js/16

**운영 스모크 검증 (실제 운영 URL) — 전부 PASS**
- 버전: `#appVersionLabel` v259 · 서비스워커 `smart-asset-manager-v259` 제어 · 캐시는 v259 하나만 남음(이전 캐시 교체)
- H.10: `data/fx/usdkrw-h10.json` HTTP 200 · 2000-01-03 ~ 2026-09-11 · 6,965 / 유효 6,693 / ND 272 · SHA-256 c3c318e3…a4a21(저장소와 동일)
- **B-1 운영 확인**(격리 브라우저): ① 캐시에 오래된 사본(08-01)이 있어도 최신 2026-09-11 사용 + 캐시 갱신 ② 오프라인 + 캐시 있음 → 캐시 사용 ③ 오프라인 + 서비스워커 캐시 없음 + 브라우저 HTTP 캐시 비움 → `SOURCE_UNAVAILABLE`(임의 환율 없음). 참고: GitHub Pages는 `Cache-Control: max-age=600`이라, HTTP 캐시가 살아 있는 10분 동안은 오프라인에서도 실제 파일이 제공된다(임의 값 아님)
- Risk: 실제 시세로 계산된 결과에서 달러 종목 환율 반영(기준일 2026-09-11) · 관측 일수 · VaR 꼬리 수 · 종목 상태 문구 · 점수 표시 정상, NaN/undefined 없음, 375px 넘침 없음. 기준 fixture를 운영 코드 + 운영 H.10으로 다시 계산해 기준값과 완전히 같음(2026-09-11 · 254 · 19.6615 · -1.7207 · -2.1546 · -10.1092 · 1.2130 · 0.8662 · 1.1117 · 69)
- MC: 격리 브라우저에서 5,000회 실행 완료 · 결과 표시 정상 · NaN 없음
- PWA: 새로고침 · 재진입 정상, 처리되지 않은 스크립트 오류 없음
- 콘솔 오류(참고 · v259와 무관): 시세 조회용 프록시 경쟁에서 실패한 요청(corsproxy · r.jina 401, stooq · naver CORS, 자체 worker 404). 관련 코드(js/01 · 08 · 11 · 13)는 v256 이후 변경 없음
- 사용자 브라우저 프로필의 저장 데이터는 읽기만 했고 수정하지 않았다(쓰기가 필요한 MC 검증은 격리 브라우저에서 수행)

**Risk / MC 개선 프로젝트: 공식 종료** (Phase 2-4 · T6 · T6 후속 · B-1 → v259 운영)
- 계획돼 있던 2-6(T7) · 2-7(T8)은 이번 종료로 착수하지 않았다. 재개하려면 별도 PM 결정이 필요하다.

**다음 과제 후보 (구현 전 · 별도 작업으로 진행)** — → **v260에서 완료**(앱 전체 문구 점검 · §45, 위 v261 절 참고)
- **"초보 사용자가 직관적으로 이해할 수 있는 앱 전체 문구 점검"**
  - 첫 문장만 읽어도 의미를 알 수 있게 · 전문용어보다 쉬운 표현 우선(필요하면 전문용어를 보조로)
  - 숫자의 의미를 함께 설명 · 계산 의미를 해치는 과도한 단순화 금지
  - 데이터 부족 · 오류 · 지연을 숨기지 않음 · 근거 없이 "안전/위험"을 단정하지 않음
  - 쉬운 설명 → 핵심 숫자 → 자세히 보기 → 전문 기준 순서의 progressive disclosure
  - 내부 코드 · 계산 로직과 사용자 표시 문구를 구분 · 정책과 계산 결과의 의미는 바꾸지 않음

---

## 📍 현재 상태 (2026-09-19 · v259 배포 직전 시점의 기록 — 현재 상태는 맨 위 v261 절) — **v259 RC GO · 커밋 대기**

> 아래 "⛔ 종료(2026-09-18)" 절과 "▶ 재개(2026-09-19)" 절은 **당시 시점의 역사 기록**이다. 종료 결정은 재개 결정으로 번복되었고, 현재 상태는 이 절이 기준이다.

**버전 · 배포**
- **현재 production: v256** (origin/main 7d2af02 · GitHub Pages). **"운영 v259"가 아니다** - v259는 아직 push/deploy 전이다.
- 기존 로컬 커밋 13개(v257 · v258 누적 작업 12개 + 종료 기록 1개, ~ab606e5)는 **이번 v259 릴리스에 함께 포함**된다.
- **v259 릴리스 커밋: `67a915f`** (Phase 2-4 · T6 · T6 후속 · B-1 + v259 버전 표시: sw.js `CACHE_NAME = 'smart-asset-manager-v259'` · index.html `#appVersionLabel` v259) + 이 인계장 커밋. **push · deploy 전**(PM 별도 승인 대기)
- **v259 RC 판정: GO** (PM, 2026-09-19)

**완료 상태**
- Phase 2-4(T1~T4 Risk 정직성 · 진단): 완료 · PASS
- T6(Risk 원화 기준 환율 반영, §44 44-15): 완료 · PASS
- T6 후속 Issue 1(환율만 오래됨 표시) · 2(환율 기준일 줄바꿈) · 3(데이터 워크플로 동시 실행 그룹) · 11-1(375px 종목명 말줄임): 완료 · PASS
- **OP-4 = 21일**(환율 자료 오래됨 진단 · 계산은 계속): PM 확정 · 유지
- **B-1**(RC 검토에서 발견): 같은 출처 data/fx/usdkrw-h10.json이 서비스워커 캐시 우선 규칙에 걸려 주간 H.10 갱신이 설치 사용자에게 전달되지 않던 문제 → sw.js에 **같은 출처 `/data/fx/` 경로만 네트워크 우선**(성공 시 캐시 저장, 실패 시 캐시, 둘 다 없으면 실패 → 앱이 `SOURCE_UNAVAILABLE`) 추가로 해결. 기존 NETWORK_FIRST_HOSTS 13개 · 캐시 우선 규칙은 무변경. §44 44-15 데이터 행에 한 문장으로 기록

**검증 결과(v259 RC)**
- Unit **510/510** · 전체 E2E **1009/1009** · ESLint **PASS** · Data Guard **PASS** · Release Guard **PASS**(CACHE_NAME · 표시 v259 일치)
- 기준 fixture 불변: 환율 기준일 2026-09-11 · 관측 254 · 변동성 19.6615 · VaR -1.7207 · CVaR -2.1546 · MDD -10.1092 · Sortino 1.2130 · 상관 0.8662 · 베타 1.1117 · 점수 69
- MC/CMA(js/15 · 16 · 26 · 27 · data/cma): origin/main 대비 변경 없음
- **H.10 데이터**: `data/fx/usdkrw-h10.json` 2000-01-03 ~ **2026-09-11**(현재 기준일) · 6,965행 · 유효 6,693 · ND 272 · SHA-256 `c3c318e394c652e216eba28897c5e2f3873322e367dd0d951515f24f8d8a4a21`

**다음 단계**
1. ~~최종 release commit~~ 완료(`67a915f`) → 2. ~~인계장 커밋~~ 완료 → 3. **PM 승인 후 push/deploy**(GitHub Pages 자동 배포) → 배포 확인 후에야 "운영 v259"로 기록한다.
- `.claude/launch.json`은 사용자 변경 - 커밋 · 수정 · 복구 금지(계속 유효)
- 범위 밖 참고: cma-update-check.yml은 별도 동시 실행 그룹 사용(겹칠 가능성 낮음) · 이후 계획 단계 2-6(T7) · 2-7(T8)은 별도 PM 지시 전 착수하지 않는다

---

## ⛔ Risk / MC 개선 프로젝트 종료 (2026-09-18 · PM 최종 결정 C. 보류) — **운영 기준은 v256**

> **다음 세션은 이 절을 먼저 읽는다.** 아래 "최근 세션 요약(2026-09-18 오후)" 이하의 Phase 1A · 1B · 2-1 · 2-2 기록(v257 · v258)은 **로컬에만 있는 미배포 작업의 이력**이며, 운영 상태가 아니다.

**운영 기준**
- 운영 버전: **v256** · 운영 커밋: **7d2af02** (origin/main) · GitHub Pages: v256 운영 중

**로컬 미배포 상태**
- 로컬 HEAD: a56c585 · 로컬 버전 표시: v258
- v256 이후 로컬 커밋 12개(444982e · c716a3f · 1343385 · 7051542 · fe77b5e · 7d61d79 · 5bd37e8 · 10bfaa5 · 5e4c942 · 8b47be6 · 6a98953 · a56c585) + 이 종료 기록 커밋 — **전부 미배포 · Push 안 함 · Deploy 안 함**
- 커밋은 삭제 · squash · rebase · reset하지 않고 **그대로 보관**한다.

**최종 PM 결정**
- **C. 보류** — 운영 main은 v256 유지, v257/v258 변경사항은 운영에 반영하지 않음, 개선 프로젝트 **종료(CLOSED)**

**MC**
- 운영 v256의 MC 로직 유지. 이번 프로젝트에서 MC 코드 변경은 없었다.
- 추가 CMA · Bootstrap · Backtest 등 구현하지 않음.

**Risk**
- 운영 v256의 Risk 로직 유지. v257/v258의 Risk 개선(Exposure Master 연결 · 결측 요인 재정규화 · 데이터 상태 진단 · 조정/원주가 분리 등)은 운영에 반영하지 않음.
- 추가 Risk 개선 중단.

**정책 문서**
- 로컬 커밋에 포함된 checklist §44(RM-MC-POLICY v1.1 · Backtest Gate A층 · 44-13 · 44-14)는 **미배포 상태로 보관**되며, 이 결정에 따라 운영 정책으로 취급하지 않는다. 운영 v256은 §40(P-1~P-9) 등 v256 시점 정책 기준이다.

**데이터 조사**
- 이번 프로젝트의 데이터 소스 실사/조사 종료. 추가 조사하지 않으며, 조사 결과를 새 개발 요구사항으로 전환하지 않는다.

**Release Guard**
- 로컬 v258 상태에서 FAIL(v258 이후 js 변경 · 최종 버전업 미실시). v258을 배포하지 않고 운영 v256을 유지하기로 했으므로 **추가 조치하지 않는다**(버전업 · sw.js · CACHE_NAME · APP_SHELL 수정 금지).

**향후 원칙**
- 별도 PM 결정 없이 Risk / MC 개선을 재개하지 않는다.
- v257/v258을 운영 버전으로 취급하지 않는다. 운영 버전은 **v256**으로 간주한다.
- 로컬 main이 origin/main보다 앞서 있으므로, 이후 다른 작업을 배포하려면 **이 12커밋의 처리 방법을 먼저 PM에게 결정받아야 한다**(그대로 push하면 v258이 배포된다).

**작업 트리**
- `.claude/launch.json`의 사용자 변경사항 보존(수정 · 복구 · 커밋 금지). 그 외 현재 상태를 임의 변경하지 않는다.

---

## ▶ Risk / MC 개선 프로젝트 재개 (2026-09-19 · PM 결정) — 위 종료 기록은 역사적 사실로 보존

- 운영 기준: **v256 / 7d2af02** (변동 없음) · 로컬 개발 기준: v258 / ab606e5 · 운영 대비 13커밋 미배포
- 종료 기록 이후 PM 결정에 따라 개선 프로젝트 재개. 순서: Phase 2-4(T1~T4) → 2-5(T6 USD/KRW 원화 Risk) → 2-6(T7 Exposure Master→MC 자산군) → 2-7(T8 JPM KRW CMA)
- 이번 단계: **Phase 2-4 T1~T4만.** T5/T6/T7/T8 제외. 1회 조사 → 1회 구현 → 1회 검증 원칙
- **v258 유지 · 커밋/Push/Deploy 금지** · 버전업은 전 단계 완료 후 최종 통합 때 PM 승인 시 1회만

### Phase 2-4 구현 내용 (미커밋 · 작업 트리에만 있음)
- **T1 종목별 가격 기록 상태** — js/10 `holdingDataStatusForDisplay` · `holdingDataStatusShortText` · `riskHoldingStatusNoteHtml`. 엔진의 `h.dataStatus`를 그대로 쓰고 새 enum 없음. 조회는 OK인데 조정주가 하루 변동이 120개 미만이면 기존 `INSUFFICIENT_HISTORY` 문구로 표시(표시만, 엔진 값 불변). Risk 세부 모달 정밀 수치 아래 + 종목 상세 모달 리스크 영역에 한 줄.
- **T2 관측 수 · VaR 꼬리 수** — js/09 결과에 `varTailObservationCount`(= 실제 VaR/CVaR 계산에 쓴 `tailReturns.length`) 추가. js/10 `riskObservationBasisNote`가 `metricStatus.var.observations`와 함께 표시. 값이 없으면 문구 없음.
- **T3 환율 미포함 고지** — js/09 `resolveRiskPriceCcy(a)`(Exposure Master RESOLVED면 원장 priceCcy, 아니면 `a.currency`)로 holding에 `priceCcy` 부여(표시용 · 계산 미사용). priceCcy≠KRW 종목이 있을 때만 js/10 `riskFxNotIncludedNote` 표시. 국내 상장 해외 ETF는 KRW라 대상 아님.
- **T4 스트레스 대체 낙폭 제거** — js/09 `computeStressScenario`에서 `?? fallbackDrop`(2020 -34 · 2022 -28) 삭제. 낙폭 표에 없는 벤치마크(현재 NASDAQ 종합)가 있으면 null + `stressStatus.{covid2020,rateHike2022}='SOURCE_UNAVAILABLE'`. 스트레스 카드는 v253부터 화면 미표시 · 점수 미사용이라 사용자 화면 변화 없음.
- 테스트: `test/risk-honesty.test.js`(신규) · `e2e/102-risk-honesty-phase24.spec.js`(신규)
- Phase 2-4 마무리(2026-09-19): PM 승인에 따라 e2e/102의 전역 선언 주석 1줄 삭제 → ESLint PASS.

### Phase 2-5 T6 구현 — Risk 원화 기준 환율 반영 (2026-09-19 · 미커밋 · 검증 단계 대기)
- 정책: checklist **§44 44-15**(제6조 6-1 시행 · §40 P-7 대체 기록, 원문 보존) + OP-4(환율 자료 21일 초과 = 오래됨, 진단용)
- 규칙: **가격통화 USD만** 통계용 조정주가 × H.10 USD/KRW. KRW 가격(국내 상장 해외 ETF 포함)은 미적용. **베타는 환산 전 현지통화**, 기술 지표는 원주가 그대로. 가격과 환율이 **함께 있는 날짜만**(채우기 · 보간 · 다른 출처 혼합 금지). 환율 기준일 = 달러 종목이 모두 환율과 함께 있는 마지막 날
- 데이터: `data/fx/usdkrw-h10.json`(2000-01-03~2026-09-11 · 6,965행 · 유효 6,693 · ND 272) ← `scripts/fx/update-usdkrw-h10.js`(검증 후 임시 파일 → rename, 기존보다 짧아지면 거부) ← `.github/workflows/update-fx-h10.yml`(매주 화 00:00 UTC, 아직 실행 안 함)
- js/09: `getRiskUsdKrwRates` · `parseUsdKrwDataset` · `convertDatedClosesToKrw`, holding에 `datedClosesLocal` · `fxStatus` · `fxLastDate`, 결과에 `fxBasis`. 환율을 못 쓰면 달러 종목의 통계 시계열을 만들지 않음(SOURCE_UNAVAILABLE / DATA_QUALITY_FAILED)
- js/10: `riskFxNotIncludedNote` → `riskFxBasisNote`(원화 환산 정의 + 환율 기준일), 종목 상세 문구 교체
- 기타: Data Guard 허용 목록에 data/fx 추가, test/risk-sandbox.js에 환율 주입(기본 = 일정 환율 → 기존 골든 무변경)
- 테스트: `test/risk-fx-krw.test.js` · `test/fx-h10-pipeline.test.js` · `e2e/103-risk-fx-krw-t6.spec.js`(신규), risk-honesty · e2e/102 문구 갱신

### T6 이후 기록 (2026-09-19 · 위 T6 절의 "검증 단계 대기"는 당시 시점 기록)
- **T6 1회 검증**: CONDITIONAL PASS(정책 · 계산 · 데이터 일치, BLOCKER 없음) → OP-4 적정성은 PM 결정 사항으로 분리 → **PM이 21일 유지로 확정**
- **T6 후속 Issue 1~3**(js/10 · 워크플로 2개): ① 가격은 최신이고 환율만 오래된 DATA_STALE이면 "환율 자료 오래됨 (환율 기준일 …)"(가격 날짜를 쓰지 않음) ② "환율 기준일: 날짜"를 `whitespace-nowrap`으로 묶음 ③ update-fx-h10.yml · update-ticker-master.yml에 `concurrency: data-update-main-push`(취소 없음, cron · 스크립트 무변경) → PASS
- **Issue 11-1**(js/10 `riskHoldingStatusNoteHtml`): 상태 목록 줄을 `flex flex-wrap`으로 바꿔 375px에서 긴 상태 문구가 다음 줄로 내려가고 종목명은 말줄임하지 않음(1440px는 한 줄 유지) → PASS
- **최종 RC 검토**: NO-GO(B-1) → **B-1 해결**(sw.js `/data/fx/` 네트워크 우선 + v259 버전 표시 1회 적용, `e2e/104-sw-h10-network-first.spec.js`로 실제 서비스워커 A 최신 반영 · B 오프라인 캐시 · C 둘 다 없음 SOURCE_UNAVAILABLE · D 다른 자산 캐시 우선 유지 확인) → **GO**
- 이 절의 코드 변경은 기록 시점에 미커밋이었고, 이후 릴리스 커밋 `67a915f`에 포함되었다. 현재 상태는 맨 위 "📍 현재 상태" 절을 따른다.

---

## 최근 세션 요약 (2026-09-18 오후) — 📋 **Risk · MC 전면 개선 정책 확정 (RM-MC-POLICY v1.1)** (버전 변경 없음 · v256 유지)

- **코드 변경 없음.** `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md`에 **§44**(제1조~제49조)만 추가했다. js/ · index.html · sw.js · test/ · e2e/ 전부 무변경, 버전도 v256 그대로다. 화면에서 달라지는 것은 없다.
- 경위: Risk/MC 전면 재감사(READ-ONLY) 2회 + PM 검토 5라운드 → PM 최종 승인(2026-09-18). **조사 단계 종료**(반복 조사 금지). 이후는 Phase별 구현 1회 + 검토 1회.
- 핵심 정책(자세한 내용은 §44 조문):
  - **제2조**: §40 **P-7**(환율 미반영) → §44 제6조로, §40 **P-2**(공통 120일 미만이면 전체 INSUFFICIENT) → §44 제7·12조로 **시행 시점부터 대체**. 그 전까지 기존 조항 유효.
  - **제5조 Exposure Master**: Risk 벤치마크와 MC 자산군이 같은 사실원장 하나를 본다. 현재 js/16 `resolveMcAppAssetClass`가 Return Key에서 자산군을 추론하는 구조를 **사실 판정 축으로 이관**한다. 자산유형별 필수 필드만 강제(전 필드 강제 아님).
  - **제6조 FX**: **Risk = 가격통화 기준 측정 / MC = 경제적 환노출 기준 생성.** 원화상장 해외ETF에 환율을 다시 곱하지 않는다(이중계상). 미확인 FX·헤지비용을 0으로 두는 것 금지.
  - **확인된 사실**: js/15·16·18에 환율 계산이 아예 없다(js/19에 안내 문구만) → 현재 MC는 전 해외자산에 FX=0·헤지비용=0을 암묵 적용 중. 이 조는 MC 해외자산 FX 모델 전체가 대상이다.
  - **제7·12조 Risk**: 지표별 기간(1Y/2Y/3Y) + **Metric-level Partial Display**(일부 지표 부족으로 전체를 막지 않음). **3년 적용 시점은 제41조 Yahoo 확인 이후**(정책 확정 ≠ 시행).
  - **제13·17·19조 MC**: GBM은 Baseline 유지. 후보 = CMA + 월간 TR 패널 + Joint Stationary Block Bootstrap + CMA Re-centering. **Block Length는 Calibration에서 1개 선정 → 고정 → Evaluation에서 Gate 1회**(사후 선택 금지). Gate 실패 시 GBM 유지.
  - **제21~37조 Backtest Gate**: 결과 보기 전 A층 확정 / Horizon 1M·3M·6M·1Y 각각 필수 관문 / 3계층(필수검정·절대밴드+최소표본·보조진단) / 계층 배정 사전 고정 / 구간 내부만 Holm / **최소 표본 미달은 PASS가 아니라 NOT_EVALUABLE_DATA** / 중첩 구간은 bootstrap null 분포 / 보조진단은 **미채택만 가능, 채택 근거 불가** / 상태 PASS·FAILED_BACKTEST·NOT_EVALUABLE_DATA·REPRODUCIBILITY_FAILED 구분 / 사후 변경 금지.
  - **제33조**: 20년·30년 결과는 out-of-sample 검증 결과가 아니라 장기 구조적 시뮬레이션 — 화면에도 그렇게 표기.
  - **제38조**: MC 결과에 Model/Policy/Data Version·Seed·Input Signature. 모델 변경 시 기존 결과를 새 모델 결과로 재해석·덮어쓰기 금지.
  - **제46조**: Phase 1A는 Exposure Master를 **비활성**으로 도입(기존 경로 유지), 1B에서 데이터가 채워진 뒤 활성화 — 빈 원장이 Risk·MC를 일시에 차단하는 사고 방지.
  - **제47조 STOP-1~6**: 정책 의미 변경 · 선행조건 미확보 · 사용자 입력 의미 변경 · 데이터 손실 가능성 · 의도치 않은 사용자 가시 동작 · 사전 확정되지 않은 판단 필요 → 즉시 중단·보고.
- **[같은 날 추가] Backtest Gate v1.0 A층 확정 → §44 44-10(제50조~제66조)에 반영.** 아직 구현 아님(문서만).
  - PM 채택 3건: ① 필수 Horizon = **1M · 3M**(6M·1Y는 보조, 20Y·30Y는 직접 OOS 아님) ② Kupiec 최소표본은 **검정력 기준**(p0=.05, p1=.10, α=.05, power=.80) ③ 중첩 귀무분포는 **MC-NULL**(기존 "y* 생성 후 블록 재표집"은 중첩을 재현하지 못해 폐기).
  - Claude 확정분: α=0.05(Horizon 내부 Holm, Horizon 간 비보정은 의도된 보수적 설계 — 독립 가정 시 단순 참고값 1−0.95²≈9.75%이며 이를 실제 상한으로 해석하지 않는다) · PIT-AD(최소표본은 사전등록 검정력 시뮬레이션으로 산정, **N=50 같은 관행값 금지**) · Christoffersen 1M만 필수 · 변동성 밴드 ln1.25(최소표본 91) · VaR 예외율 밴드 [1%,9%](추정정밀도 114, 검정력 기준과 **개념 분리**) · 분위수는 보조이며 `max(0.05,1.96SE)` 방식 **폐기**(소표본에서 밴드가 넓어지는 구멍) · 단조성 위반은 Veto · MDD는 보조 · Cal=max(120개월,40%)+embargo 12개월+Eval 나머지 · Block L은 Politis–White(Calibration 전용) → 최근접 후보 · MC-NULL B=10,000/seed 20260101 + **사전 size 검증 필수** · Veto V-1~V-5와 정책 tripwire T-1(P99/P50 20배, 통계 기준 아님) 구분 · 재현성 실패는 REPRODUCIBILITY_FAILED.
  - **제22조(4개 Horizon 전부 필수)는 제66조로 대체**. 원문은 44-5에 보존하고 대체 관계를 44-11에 기록(삭제하지 않음).
  - **3M 필수 유지(PM 확정 · 44-11-1에 사전 등록)**: 제61조 분할과 제60조 최소표본을 적용하면 1M은 평가 가능하나 **3M은 현재 어떤 분할·시나리오에서도 표본 미달**이다. 그래도 **3M을 1M으로 낮추지 않고, pooling으로 표본을 보충하지도 않는다.** 이 경우 판정은 **NOT_EVALUABLE_DATA**(= "현재 데이터로는 사전 등록된 검증을 수행할 정보량이 없다")이며 **FAILED_BACKTEST가 아니다**. 적법한 장기 데이터가 확보되면 동일 Gate를 그대로 재실행한다(제19조).
- **[Phase 1A 완료] Exposure Master 구조 도입(비활성)** — 신규 파일 2개만 추가하고 **기존 파일은 한 줄도 바꾸지 않았다**(js/28-exposure-master.js, test/exposure-master.test.js).
  - `EXPOSURE_MASTER_ENABLED = false`. 원장(`EXPOSURE_MASTER_ENTRIES`)은 **비어 있고**, `resolveExposure()`는 비활성 상태에서 항상 `UNRESOLVED / MASTER_INACTIVE`를 돌려준다 → 기존 Risk·MC·Return Key 경로가 그대로 실행된다(§44 제46조).
  - **index.html에 아직 로드하지 않았다.** index.html은 APP_SHELL이라 손대면 Release Guard가 버전 bump를 요구하는데, Phase 1A는 화면·계산 무변경이 원칙이라 로드와 활성화를 Phase 1B로 함께 미뤘다.
  - 구조: assetClass · marketExposure · benchmark · **priceCcy / underlyingCcy / fxExposure(3개 독립 필드)** · hedgeStatus · conversionMethod · evidence · version. 자산유형 8종(§44 44-1 매트릭스)별 **필수 필드만** 요구하고, 판정은 RESOLVED / UNRESOLVED / BLOCKED.
  - FX 규칙을 검증으로 고정: 환헤지형은 fxExposure=NONE + conversionMethod=HEDGE_COST, 환노출형은 EXPOSED + FX_MULTIPLY, KRW/KRW인데 EXPOSED는 모순 → 전부 BLOCKED. **미확인을 UNHEDGED·FX=0으로 가정하지 않는다.**
  - 식별자는 **티커 기준 공통 사실**이며 소유자·계좌를 섞지 않는다. 중복 식별자는 어느 쪽도 채택하지 않는다.
  - 유형 추정(`suggestExposureAssetType`)은 참고용이며 국내상장 ETF의 기초자산·환헤지 여부는 **null**을 돌려준다(근거 없는 자동 확정 금지 — 확정은 1B에서 사람이).
  - 검증: 단위 433/433 · E2E 989/989 · ESLint · Data Guard · Release Guard 전부 PASS. 커밋 `7051542`.
- **[Phase 1B 완료] Exposure Master 데이터 구축 · 활성화 (v256 → v257)**
  - 저장소에는 실제 사용자 보유자산 데이터가 없다(Data Guard 정책). 그래서 대상은 **앱이 코드로 이미 아는 종목**이다 — js/09 `SECTOR_MAP`(국내 16 · 미국 20) + `ETF_HOLDINGS_MAP`(13) → **49종 등록: RESOLVED 32 · UNRESOLVED 17 · BLOCKED 0**.
  - 근거는 전부 저장소 안에서 재확인 가능한 것만 썼다: `data/ticker-master.json`(KIS 공식 종목마스터 2026-09-08)의 상장 거래소 + js/09 ETF 구성표 label. **외부 로그인 · API Key · 유료 데이터 없음.**
  - **UNRESOLVED 17건은 전부 "앱에 대응 지수가 없음"이 사유**(missing=benchmark 하나뿐): KODEX200/TIGER200(앱에 KOSPI200 없음 · KOSPI로 대신하지 않음) · TQQQ/SOXX/SMH/SCHD/TLT/IEF · NYSE·AMEX 상장 미국주 9종. TSM(ADR)은 기초 기업의 통화·자산군 근거가 없어 **등록 자체를 하지 않았다**.
  - **Risk 연결**: js/09 `resolveRiskBenchmark`가 원장을 먼저 본다. 단 ① RESOLVED 항목만 ② 앱 기록 이름이 다른 상품(펀드)을 가리키면 쓰지 않는다(기존 `looksLikeFundName` 방어 유지) ③ 나머지는 기존 판정 그대로. **결과 키는 전부 기존과 동일**하고 바뀐 것은 진단용 `source` 라벨뿐이다(화면·계산 미사용).
  - **MC 연결**: `resolveExposureAssetClass()` 연결점만 제공하고 **js/15·16은 손대지 않았다**(자산군 이관은 Phase 1B 범위 밖 · §44 EM-3은 이후 단계). Return Key(js/05)도 무변경 — 테스트가 js/05·15·16에 `resolveExposure` 참조가 없음을 고정한다.
  - FX 3필드를 분리해 채웠다: 국내주식은 priceCcy=KRW만(환 필드 없음), 미국 상장은 priceCcy=USD·underlyingCcy=USD·fxExposure=EXPOSED·conversionMethod=FX_MULTIPLY, 해외 ETF는 hedgeStatus=UNHEDGED까지. **원화 가격계열에는 환산을 걸지 않는다**(이중계상 방지).
  - 검증: 단위 **449/449** · E2E **989/989** · ESLint · Data Guard · Release Guard(v257) 전부 PASS. 브라우저 실측으로 js/28 로드 · 원장 49건 · QQQ→NASDAQ100 · 삼성전자→KOSPI · 미등록 종목 UNRESOLVED 확인.
  - 기대값 갱신 2건(사유 주석 포함): `test/risk-engine.test.js` P-4의 source 라벨, `test/exposure-master.test.js`의 1A 비활성 전제 → 1B 활성 전제. **테스트를 삭제하거나 약화시키지 않았다.**
  - 커밋 `7d61d79`. Push·배포 안 함.
- **[Phase 2-1 완료] Risk 데이터 품질 · 진단 · 지표별 부분 표시 (v257 → v258)** — **위험점수와 화면이 실제로 바뀐 첫 단계다.**
  - **정책 변경(PM 승인)**: §40 **P-8의 "결측 요인 50점 대체"를 폐지**하고 §44 **44-13**에 대체 이력을 기록했다(P-8 원문·가중치·임계값·등급·극단가산은 그대로). 결측 요인은 점수에서 빼고 **남은 가중치로 재정규화**하며, 요인이 하나도 없으면 점수를 만들지 않는다. 운영 파라미터 3건은 44-14에 기록(OP-1 stale 10일 · OP-2 관측기간 감점 최대 10점/240일 기준 · OP-3 지표별 목표 관측 수).
  - **R-01**: 같은 이유로 "조용한 대체" 3곳을 더 제거 — 손실위험 요인 내부의 50 채움, 기술·수급 요인의 종목 기본값 50, 위험기여도의 베타 1.0 가정. 결측이 하나도 없으면 **점수는 예전과 완전히 동일**(테스트로 고정).
  - **R-06**: §44 제9조 상태 9종을 실제로 구분한다(`RISK_DATA_STATUS`). 조회 실패 / 티커 불량 / 이력 없음 / 이력 짧음 / 기준 지수 미확인 / 공통 거래일 부족 / 오래된 데이터 / 품질 불량 / 출처 없음. `fetchDailyClosesWithStatus` · `getCachedDailyClosesWithStatus` 신설(기존 함수는 얇은 래퍼로 유지).
  - **R-09**: **전체 숨김 조기 반환을 제거**했다. 공통 거래일이 120일 미만이어도 집중도·섹터·기술 신호는 계산해 보여주고, 가격이 필요한 지표만 `metricStatus`에 사유와 함께 UNAVAILABLE로 남긴다.
  - **R-08**: 신뢰도에 관측기간 충족률을 반영(240일 미만이면 비례 감점, 최대 10점). 121일과 250일이 같은 신뢰도로 보이던 문제를 고쳤다.
  - **R-11**: `buildPortfolioCommonReturns(list, commonDates)` — 길이가 다르면 합치지 않는다. 지표별 관측기간(R-02) 도입 시 생길 "가장 오래된 구간끼리 더하는" 조용한 오류를 미리 막았다.
  - **화면**: 요인 막대가 0%·50%가 아니라 **「점수 없음 + 사유」**로 표시되고, 요약·상세 상단에 "점수에 넣지 못한 항목"을 명시한다. 내부 코드(BENCHMARK_UNRESOLVED 등)는 한글 문구로만 노출한다(좁은 값 칸은 짧은 문구). What-If 판정은 엔진·화면 공용 `canComputeScenarioRisk`로 통일.
  - 검증: 단위 **464/464** · E2E **989/989** · ESLint · Data Guard · Release Guard(v258) PASS. 375px 실측(14px 미만 0건 · 가로 넘침 없음). 기대값 갱신은 전부 사유 주석과 함께: risk-engine(결측 50 → null · 전체 숨김 → 부분 표시), risk-rules(기술요인 실효 가중치), e2e/39(67 → 68 재정규화).
  - 커밋 `10bfaa5`(정책) · `5e4c942`(구현). Push·배포 안 함.
- **[Phase 2-2 완료] R-03/R-04 조정주가·원주가 분리 (버전 그대로 v258 — PM 지시로 중간 버전업 없음)**
  - `parseYahooDailySeries`가 `indicators.adjclose`를 함께 읽어 **`{closes(원주가), closesAdj(조정주가), volumes, dates}`** 를 돌려준다. adjclose가 없으면 `closesAdj = null`(원주가로 대체하지 않음), 그날만 비면 그 자리만 null.
  - `datedClosesFromSeries(data, basis)` — basis(`'adjusted'`/`'raw'`)를 **반드시 골라야** 한다(기본값 없음). `hasAdjustedCloses()` 추가.
  - **통계 경로(조정주가)**: 종목 `datedCloses`·`returns`·`mdd`, 지수 시계열, 공통 거래일 → 변동성·베타·상관·VaR·CVaR·MDD·Sortino. **기술 경로(원주가)**: `closesRaw` → RSI·MA20/60/120·52주·거래량 급증·수급 신호. 종목 분석 모달도 같은 기준으로 분리.
  - **조용한 fallback 금지**: 조정주가가 없으면 통계 지표를 만들지 않고 기존 9종 중 **SOURCE_UNAVAILABLE**로 표시한다(새 상태 추가 0건). 상태 우선순위는 품질불량 → 조정주가 없음 → 오래됨.
  - 계산식·임계값·가중치·등급은 한 줄도 바꾸지 않았다. 배당·분할이 없어 두 가격이 같으면 **결과도 예전과 동일**(테스트로 고정).
  - 테스트: 신규 `test/risk-price-basis.test.js` 10건 — 원주가와 조정주가를 **의도적으로 다르게** 만든 fixture로 "어느 배열이 실제로 쓰였는지"를 값으로 증명. 샌드박스 `setDailyCloses`가 `closesAdj` 미지정 시 원주가와 같게 채운다(무배당 종목의 실제 응답과 동일). `withAdjusted()` 헬퍼 추가.
  - 검증: 단위 **474/474** · 위험 관련 E2E **111/111** · ESLint · Data Guard PASS.
  - **Release Guard는 FAIL**이다 — "APP_SHELL(js/09)이 바뀌었는데 CACHE_NAME이 v258 그대로"라는 경고이며, **PM이 중간 버전업을 금지**했기 때문에 의도된 상태다. **최종 통합 검증에서 한 번에 버전업하면 해소된다. 그 전에는 릴리스·Push 금지.**
  - 커밋 `6a98953`.
- **남은 Phase 2 항목**: R-02(지표별 1Y/2Y/3Y 실제 조회 — 제41조 Yahoo 확인 선행) · R-05(Risk FX, 일별 환율 필요) · R-07(스트레스 실측화, 장기 패널·라이선스 선행). R-03/R-04는 완료.
- **참고(범위 밖·미해결)**: js/05의 상관 계산 경로(`dailyReturnsFromCloses(data.closes)`)는 여전히 원주가를 쓴다. MC 도메인이라 이번 범위에서 제외했다(§44 제13조 이후 CMA 경로가 주 경로).
- 남은 선행조건: 장기 패널 소스 라이선스(제40조, FRED는 계열별 확인) · 패널 저장/배포 위치 · Yahoo 사용조건(제41조) · 환헤지 비용(한·미 단기금리차) 데이터. 확보 실패 시 0으로 채우지 않고 UNRESOLVED 차단.
- 알아둘 점: 제14조 패널이 구축되면 DEV_EX_US · CASH · FX가 새로 해소되지만 **REAL_ESTATE · CRYPTO · Gold 이외 원자재 · BOND는 계속 미지원**이다(현재 CMA 매핑은 KR/US/EM 3종뿐). 개선 후에도 지원되지 않는 자산군이 있다는 점을 제품 고지·릴리스 노트에 명시해야 한다(제14조).

## 최근 세션 요약 (2026-09-18 오전) — 🔀 **v256 소유자 카드 순서 · 실현손익 배지 문구** (v255 → **v256**)

**로컬 변경(커밋 전) · push/배포 안 함.** 체크리스트 **§43**. v255(`b083092`)까지는 origin/main 반영 완료.

- **필터 독립 재확인**: 상단 필터(`state.filters`)와 총자산 카드 보기 버튼(`assetListViewMode`)은 이미 독립 - 코드 변경 없음.
- **소유자 카드 순서**(index.html): 신랑 · 와이프 모두 포지션 목표비중 그래프 → 종목 목록 순서로 맞바꿈(id · 렌더 함수 · 계산 · 소유자 분리 무변경).
- **총 실현손익 배지**(js/02): 「총 실현손익 · 전체 자산: 금액」 → 「총 실현손익 : 금액」(라벨 문자열만).
- **자산 세부현황 목록 범위 분리**(js/07 `renderTable` → `tableAssets()`): 상단 필터는 상단 도넛 그래프에만 적용되고, 총자산 · 보유 자산 수 · 목록은 항상 전체 기준이다. v230 "필터 범위 통일"(59b4c75)을 PM 결정으로 되돌린 것 - 사용자가 "상단 필터를 바꾸면 하단 종목 수가 변한다"고 확인했고 실측으로 재현됐다. 목록의 필터 전용 빈 안내 문구는 제거.
- **RISK 제목 옆 ⓘ 버튼 삭제**(index.html): `data-info-tip` 없이 `title`만 있어 모바일에서 무동작이던 유일한 No-Op. 제목 · 범위 고지 · 진단 카드 · RISK 계산 무변경.
- **테스트**: 신규 `e2e/101`(4) · 기대값 갱신 `e2e/77` D · E · `e2e/40` 13(삭제된 ⓘ title 대신 RISK 영역 전체 안내 확인). SW `smart-asset-manager-v256` + appVersionLabel v256.
- **전수 점검 결과**: 앱 전체 클릭 요소 187개 중 No-Op은 RISK 제목 옆 ⓘ 하나뿐이었고, 이번에 삭제했다(나머지는 직접 리스너 또는 위임 핸들러 연결 확인).

---

## 최근 세션 요약 (2026-09-18) — 🔁 **v255 UI 상태 통일 · 참고값 기준 표시** (v254 → **v255**)

**로컬 커밋만 · push/배포 안 함(PM 판단 대기). v254(`61bcd93`)도 아직 로컬.** 체크리스트 **§42**.

- **필터**: 상단 필터(`state.filters`)와 자산 세부현황 보기 버튼(`assetListViewMode`)은 이미 독립 - 코드 변경 없음.
- **펼침 상태**(js/03 `resetAllAccordionsOnTabSwitch`): 자산 세부현황 그룹 · 목표 비중 종목 행 · 기간별 실현손익 행 · 대시보드 상세 현황 보기 · MC 결과 주의사항 묶음/장기 가정 출처(js/19 `collapseMonteCarloResultAccordions`)를 탭 전환 시 닫는다. MC ⓘ 팝업은 열 때 주의사항 묶음 펼침 기록을 지운다(첫 클릭이 안 먹던 문제).
- **스크롤**(js/03 `pushModalHistoryState` → `resetScrollOfNewlyOpenedModals`): 새로 연 팝업만 맨 위로(겹친 아래 팝업 · 여는 함수의 의도적 스크롤은 그대로). 닫힘은 MutationObserver로 기록. 탭 전환 문서 스크롤은 원래 맨 위.
- **참고값 제목**: 「20년 후 자산 참고값 (일반적 수익률 적용)」(js/05 · index.html) - 값 무변경.
- **테스트**: 신규 `e2e/100`(11) · 기대값 `e2e/11` · `e2e/94` · `e2e/80` E(탭 왕복 후 접힘). js/03의 MutationObserver는 단위 테스트 가짜 DOM을 위해 존재 여부를 확인한다. SW `smart-asset-manager-v255` + appVersionLabel v255.

---

## 최근 세션 요약 (2026-09-17 심야 2) — 🧹 **v254 v253 누락 UI 1건(표시만)** (v253 → **v254**)

**v253은 `f15205a`로 push · Pages 배포 성공(run 35229192331). v254는 로컬 커밋만 · push/배포 안 함(PM 판단 대기).** 체크리스트 **§41-2**.

- **메인 Risk 카드 하단 계획 확인 안내 미표시**(js/10 `RISK_SUMMARY_SHOW_PLAN_CHECK_NOTE = false`): 「📋 이 점수는 가격 변동 위험만 봅니다 … 포트폴리오 설정에서 보기」만 그리지 않는다. v253 지시 스크린샷 2의 붉은 영역이었는데 v253에서 빠뜨렸다. `#riskPlanCheckBtn` 이동 처리 코드 · 범위 고지 · 점수/진단/리스크 감지는 그대로.
- **테스트**: `e2e/99` F(4) 추가 · 기대값 갱신 `e2e/40` 7 · 8 · 10 · 뷰포트 · `e2e/72` G. SW `smart-asset-manager-v254` + appVersionLabel v254.
- **참고**: 신랑/와이프 목표 비중 드롭다운 동시 펼침 보고는 조사(실제 렌더 높이 측정) 후 사용자 확인으로 "버그 아님" 종료 - 코드 변경 없음.

---

## 최근 세션 요약 (2026-09-17 심야) — 🧹 **v253 UI 정리 4건(표시만)** (v252 → **v253**)

**v252는 `d67dd05`까지 origin/main push · Pages 배포 성공(run 35218933475). v253은 로컬 커밋만 · push/배포 안 함(PM 판단 대기).** 체크리스트 **§41**에 기록.

- **Risk 세부 모달**(js/10): 과거 하락장 가정 손실(2020 · 2022) 카드와 What-If 영역을 `RISK_DETAIL_SHOW_STRESS_AND_WHATIF = false`로 렌더링하지 않는다. 계산 · 프리셋 클릭 처리 · 문구 함수는 그대로(다시 보이려면 이 값만 true).
- **매크로 브리핑**(index.html): 접기 버튼 「📌 세부 내용 보기」 → 「📄 상세 현황 보기」. 동작 무변경. 관련 주석도 새 이름으로.
- **목표 비중 드롭다운**: 조사 결과 신랑/와이프 상태(js/04 `positionAnalysisAccordionOpen`)는 이미 독립이고 재현되지 않았다 - 코드 변경 없이 `e2e/99` C로 고정. 오해 가능성: 항상 펼쳐진 「전체 포지션별 목표비중 분석」 카드가 와이프 제목 바로 아래라 와이프가 열린 것처럼 보임(범위 밖 · PM 판단).
- **일반계좌 적립계획 버튼**: 「적립금 설정」 → 「적립설정」(팝업 제목 「적립금 설정」은 그대로).
- **테스트**: 신규 `e2e/99`(8) · 기대값 갱신 `e2e/80` G · `e2e/97` 3 · `e2e/98` 3 · 5. SW `smart-asset-manager-v253` + appVersionLabel v253.
- **v252 후속(같은 날)**: `d67dd05` e2e/95 간헐 실패 안정화(부팅 시세 갱신 완료 `lastRefreshAt > 0`까지 기다린 뒤 요청 수집) · v252 최종 검증 · push.

---

## 최근 세션 요약 (2026-09-17 밤) — 📐 **v252 Risk 계산 정책 P-1~P-9 반영** (v251 → **v252**)

**PM 최종 반영 지시 · 코드 · 테스트 · 체크리스트 · 인계장을 로컬 커밋 1개로 정리(PM 지시: 하나의 논리적 커밋) · push 안 함 · 배포 안 함.** 체크리스트 **§40**(P-1~P-9 표 · 화면 · 검증 · 남은 위험)에 기록. v251 커밋(`f7acf3b` · `33d0746`)도 아직 로컬에만 있다(origin/main = `4b29a53`).

- **P-1 공통 거래일**(js/09): 포트폴리오 일간 수익률을 모든 위험 대상 종목의 날짜별 종가 **교집합**으로 결합(`buildCommonDateReturns` · `buildPortfolioCommonReturns`). 끝에서부터 순번 맞추기 · 0% 채움 · 제외 · 재정규화 없음. 상관 행렬 · 상위 2종목 상관 · 위험 기여도 · What-If도 같은 `commonReturns` 사용. 날짜 없는 시계열은 위치 결합 폴백 삭제(`alignedReturnPair` → 빈 배열).
- **P-2 최소 표본 120**: 공통 수익률 < 120 → `dataSufficiency.status='INSUFFICIENT'`, 점수 · 등급 · 하위 점수 · 신뢰도 · 위험 지표 전부 null(50 대체 없음). 비중 · 집중도 · 섹터 · 종목 단위 필드는 남김. 종목 베타도 종목↔벤치마크 공통 수익률 120 미만이면 null. 포트폴리오 베타는 모든 종목에 베타가 있을 때만. `MIN_RETURNS_FOR_STATS=10` 유지.
- **P-3 거래량**: `parseYahooDailySeries`(결측 → null, 실제 0 유지) · `computeVolumeMA`(null 제외). 마지막 거래량 결측이면 급증/신호 없음.
- **P-4 벤치마크**: `resolveRiskBenchmark` - ETF 구성표 라벨이 앱 지수와 같을 때(나스닥100 · S&P500)와 개별 주식의 종목 마스터 상장 거래소(KOSPI · KOSDAQ · NASDAQ 종합)만. 그 외 UNRESOLVED(null). 옛 `getBenchmarkKeyForTicker`는 종목 분석 모달용으로 남아 있으나 위험 계산은 쓰지 않는다.
- **P-5**: 채권 모델 없음. 스트레스는 모든 종목에 벤치마크 · 베타가 있을 때만(가정 베타 1.0 삭제). 없으면 화면 "계산할 수 없음 (기준 지수나 시장 민감도를 확인할 수 없는 종목 포함)".
- **P-6~P-9**: 섹터 · 환율 · Risk Score 구조(가중치/임계값/결측 50/등급/극단 가산/신뢰도/진단) · 위험 알림 팝업(미연결 유지) 전부 무변경.
- **화면(js/10)**: 데이터 부족이면 요약 카드 · 세부 모달에 "종합 위험점수 계산 불가 (데이터 부족)" + 공통 거래일 수 안내만. What-If 차단. 분기는 `status === 'INSUFFICIENT'`일 때만(예전 형태 결과는 정상). 종목 베타 ⓘ 설명 보강. SW `smart-asset-manager-v252` + appVersionLabel v252.
- **테스트**: `test/risk-engine.test.js`(날짜 · 종목 마스터 부여로 Golden 값 동일 유지 + P-1~P-5 · 경계 · What-If 신규) · `test/risk-rules.test.js`(날짜 부여) · `test/risk-sandbox.js`(`setTickerMaster` · `withDates`) · 신규 `e2e/98-risk-data-sufficiency.spec.js`(9) · `e2e/97` 금지 표현 검사에 데이터 부족/스트레스 불가 화면 추가.
- **검증**: Unit **421/421**(risk-engine · risk-rules 81/81) · 관련 E2E **88/88**(39 · 40 · 67 · 72 · 80 · 97 · 신규 98) · 전체 E2E **962/962** · ESLint PASS · Data Guard PASS · Release Guard PASS. 같은 달력 fixture의 Golden 값(위험점수 66 · 하위 점수 · 베타 1.101037 · 변동성 · MDD · VaR · CVaR · 스트레스 · 신뢰도 92) 동일 · 서로 다른 시장 달력은 예전 인덱스 결합과 다른 값(의도) · Macro · MC(js/15~19) · Return Key · CMA 파일 diff 0.
- **남은 위험**: 브랜드 키워드 없는 국내 ETF가 '주식'으로 저장되면 KOSPI를 받음 · NYSE/AMEX 주식은 베타/스트레스 null · NASDAQ 종합은 스트레스 대체 낙폭 사용 · 종목 마스터 캐시 없는 첫 실행은 다음 갱신까지 UNRESOLVED · 이력 120 거래일 미만 종목이 하나라도 있으면 사용자는 데이터 부족 안내를 본다(의도).
- **push/배포 주의**: `main` push = GitHub Pages 자동 배포. v251 · v252 모두 PM 별도 승인 전까지 로컬에만 둔다.

---

## 최근 세션 요약 (2026-09-17 오후) — 🔤 **v251 Macro/Risk 용어 · 설명 문구 정비(문구만)** (v250 → **v251**)

**PM 승인 구현 · 코드 커밋 `f7acf3b` · 체크리스트/인계장 커밋은 이 커밋 · 배포 안 함(PM 별도 승인 대기).** 체크리스트 **§39**(표시 용어 기준표 · 기존 정책 연결 · 검증 · 보류)에 기록.
**계산 · 판정 무변경** - Risk Score 가중치/계산식/구간, 6개 요인, VaR · CVaR · 베타 · 상관 · MDD · 52주 · Sortino · Stress · 위험 기여도 · RSI · 이동평균 · 볼린저 · 거래량 신호 판정, 감지 태그, 데이터 충분도, What-If(공격적/균형/보수적 · 15% 포함), Macro 수집 · 지표 10개 · 규칙 순서 · 임계값, MC · CMA · Return Key 전부 그대로.

- **바뀐 표시**(js/10 중심 · js/09 `flowSignalLabel` 라벨 · js/08 KIS 라벨 · index.html 알림 버튼 이름): VaR "하루 하락 기준선(VaR 95%)" · CVaR "하락이 컸던 날 평균(CVaR 95%)" · 베타 "시장 민감도(베타)"(1줄 진단은 베타<1에서도 참인 정의형 문장) · 상관 "보유 종목 간 동조성(상관)" · 스트레스 "…가정 시 (추정)" · 소르티노 "하락 변동 대비 수익" · RSI 과열권/중립/과매도권 · 이동평균 상승/하락 배열 · 거래량 신호(추정) · VIX(변동성) · 행동 권유 표현 제거(함께 확인할 점 · 포트폴리오 설정으로 이동 · 함께 볼 점) · 원/달러 · 美10년물 · 금 · 달러인덱스 의미 꼬리 문장 제거 · 매크로 해설 중 PM 지정 문장 교체(규칙 그대로).
- **문구 외 변경 2건**: 종목 분석 하단 "위험 관리 일반 원칙" ⓘ 버튼 1개가 승인 문장("🎯 참고: …") 본문 표시로 대체(PM 수용) · SW `smart-asset-manager-v251` + appVersionLabel v251(Release Guard).
- **검증**: Unit **410/410**(신규 `test/risk-terminology.test.js` 8) · 관련 E2E **79/79**(39 · 40 · 67 · 72 · 80 · 신규 97) · 전체 E2E **953/953** · ESLint PASS · Data Guard PASS · Release Guard PASS · 375/1440 Light/Dark 확인. 변경 전후 계산 · 판정 스냅샷 동일(합성 포트폴리오 · 판정 격자 · Macro 규칙 12케이스) · diff 골격 비교로 계산/조건식 변경 0 확인.
- **테스트 수정**: `e2e/80` VIX 타일 라벨 기대값 · `e2e/39` 9번 분기 표지('역배열' → '하락 배열'). 가드 `e2e/97`은 "최대 손실이 아닙니다"(승인 부정문)만 예외.
- **보류(해결하지 않음)**: T4 진단/점검 항목 표시 로직 중복 · F-7 위험 기여도 음수 0 처리 · C-15 Macro 규칙 민감도 · D-6 상관관계 가이드 중복 · S-40 What-If 프리셋 · 375px VIX 타일 라벨 잘림 · HTML 주석의 옛 용어 · PM이 지정하지 않은 매크로 impact/note 문장.
- **push/배포 주의**: GitHub Pages 소스가 `main /`이라 **main push = 자동 배포**다. v251 push 여부는 이 사실을 보고한 뒤 PM 결정에 따른다.
- **참고(정정)**: 아래 v250 섹션의 "미커밋 · push/배포 안 함"은 당시 기록이다 - v250은 이후 `4b29a53`까지 push · Pages 배포 완료됐다.
- **G:\AI(Local Bridge)**: 같은 날 별도 작업으로 결함 3건(여러 줄 입력 · UTF-8 · finish_reason/max_completion_tokens 4096)을 수정했다(jasan 저장소 밖, git 없음 · 수정 전 원본 백업은 남아 있지 않음). Groq/Cerebras AI 접목 계획은 PM이 폐기했다 - jasan에 AI를 넣지 않는다.

---

## 최근 세션 요약 (2026-09-17) — 🧹 **v250 Monte Carlo 결과 화면 정리(UI/IA/문구만)** (v249 → **v250**)

**PM 작업 승인(v250 후보) 구현 · 미커밋 · push/배포 안 함(PM 승인 대기).** 체크리스트 **§38**(UX-1~9 · 38-1 PM 확인 · 38-2 파일)에 전체 기록. **계산 무변경** - js/15 · 16 · 17 · 18 · 20 · 21, CMA(§37), Return Key, 목표 확률 · 계좌/소유자 범위 계산, state schema diff 0.

- **바뀐 화면**: 소유자 버튼 가구 전체 | 신랑 | 와이프 · 계좌 범위 통합 | 일반계좌 | 절세계좌(data-scope · 기본 선택 그대로) · 범위 막대 삭제(`renderBarsInto` 등 전용 코드 포함) · 목표 도달 가능성을 참고금액 카드 바로 아래(`#mcGoalBox`, "보조 정보" 라벨 · 부연 설명 삭제) · 참고금액 라벨 "시뮬레이션 결과 N년 기준 보수적으로 볼 때의 참고금액"(N = 선택 기간) · 카드/표 장문 해설 삭제 → 표 아래 "각 칸의 아래쪽 회색 숫자는 현재가치 기준 금액" 한 줄 · 표 명칭 초약세/약세/보통/강세 · 장기 가정 출처 = 기본 접힘 드롭다운 + ⓘ 팝업(상세) · "주의사항 및 계산 방법 자세히 보기" 토글 삭제 → 상단 "실제 미래는 여러 경로로 달라질 수 있습니다 ⓘ" 팝업 끝에 같은 카드(마지막 실행 기준).
- **PM 수정 지시 반영(§38-3)**: ① P90 4열 비표시 유지 확정(MCD-4) ② 목표 도달 가능성 아래 기술 정보 블록 삭제(`#mcContributionScheduleArea` · `#mcInflationNote` · `#mcWeightedFeeNote` - 월 적립금 · 총 납입원금 · "참고: … 목표비중을 기준으로 계산합니다." · 인플레이션율 · 가중평균 운용보수). 옮기거나 재작성하지 않음 · MCD-5 해당 문구와 P5 고지 대체. 값 · 계산 · 엔진 입력은 그대로(인플레이션율은 현재가치 라벨 · 입력 행, 보수 · 적립금은 각 설정 팝업에 있음). 결과 하단 ※ 문구는 유지.
- **숫자 회귀**: 같은 합성 시드 · seed로 변경 전후 결과 JSON 완전 동일(가구 전체 · 신랑 · 와이프 × 일반/절세/통합 × 5/10/15/20년 P10~P90 · 평균 · 현재가치 · 목표 확률). 비교용 임시 스펙은 저장소에 남기지 않음.
- **파일**: index.html · js/19 · js/22 · sw.js v250 · checklist §38 · 신규 e2e/96(8) · 갱신 e2e/07 · 11 · 14 · 18 · 19 · 29 · 32 · 64 · 73 · 90 · 95(삭제 요소는 부재 확인, 계산값 비교는 유지 - e2e/29는 소유자별 적립금을 실제 실행 입력으로 확인).
- **게이트**: 아래 최종 보고 참고(Unit · 전체 E2E · ESLint · Data Guard · Release Guard · 375/1440 Light/Dark).

---

## 최근 세션 요약 (2026-09-17 새벽) — 📈 **v249 장기 MC CMA 체계 · CMA 자동 업데이트 · Correlation Benchmark** (v248 → **v249**)

**PM FINAL IMPLEMENTATION DIRECTIVE(2026-09-16) 구현 + PM FINALIZATION(2026-09-17).** 체크리스트 **§37**(37-0 승인 정책 · 37-1 대체된 과거 문구 · 37-2 구현 기록 · 37-3 보수적 해석 · 37-4 PM 확인 항목 · **37-5 Return 정책 고정 · 37-6 PM 최종 정책 고정**)에 전체 기록. 커밋: `cdb70cf`(구현) · `c9da33a`(인계장) · `2d567e9`(Return 정책 가드 · 체크리스트 정리) · 이 인계장 갱신 커밋. **[갱신] 2026-09-17 PM FINAL PUSH APPROVAL로 `ed95aa6`까지 origin/main push 완료 · GitHub Pages 배포 성공(v249 · CMA-2026.1 제공 확인) · CMA 자동 확인 워크플로 active(매월 3일, 첫 실행 전).**

**v249 최종 상태(PM FINALIZATION · §37-6)**
- **CMA-2026.1 ACTIVE 유지** · **AllianzGI 2026 Q2 VERIFIED 유지(활성화 금지)** - READ-ONLY 비교: Det 변화 0% · P50 +0.0~+1.8% · 분포 폭 확대(단일 국내주식 P90 +8.5%).
- **Return 정책 확정(§37-5)**: CMA Expected Return은 MC 입력 아님 · 기존 Return Key 유지 · CMA Volatility · Correlation 사용 · 향후 CMA Return 적용은 PM 승인 없이 변경 금지 - 코드 가드 `js/27 MC_CMA_RETURN_POLICY`(js/16이 확인).
- **J.P. Morgan 2026 KRW Benchmark 유지**: 재수집 SHA-256 `b59143b6…81f96de` = 저장값 · 62×62 · Korea-US 0.4124456921608721(CSV 29행 33열) · Korea-EM 0.6772476909891292(42행 33열) · US-EM 0.5007268458463904(42행 34열).
- **DEV_EX_US 미해결 · 별도 PM 검토**(σ=0 fallback 금지, 현행 실행 차단 + 자산 이름 안내 유지).
- **추가 구현 금지**: 새 CMA provider · Return 모델 변경 · DEV_EX_US 해결 · UI 확장 · MC Engine 변경 · Benchmark 변경.
- 체크리스트 본문 정리: §13 목록에서 "CMA 자동 업데이트" 제외(안내 문장) · §7을 최신 정책으로 교체 · 과거 문구는 §15 Change Log에 보존.

- **무엇이 바뀌었나**: 장기 Monte Carlo의 **변동성 · 상관계수**가 종목 1년 가격 이력 대신 **공식 기관 장기 CMA 자산군**에서 온다. 수익률(μ)은 기존 Return Key 그대로(아래 R-1). MC 엔진(js/15) 무변경.
- **초기 ACTIVE 세트 CMA-2026.1**: PRIMARY `AGI-LTCMA-2026Q1-USD`(AllianzGI 2026 Q1 · 기준일 2025-12-31 · USD · 10년 - Korea 6.8/27.9/DW 0.84, North America 6.1/16.5, EM 6.7/24.1) + BENCHMARK `JPM-LTCMA-2026-KRW`(J.P. Morgan 2026 LTCMA 원화 행렬 · 기준일 2025-09-30 · 10~15년 - 국내↔미국 0.4124 · 국내↔신흥국 0.6772 · 미국↔신흥국 0.5007). 둘 다 실제 공식 원문을 Pipeline으로 받아 검증(원문 hash 기록).
- **자동 발견**: AllianzGI **2026 Q2**(기준일 2026-03-31, Korea 7.3/29.4/0.84)가 `VERIFIED`(검토 대기)로 저장돼 있다 - 자동 ACTIVE 안 함.
- **파일**: `data/cma/`(registry · datasets · active · audit-log · app-asset-class-map) · `scripts/cma/*` · `scripts/cma-update.js`(check/status/approve/activate/build) · `.github/workflows/cma-update-check.yml`(매달 3일, data/cma만 커밋) · `js/26-cma-data.js`(activate가 생성, 직접 수정 금지) · `js/27-cma-runtime.js` · js/16(어댑터 CMA 경로, 가격 이력 조회 제거) · js/18(결과에 cmaDatasetVersion · inputModelVersion · cma) · js/19("장기 가정 출처" 요약/상세 · 입력 서명에 세트 버전 · 장기 가정 오류 시 자산 이름) · js/21(안내 문구) · index.html(출처 영역 · script 2개 · v249) · sw.js v249 · package.json(cma:check/status) · CLAUDE.md(PM 승인 한 줄).
- **CMA 운영 절차**: `npm run cma:check`(또는 Actions) → 새 Dataset VERIFIED → PM 승인 `node scripts/cma-update.js approve <id> --by .. --note ..` → `activate --primary <id> --benchmark <id> --by .. --note ..`(이전 ACTIVE는 SUPERSEDED, js/26 재생성) → sw.js · index.html 버전 올려 릴리스. 과거 MC 결과는 소급 변경되지 않고 "다시 계산 필요"로 표시된다.
- **보수적 해석(§37-3)**: R-1 AllianzGI 수익률 정의(기하/산술) 원문 미표기 → MC 수익률은 Return Key 유지(정의 확인 시 쓰는 경로는 구현 · 테스트됨) · R-2 미국 주식 = North America Equities · R-3 DEV_EX_US 자산군 없음 → 해당 위험자산이 있으면 MC 실행 차단(자산 이름 안내) · R-4 채권/현금 티커 σ=0 · R-5 수익률 가정 없는 자산 σ=0(경고 유지) · R-6 사용자 키 개별주는 상장 시장 자산군 · R-7 같은 자산군 ρ=1 · R-8 PRIMARY USD vs Benchmark KRW 기준 차이 · R-9 엔진 diagnostics 문자열 'date-aligned' 그대로.
- **테스트**: 신규 Unit `test/cma-dataset-parser`(14) · `test/cma-pipeline`(12, CASE A~L: 새 자료 · 변경 없음 · 값 변경 · 다운로드/timeout 실패 · 해석 실패 · 잘못된 행렬 · 404 · 중복 · 자동 ACTIVE 금지 · 활성화/SUPERSEDED · 참고 문서 · 실제 Registry) · `test/cma-runtime`(16) · 신규 E2E `e2e/95`(5). 정책에 따른 기존 기대값 변경 3곳(test/mc-adapter-account-scope 8-b→8-b/8-c · test/return-rate-integration B-1 σ · runSigma0 σ=0 명시).
- **게이트(최종 `2d567e9` 기준)**: Unit 402/402 · E2E 941/941 · ESLint 0 · Data Guard PASS · Release Guard PASS(v249) · 375 Dark 실브라우저 확인.
- **수치 Backtest(공식 세트, PV 5억 · 월 200만 · 20년 · 1만 회, 억원)**: 단일 σ0 Det=P50 30.67 · 단일 국내 P50/Det 1.021 · 국내50+미국50 1.155 · 국내60+채권40 1.166 · 5자산 1.176. 합성(σ40% ρ0.3 5종목) 2.236 - 이전 1차~5차 조사의 과대 배율 원인이 종목 σ였음을 확인.

**남은 OPEN / PM 검토(구현 금지 상태로 기록만 · §37-6)**
- §37-4의 1~3번은 PM FINALIZATION으로 해소(ACTIVE 유지 · Q2 VERIFIED 유지 · Return 정책 확정).
- 남은 검토: DEV_EX_US 정책 · R-4/R-5(채권 · 현금 티커와 가정 없는 자산 σ=0) · R-8(PRIMARY USD vs Benchmark KRW) · **push 승인**(Pages 배포 + 월간 자동 확인 워크플로 활성화).
- 로컬 PC에서 pdftotext(xpdf 4.06) 사용 확인. Actions는 poppler-utils를 설치한다(출력 형식이 다르면 PARSE_FAILED로 기록되고 ACTIVE 유지).
- 기존 OPEN(F-03 등 v248 섹션)은 그대로.

---

## 최근 세션 요약 (2026-09-16 저녁) — 🧭 **v248 적립계획 카드 이동 · 미래예측 정비 · 최종 감사 후속** (v247 → **v248**)

**v248 (commit `dc5c0f039db9fc528f67fdc11cc15a37993b7f7e`, PM COMMIT · PUSH 승인 · origin/main push 완료)**. **production release 아님**(배포는 별도 PM 승인). 체크리스트 **§35 · §36(36-1~36-5)**에 전체 기록. **표시 계층만 바꿨다** — 계산 · 데이터 구조 · Return Key · Instrument Master · MC 엔진 · 저장/복원/동기화 · 엑셀 생성은 무변경(js/01 · 04 · 06~09 · 11~18 · 20 · 22~25 diff 0).

- **v247-1(§35)**: 375px에서 신랑/와이프 타이틀 행 한 줄 유지(버튼 padding 축소 · 엑셀 라벨 아이콘+"엑셀", aria-label "엑셀 다운로드" - PM 승인) · [비중조절] teal(`#0f766e`/다크 `#0d9488`) · 수익률 관리 팝업 상단 설명 삭제 · "키워드 :"/"적용종목 :" 표시 전용 접두어(저장값 무변경).
- **v248-1(§36)**: 서브탭 표시명 **"포트폴리오 설정"**(내부 key `target` 그대로). "💰 일반계좌 적립계획"(구 나의 투자계획) · "🏦 절세계좌 적립계획"(구 절세계좌 현황, 합계 라벨 "현재 절세계좌 금액")을 포트폴리오 설정 탭 고급 카드 아래로 이동(sky 색 · id 그대로). 미래예측 "지금 계획대로면" = 성장률 칩 3개 → 현재 자산/매달 투자 → **20년 후 일반계좌/절세계좌/합계(PM 결정 A: 합계 = 일반 + 절세, 부동산 제외 - `totalScenarioData` 계산은 유지)**. 인플레이션율 · [가정 수정]은 MC 카드 운용보수 아래. 삭제: 가정 아코디언(적립 기간 표시 포함) · 목표비중 보기 링크 · "성장률별 참고 결과" 카드 전체(그래프/비교표/관점 토글 · 전용 렌더 함수).
- **최종 감사 후속(§36-5)**: F-01 목표비중 BLOCK이어도 적립계획 카드 표시(표시 함수 2개를 `updateProjection` BLOCK 판정 앞으로 - BLOCK 정책 그대로) · F-02 옛 탭명 2곳(js/21 BLOCK 안내 · js/10 RISK 버튼) · F-05 "절세계좈" 오탈자.
- 테스트: 신규 `e2e/94`(32건) · 기대값 갱신 e2e/01 · 05 · 07 · 10 · 11 · 15 · 18 · 23 · 27 · 29 · 30 · 31 · 32 · 40 · 57 · 91 · 92 · 93 · fixtures(`goToPortfolioSettingsTab`).
- 게이트: **Unit 358/358 · E2E 936/936(flaky 0) · ESLint 0 · Data Guard PASS · Release Guard PASS(v248) · 민감정보 스캔 0건** · 375 Dark/Light 실브라우저 확인.
- 참고: 위 Global Readability Policy의 기준 타이틀 「절세계좌 현황」은 이름만 「절세계좌 적립계획」으로 바뀌었다(서식 14px/600 동일, e2e/32가 계속 고정).

**남은 OPEN / 주의**
- **F-03(PM 별도 검토 · 이번 반영 제외)**: 일별 손익 추이 "당월 합계"와 총 평가금액 추이 "당월 증감"은 정의가 다르다(버그 아님). 관계식: 총 평가금액 증감 = 일별 손익 합 − 1일 손익 + 순매수대금 + 현금·채권·부동산 기록 변화(합성 데이터로 확인). 설명 문구 · 시작 기준 통일 여부는 PM 결정 대기 - 계산 · 문구를 임의로 바꾸지 않는다.
- 적립 기간은 결과 화면에서 사라졌고 [적립금 설정] 팝업 입력칸에서만 보인다(F-04, 유지 결정).
- 목표비중이 없으면 성장률 칩이 0%(F-06), 엑셀 파일명 "포트폴리오구성_실행가이드"(F-07), js/01 charts 레지스트리 미사용 키 2개(F-08) - 전부 보류.
- `.claude/launch.json`의 로컬 변경(미리보기 서버 jasan-static:8643)은 커밋 대상이 아니다.

---

## 최근 세션 요약 (2026-09-16 새벽) — 📱 **v247 일반계좌 포트폴리오 화면 UX 정비** (v246 → **v247**)

**v247 (commit `91dbee3b8764835df2b5deadfc062b82e091ce3d`, PM COMMIT · PUSH 승인 · origin/main push 완료)**. **production release 아님**(배포 확인은 별도 PM 승인). 체크리스트 **§34**(REQ-01~09)에 전체 기록. **표시 계층만 바꿨다** — 목표비중 · 실행금액 계산(`computeIndividualRebalanceGuide` · `computePortfolioTargetSummaryRows` · `computePositionRoleBreakdown`), Return Key, Monte Carlo, deterministic projection, 자산/거래 구조, 저장 · 복원 · 동기화는 diff 0이다(js/01 · 05 · 06 · 12 · 15~22 · 24 · 25 무변경).

- **REQ-01 · 02**: 소유자 타이틀의 접기/펼치기 상태 하나(`positionAnalysisAccordionOpen[owner]`, js/04)가 "세부 종목 현황"(`renderPortfolioTargetSummary`)과 "포지션 그래프"(`renderPositionAnalysisCard`)에 함께 적용된다 — 두 영역을 같은 아코디언 body(`positionAnalysisAccordion{Husband|Wife}Body`)로 옮겨 상태를 공유한다(새 상태 신설 없음 · 신랑/와이프 독립). 열림일 때 본문 max-height를 9999px로 두어 안쪽 실행 상세를 펼쳐도 부모가 잘라내지 않는다(v234 클리핑 재발 방지).
- **REQ-05 · 06**: "📋 종목별 실행 가이드" 카드 삭제(세부 종목 현황과 중복) — 카드 렌더 · 상태(`rebalanceGuideAccordionOpen`) · 안내문(`guideScopeNote`) · 지역/통화 칩 HTML 제거. **엑셀 다운로드는 유지**하고 신랑/와이프 타이틀 행으로 이동(`data-rebalance-export-btn` 2개 → `exportRebalanceGuideWorkbook()`), 시트 구성 · 파일명(`포트폴리오구성_실행가이드_YYYYMMDD.xlsx`) · `buildRebalanceGuideSheetRows` 그대로.
- **REQ-07**: 타이틀 행 버튼 색 분리 — [비중조절] 브랜드 채움 · [엑셀 다운로드] 라인, 둘 다 44px · 14px. 공용 `.detail-btn`(10px, KPI 카드 공용)은 건드리지 않고 화면 전용 `.portfolio-weight-btn` · `.portfolio-export-btn` 신설. 타이틀 클릭(펼치기)과 두 버튼은 분리(아코디언 가드에 export 버튼 추가).
- **REQ-04**: "수익률 직접 조정 (고급)" violet 색 체계로 분석 카드와 구분(실측 `rgba(46,16,101,0.4)` vs 분석 카드 `rgb(15,23,42)`) — id · 핸들러 · 문구 · 팝업 무변경.
- **REQ-03 · 08 · 09**: "전체 포지션별 목표비중 분석" 카드 유지 · 서브탭 표시명 "포트폴리오 구성" → **"일반계좌 포트폴리오"**(내부 키 `data-subtab="target"` · `rebalanceSubTab` · DOM id 무변경) · 중복 안내문 `rebalanceScopeNote` 및 관련 배선(js/03) 삭제.
- 파일: index.html · js/03 · js/04 · sw.js v247 · checklist §34 · 기대값 수정 `e2e/10 · 23 · 27 · 57 · 79` · 신규 `e2e/93-portfolio-mobile-ux.spec.js` 12건.
- 게이트: **Unit 358/358 · E2E 911/911(flaky 0, 10.7m) · ESLint 0 · Data Guard PASS · Release Guard PASS(v247) · 민감정보 스캔 0건**. 모바일 실측(e2e/93 J·K 375 Dark/Light · 768 · 1440): 제목·버튼 겹침 0 · 44px · 14px · 잘림 0 · 가로 넘침 0 · 두 버튼 배경색 상이. 375 Dark/Light 실브라우저 미리보기로도 확인.

**남은 OPEN / 주의**
- **실행 가이드 카드에만 있던 "목표 미지정 종목(전량 매도 검토)" · "구성 제외 자산(부동산 등)" 카드와 소유자별 매수/매도 합계 배지가 화면에서 사라졌다** — 세부 종목 현황은 목표에 매칭된 항목만 보여주므로 이 부분은 중복이 아니었다. 엑셀 다운로드에는 예전 그대로 포함된다(PM 명시 지시로 카드 삭제). 화면 복원 여부는 PM 결정 사항.
- 미래예측 탭 문구("이 예측은 **포트폴리오 구성 탭**의 목표비중을 기준으로 합니다" 등)는 이번 범위 밖이라 옛 이름 그대로다(§34-3).
- 소유자 카드는 기본 접힘이라 세부 종목 현황을 보려면 타이틀을 한 번 눌러야 한다(REQ-01의 의도된 결과).
- v246 이하 기기 · Master 관련 주의사항은 아래 v246 섹션 참고.

---

## 최근 세션 요약 (2026-09-15 심야) — 🧭 **v246 Instrument Return Key Master** (v245 → **v246**)

**v246 (commit `ee3bee58ada6a5b7608170d96e9f10c1fe03e556`, PM COMMIT · PUSH 승인 · origin/main push 완료)**. **production release 아님** — 배포 확인(Pages run · production smoke)은 별도 PM 승인 사항. 체크리스트 **§33 PMD-12**(D-1~D-10)에 전체 기록. 사전 조사 2회(READ-ONLY) → 구현 → PM 최종 검증 순서로 진행했다.

- **요구**: 자산관리 파일 2시트 Return Key에 종목이 연결돼 있으면 신랑/와이프 · 계좌 · 보유 여부와 무관하게 같은 Return Key를 쓰고, 결정론 · MC 실제 입력까지 연결.
- **저장**: `state.projection.instrumentReturnKeys = { 종목 식별자 원문: returnKey }`(티커, 없으면 `NAME:이름`) - 원문 보존, 비교 시에만 정규화(`instrumentIdentityOf`).
- **해석 순서(js/05 `resolveAssetGroupKeyDetail`)**: USER override(`rateMatchOverride`) → **instrument**(`findInstrumentReturnKey`) → 기존 customKey/customKeyword/자동 판별 → UNRESOLVED. 충돌(같은 종목에 다른 키)은 채택하지 않고 기존 체인 + `instrumentConflict` 표식 → NEEDS_REVIEW(MISSING과 독립). Master 키에 수익률이 없으면 0% + MISSING(대체 없음). Master + 사전 티커 키 행이면 Master 우선. PMD-02(다른 보유분 override 차용 금지)는 그대로.
- **표시**: source 라벨 instrument/customKey/customKeyword = "종목 기준", isUserSet은 source 기반(instrument는 사용자 지정 아님). 앱 자동 라벨은 기존대로 "자동 판별".
- **수익률 관리 팝업**: 행별 "적용 종목" 입력 · Master 참조 키는 목록에 항상 포함 · 알아볼 수 없는 표기/중복은 저장 전 알림 · 행 삭제 = 연결 해제 · 기본값 초기화는 Master 유지.
- **거래 폼(js/06)**: Master가 있으면 안내만("종목 기준: ○○ 적용"), 선택칸은 빈값 유지(채우면 USER override로 굳음) · 직접 고른 키만 override · 거래 경로는 Master를 쓰지 않음 · 종목 포지션 미리 채움은 새 자산일 때만(기존 자산 역할에 새 쓰기 없음).
- **엑셀(js/12)**: 2시트 "적용 종목"(헤더로 칸 존재 판정 - 칸 없음 = Master 유지 · 빈칸 = 그 키 해제 · 값 = 교체, 충돌/잘못된 표기는 반영 안 하고 알림) · 1시트 "수익률 기준 출처"(표시용, 가져오기 무시) · 1시트 역할 → tickerRoles(같은 종목 행이 일치할 때만, 빈칸 삭제 없음).
- **동기화/복원**: adopt · loadState · 동기화 차이 비교에 필드 추가 - 원격/백업에 필드 없음 = 로컬 유지(FIX-7 hasOwn), `{}` = 초기화. MC 결과 유효성 서명에 포함.
- **무변경**: MC 엔진/모델(js/15 · 17 · 18 · 20 · 21 · 22 · 24), Return Key 수치, 자동 추천 규칙, 기존 override · 사전 · tickerRoles 데이터(자동 migration 없음).
- 파일: js/01 · 05 · 06 · 12 · 14 · 16 · 19 · 25 · index.html · sw.js v246 · checklist §33 · 신규 `test/instrument-return-key-master.test.js` 13 · 신규 `e2e/92-instrument-return-key-master.spec.js` 12. 기존 테스트 기대값 변경 0건.
- 게이트(PM 최종 검증): **Unit 358/358 · E2E 899/899(flaky 0, 11.2m) · ESLint 0/0 · Data Guard PASS · Release Guard PASS(v246) · scan 0건**. 커밋 규칙 준수: 13개 파일 명시 staging · `.claude/launch.json`(사용자 기존 변경) 제외 · force push 없음.

**남은 OPEN / 참고**
- v245 이하 기기는 Master를 표시 · 편집하지 못함(그 기기가 올린 projection엔 필드가 없어 신규 기기 Master는 유지) · projection 전체 LWW는 기존 그대로.
- PM 환경에서 `npx playwright test`가 2~3ms로 전부 즉시 실패한 보고가 있었으나 이 PC에서는 재현 안 됨(chromium-1234 설치 · webServer 8644 기동 정상). 다른 PC에서 같은 증상이면 `npx playwright install chromium` · 실행 경로(저장소 루트) · 브라우저/로컬 서버 실행 차단 여부부터 확인.
- 기존 OPEN 유지: N-02(엑셀 왕복 category 승격) 등 v245 섹션의 항목.

---

## 최근 세션 요약 (2026-09-15 밤) — 🧮 **v245 Return Key → Return Rate → Deterministic → Monte Carlo 통합 수정** (v244 → **v245**)

**v245 (commit `a079efc7a1b2e19cb88283e9d85ec4f22eb7e558`, PM COMMIT · PUSH 승인 · origin/main push 완료)**. **production release 아님** — 배포 확인(Pages run 확인 · production smoke)은 하지 않았고 별도 PM 승인 사항이다. 체크리스트 **§32**(PMD-01~11 · FIX · 테스트 · 한계 · PM 결정 기록)에 전체 기록이 있다. 3차 READ-ONLY 검증(HEAD `6599d0e`)의 확정 결함과 PM Decision을 한 번에 반영했다. **GBM · σ · 상관 모델 · 연 1회 리밸런싱 · 월 순서 · seed · 인플레이션 외부 적용 · Tax MC 3-scope · goalProbability 정의 · Return Key 숫자 · 저장 스키마 · 동기화는 바꾸지 않았다.** 사용자 데이터 자동 migration 없음.

- **PM 최종 결정**: PMD-01~11 승인. **PMD-03 = A "현행 MC 계산 유지 + 미선택 경고"** — 미선택 적립금 자동 배분 · 투자 제외 · 현금 처리 · 실행 차단 · 계산 변경 모두 금지(경고만).
- **해석 경로 통일(F-04 · F-24 · N-08 · N-10 · N-11)**: 목표 · 적립 배분 · 절세 MC 항목도 "그 소유자 · 그 계좌 범위"의 보유 자산으로 경로 A(`resolveAssetGroupKeyDetail`)를 쓴다(js/05 `resolveTargetRateDetail` · `resolveMcEntryRateDetail`). 다른 소유자 · 다른 계좌의 대표매칭은 빌리지 않는다(보유분이 없으면 자산 사실만 참고). 같은 종목이라도 세 시나리오 키가 다르면 MC instrument를 `T:티커|키`로 분리하고 경고. `채권`/`BOND` 표기 차이는 같은 기준(`canonicalRateKey`).
- **PMD-10**: 사용자 확정 category 우선. 시스템 추천은 현재 티커 · 이름으로 `classifyCategory`를 다시 했을 때 같은 값일 때만 자동 판별 근거. legacy(표식 없음)는 기존대로 사용(소급 변경 없음).
- **사전(F-01 · F-02 · F-03 · N-01)**: 사전에 수익률이 없는 키는 매칭하지 않고 자동 판별로 넘어간다(0%가 되지 않음). 팝업은 고친 칸만 저장 · 빈 칸 = 미입력 · 명시 0 보존 · 시스템 키 판정은 키 자체. 엑셀은 처음 보는 사용자 키의 키만 있는 행을 `{label}`로 보존(시스템 키 빈 행 · 기존 키는 기존대로 건드리지 않음) · `UNRESOLVED` 행은 저장하지 않음(기존 저장분 자동 삭제 없음).
- **결정론(N-05 · PMD-04)**: 절세 연납 = 연초 납입 + 월복리(실효 연율) · 절세 운용보수 = 일반계좌와 같은 월 보수 배율. 영향 없는 포트폴리오 결정론 · MC 값은 수정 전과 비트 동일(Unit D-4 · 수치 검증).
- **엔진(N-07 · F-07 · N-09)**: 계산용 비중만 합계로 정규화(입력 불변 · 합계 1이면 비트 동일) · Cholesky가 기존 경로로 실패할 때만 고유값 하한 재시도(ρ=±1 계산) · 상관 경고는 수익률 관측치 수 기준.
- **MC UI(F-06a · PMD-09)**: 실행 중에는 READY로 되돌리지 않음 · 중복 실행 방지. 결과가 있으면 입력 서명(시세 · 환율 제외, 키 정렬 비교)을 비교해 "다시 계산이 필요합니다" + 중앙값 제목 "이전 설정 기준" 표시(되돌리면 해소) · 시세 갱신 · 탭 이동은 결과 유지.
- **경고(F-08 · PMD-02/03/07/08)**: `SAFETY_RETURN_ASSUMPTION_MISSING` · `SAFETY_RETURN_KEY_NEEDS_REVIEW` · `SAFETY_RETURN_KEY_CONFLICT` · `SAFETY_CONTRIBUTION_TARGET_UNSELECTED` · `SAFETY_CONTRIBUTION_OWNER_NOT_WEIGHTED`(결과 바로 아래). 자산 상세: 같은 종목 다른 보유분 기준 불일치 · 수익률 없는 지정 기준 0% 안내. 수익률 관리: 월복리 안내(PMD-06) · 접미사 없는 종목코드 키 안내(PMD-01, 키 자동 변경 없음).
- 파일: js/05 · 08 · 12 · 15 · 16 · 18 · 19 · 21 · 22 · index.html(월복리 안내 · `#mcStaleNotice` · v245) · sw.js v245 · checklist §32 · 신규 `test/return-rate-integration.test.js` 21 · 신규 `e2e/91-return-rate-integration.spec.js` 10 · 기대값 변경 `e2e/29` #4(관점 전환 시 결과 숨김 → "다시 계산 필요", PMD-09와 직접 충돌).
- 게이트(최종 · 커밋 직전 재실행): **Unit 345/345 · E2E 887/887(flaky 0) · ESLint 0 · Data Guard PASS · Release Guard PASS(v245)** · PMD-03 CASE 1~4 합성 비교(HEAD 대비 MC 입력 · P10~P90 동일, 미선택일 때만 경고) · 추가 코드 secret/키/PII 패턴 0건 · 실제 사용자 금융데이터 · Cloud write · 외부 시세 호출 0(DNS 차단) · 375 Dark 실브라우저 캡처 pageerror 0.
- 더미 자산 전 과정 검증(합성 · 엑셀/자산 폼/거래 폼 입력 → 결정론 → 가구 · 소유자별 MC → 유효성 → 자산 상세 → 엑셀 왕복 → JSON 복원 → 375px): 이번 수정 범위 버그 0건.
- 커밋 규칙 준수: 15개 파일 명시 staging · `.claude/launch.json`(사용자 기존 변경) 제외 · force push 없음.

**남은 OPEN / 백로그(구현 금지 · PM 결정 대기)**
- **N-02 OPEN**: 엑셀 무수정 왕복 시 system category → user 승격. 이번 범위 제외 · migration 없음. 이름으로 재확인되지 않는 시스템 추천은 왕복 뒤 계산 근거가 바뀔 수 있다.
- 기존 저장된 `UNRESOLVED` 사전 항목 · 과거에 0으로 저장된 값 · 시스템 값으로 굳은 항목은 되돌리지 않았다(새로 생기는 것만 막음).
- 관찰(범위 밖): 영숫자 신형 국내 코드(예: `0052D0`)를 `sanitizeTicker`가 해외 티커로 조회 · 티커 없는 채권혼합 펀드가 시스템 추천 '채권'으로 σ=0 · "운용보수 미확인" 경고가 현금/채권/잔여분까지 길게 나열 · SECTOR_MAP 미등재 개별주 0%(PMD-08 정책대로 경고).
- 기존 백로그 유지: P1-2 A-1/A-2 · v242 D-3 maintained · 결과 유효성 서명은 목표/배분 배열 순서가 바뀌면 "다시 계산 필요"를 띄움(보수적 방향) · 같은 소유자 · 같은 계좌 보유분끼리 대표매칭이 다르면 자동 판별 + 경고 · FUTURE-P1-BL-01 preview mode(비중 정규화 미적용 · 사용자 경로 없음).

---

## 최근 세션 요약 (2026-09-15 오후) — 🎲 **v244 Monte Carlo 결과 표시 · 운용보수 입력 정합성** (v243 → **v244**)

**v244 (commit `bccad345e86b236d508d5d492184719d26801a8c`, PM RELEASE APPROVAL · push 완료 · Pages run `34925924861` success)**. production smoke 결과는 PM 보고에 기록한다. 체크리스트 **§31**(MCD-1~5)에 전체 기록이 있다. **계산 엔진(js/15) · 어댑터(js/16) · Worker(js/17) · Controller(js/18) · js/20 · Return Key · 동기화 · Safety 판정 기준은 한 줄도 바꾸지 않았다(git diff 0)** — 표시 · 입력 경로와 문구만 바뀌었다.

- **① 운용보수 팝업**(js/19 `buildFeeRateRows`): 일반계좌 목표 종목 + 절세계좌 보유 · 적립 배분 · 미배분 잔여분(`buildTaxAdvantagedMonteCarloInputs`, 어댑터와 같은 함수)을 나열. 같은 키는 한 행(입력칸 하나), 행마다 계좌 표시(일반계좌 / 절세계좌 / 일반계좌 · 절세계좌). 키 규칙 · 카테고리 키(`주식형자산`/`채권`/`현금`, 지역 구분 없음) · 미확인 vs 명시 0% · 기존 입력값 보존은 그대로. 예전엔 절세 전용 종목의 "운용보수 미확인" 경고를 화면에서 해소할 방법이 없었다.
- **② 기본 계좌 범위**: 결과가 오면 `accountScopes`가 있으면 **통합**, 없으면 **일반계좌**(js/19 `renderMonteCarloResult`). 재실행 시 기본값 복귀 · 기간 변경 시 범위 유지 · 사용자 전환 그대로.
- **③ P25/P50 중심**: 핵심 카드에 P50 + "보수적으로 볼 때의 참고 금액(P25)"(명목 + 현재가치). "위치이며 확률을 뜻하지 않는다" 설명. 목표 도달 가능성은 기존 goalProbability 1개만(P25/P50별 확률 NO-GO). 선택 기간 ≠ 목표 기간이면 한 줄 안내.
- **④ P90**: 표 열 · 막대 행 · 해설에서 제거(막대 길이 기준 P75). 엔진 · accountScopes · js/20 · `assessResultSpread` · 테스트 데이터에는 그대로 있다.
- **⑤ 일반계좌 기준 문구**: 가중평균 보수 "(일반계좌 목표비중 가중평균)" · 적립금 "일반계좌 월 적립금 …" · 결과 범위 판정 / 목표확률 정밀도 WARNING "일반계좌 결과 기준으로, …"(PM 후속 지시 · 판정 입력은 js/18이 넘기는 일반계좌 milestones 그대로) · 범위 안내 문장 정정(`explainAccumulationScopeAlwaysOn`) · 결과 하단 ※ 문구.
- 파일: js/19 · js/21(문구) · js/03(문구) · index.html(P25 카드 · 표 헤더 · 해설 · 범위 정적 기본 통합 · v244) · sw.js v244 · checklist §31 · §7-3 개정 표기.
- 테스트: 신규 `e2e/90-mc-display-policy.spec.js` 16건(F-1/F-2 fee · S-1/S-2 scope · P-1 P90 · G-1 goal · W-1 문구 · R 7뷰포트) · `test/safety-layer.test.js` 문구 단언 추가. 기대값 변경(새 정책과 직접 충돌): e2e/73 B·C·D·E·G · e2e/11 · e2e/32 · e2e/64 · e2e/30 #12 · e2e/01 제목.
- 게이트(최종): **Unit 324 · E2E 877 · Golden 118(monte-carlo-engine · calibration · risk-engine · risk-rules 4파일 기준) · ESLint 0 · Data Guard PASS · Release Guard PASS(v244)** · 버전 상향 뒤 버전/SW 관련 e2e 27건 재확인 · 실브라우저 375 Dark/Light: 통합 기본 · P25/P50 = 엔진 combined · P90 미표시 · 목표 확률 1개 · 정밀도 WARNING 문구 · 14px · 가로 넘침 0 · pageerror 0.
- 커밋 메시지는 PM이 지정한 문구 그대로라 제목과 본문 사이 빈 줄이 없어 `git log --oneline`에 본문까지 한 줄로 보인다(히스토리 재작성 금지로 수정하지 않음).

**다음 PM 관찰사항(구현 금지 · 결정 대기)**
- **G-1(P1)**: Return Key UNRESOLVED → 0% 계산 시 MC 경고 없음. SECTOR_MAP(37종) 미등재 개별주(예: PLTR · 에코프로비엠)도 이 경로로 0%.
- Return Key 관찰(READ-ONLY 감사 R-2~R-5): 이름 키워드가 자산 성격보다 우선(코리아배당다우존스 → SCHD) · 절세계좌 namedHolding의 MC 0% vs deterministic 4% · 미등록 대표매칭 0% 무경고 · 현금 분기가 사용자 CASH 값 무시.
- **P1-2 A-1**(기기 시계 차이로 버전 순서 역전) · **A-2**(GET→POST 경합) — 미수정.
- **D-3**(v242 maintained 카테고리 키 없음 = 0) — PM 결정 대기.
- 카테고리 fee 키 `주식형자산`이 국내 · 해외 캐치올과 절세 잔여분에 공유(기존 구조 유지, 팝업에선 한 행).
- post-hoc safety(결과 범위 · 정밀도)는 계속 일반계좌 결과로 판정 — 문구로만 기준 표시.

---

## 최근 세션 요약 (2026-09-15) — 🔄 **v243 P1-1 동기화 차이 확인** (v242 → **v243**)

**v243 (commit `ce40c06414c725b60cc050ec59e11ebee4a18d75`, production 배포 완료 · Pages run `34912910563` success · 산출물 28개 해시 일치 · 민감 경로 22개 404 · production smoke 8뷰포트 PASS: v243 · SW `smart-asset-manager-v243` 활성 · js/25가 js/12보다 먼저 로드 · 차이 없음 자동 동기화 · 차이 있음 보류 화면(헤더 "서버 동기화 확인 필요" · 수량 양쪽 값 · 클라우드에만 있는 거래 · 버튼/상세 보기 44px · 14px · 잘림/가로 넘침 0) · 취소 시 이 기기 무변경 · 보류 중 업로드 0 · malformed 차단 · pageerror 0 · 실제 Worker 도달 0(메모리 가짜 클라우드))**. 체크리스트 **§30**에 전체 기록이 있다.

- 자동 동기화(부팅 pull · 10초 pull · 편집 뒤 push 선병합)가 받은 클라우드 데이터가 이 기기와 **의미 있게 다르면 병합 · 업로드하지 않고** 차이를 보여 준 뒤 [클라우드 데이터 받기](기존 fullAdopt) / [이 기기 데이터 올리기](기존 localWins) / [취소]를 고르게 했다. 차이가 없으면 예전 그대로 자동 동기화.
- 비교: 자산 · 거래 id별 사용자 필드(받는 쪽 정규화와 같은 규칙) · 목표비중 · 미래예측. 제외: version · updatedAt · createdAt · 순서 · 현재가 · regularMarketPrice · 환율 · 일간변동률 · 합집합 3종.
- **PM 결정(2026-09-15)**: [받기]는 목표비중 · 미래예측 설정도 클라우드 값으로 맞춘다(`adoptSettings`). "더 최근 쪽 유지"로는 새로 연결한 기기에서 설정 차이가 끝나지 않아 보류가 반복됐다.
- ⚠️ **정책상 결과(PM 요구 T02/T03)**: 한쪽 기기의 자산 · 거래 추가/수정/삭제는 다른 기기에서 다음 동기화 때 확인 화면으로 뜬다. 사용자 데이터의 자동 병합은 더 이상 없다. 보류 중에는 그 기기 편집도 업로드되지 않는다. 보류 상태는 메모리(새 localStorage 키 없음) — 재실행 시 다시 비교해 보여 준다.
- 확인하는 사이 차이가 달라지면 반영하지 않고 새 차이로 다시 보여 준다(`expectSignature`). 상대 기기가 시세 · 일별 기록만 올려 버전만 바뀐 경우는 그대로 진행.
- malformed payload(복호화 성공 · assets/transactions 배열 아님 · id 없음)는 빈 목록으로 보지 않고 동기화를 중단한다.
- 코드: 신규 js/25-sync-diff.js(순수 비교) · js/12(반영 직전 검사 · 보류 · 확인 화면) · index.html(방향 선택 박스 확장 · 모달 스크롤 · v243) · sw.js v243. **무변경**: mergeCollectionById · buildSyncBlob · stampPayload · 암호화 · Worker API · Cloud schema · localStorage 키.
- 테스트: 신규 test/sync-diff.test.js 12 · e2e/89 16. 기대값 변경(옛 자동 병합을 전제한 것만): e2e/78 T-03 · T-06~T-11 · T-15 · T-16/17 · T-19~25 · T-27, e2e/85 RR-3~5. 게이트 Unit 324 · E2E 863 · Golden 122 · ESLint 0 · Data Guard PASS · Release Guard PASS.
- 백로그 유지(구현 금지): P1-2 자동 충돌 관리 고도화 · field-level/3-way merge · device registry · 메인기기/읽기 전용 정책 · conflict history.
- 같은 날 READ-ONLY 감사(코드 무변경): v242 D-3 maintained — `dvMaintainedAt`가 최신 스냅샷 날짜 하나만 보고 카테고리 키가 없으면 0으로 계산(v241 PM 지시 §7 · §21 "key 없음 = 0 복사 금지"와 불일치). 9/13 신랑 −102,000,000원 급감이 이 경로로 재현된다. PM 결정 대기 — 결정 전 수정 금지.

---

## 최근 세션 요약 (2026-09-14 저녁) — 📊 **v242 Daily Valuation 통합** (v241 → **v242**)

**v242 (commit `6a3e6d6d55ca8c9ae6e1a756c3bc49f62ce257a6`, production 배포 완료 · Pages run `34843844850` success · 산출물 27개 해시 일치 · 민감 경로 25개 404 · production smoke 8뷰포트 PASS: v242 · SW `smart-asset-manager-v242` 활성 · 두 팝업 DV 값 합성 fixture와 일치 · 기간 버튼 당월 기본 · 44px · 부팅 시 DV 요청 0 · localStorage/스냅샷 불변 · KPI 산식 일치 · Cloud 쓰기 0 · pageerror 0)**. 체크리스트 **§29**에 전체 기록이 있다.

- 일별 손익 추이 그래프도 거래내역 기반 Daily Valuation(PM 확정 U1=C): 손익 = D일 수량×평가 − 전날 수량×평가 − 당일 매수대금 + 당일 매도대금(원장 자산만 · 수수료 미차감 · 원화 현금/부동산/채권 0). 원장 없는 달러 현금 · 계산 불가 자산이 있으면 그 소유자 · 합계 null(U3 · U4).
- 두 팝업(일별 손익 · 총 평가금액) 기간 = 당월/3/6/12개월 · 기본 당월(daysSinceMonthsAgoStart). 버튼 · 소유자 탭 44px.
- dailySnapshots는 삭제하지 않음 — 그래프 원천이 아니라 총 평가금액의 현금 · 부동산 · 채권 마지막 기록값 보조 원천. 기록 · 동기화 · 백업 · 초기화 그대로. KPI 일간 손익 카드 산식 무변경(U6 안내 문구).
- 코드: js/23 dvBuildDailyPnlRows · dvPositionDailyPnl(신규 순수 함수) · js/24 두 팝업 공용 입력 · 60초 잠정 시세 재사용(fresh는 새로 받음) · js/11 일별 손익 팝업 비동기 DV · buildDailyPnlSeries 제거.
- 확인된 사실: U3-B(원장 외 달러 수량 복원) 기존 데이터 없음 → 원장 없는 달러 현금은 계산 불가. 총 평가금액은 소유자별 D일 이전 기록 1건 필요(v241 규칙 유지).
- 테스트: 신규 unit test/daily-pnl-valuation.test.js 12 · e2e/88 10 · e2e/82 T4/T5/T6/R0-2/R0-5 · e2e/83 N5 일별 손익 부분 재작성. 게이트 Unit 312 · E2E 847 · Golden 122 · ESLint 0 · Data Guard PASS · Release Guard PASS.
- 다음: 실기기 첫 팝업 지연 관찰.

---

## 최근 세션 요약 (2026-09-14) — 📈 **v241 총자산 추이 Daily Valuation** (v240 → **v241**)

**v241 (commit `d2f3a7cfa065058c992caaaa5f78e36f44010423`, production 배포 완료 · Pages run `34825799644` success · 산출물 27개 해시 일치 · 민감 경로 21개 404 · production smoke 8뷰포트 PASS: v241 · SW `smart-asset-manager-v241` 활성 · 부팅 시 DV 요청 0 · 팝업 값 합성 fixture와 일치 · localStorage 불변 · Cloud 쓰기 0 · pageerror 0)**. 체크리스트 **§28**에 전체 기록이 있다.

- 총자산 추이 그래프 = 거래내역 기반 Daily Valuation(시장 현지일 종가 · 런던일 환율 · K=3 · 오늘 잠정→확정 · 계산 불가 소유자/합계 null). 일별 손익 추이는 스냅샷 기반 그대로.
- 원화 현금 · 부동산 · 채권 = 스냅샷 소유자×카테고리 마지막 기록값 유지(첫 기록 이전 미표시). manual 시세 자산 · 원장 불일치 · 무티커 주식 = 계산 불가.
- 새 파일 js/23(순수 계산) · js/24(시세 일봉 · 메모리 캐시). js/06 원장 함수는 인자 기본값만 추가(결과 동일). 저장 · Cloud 스키마 변경 없음.
- 게이트 Unit 300 · E2E 837 · Golden 122 · ESLint 0 · Data Guard PASS · Release Guard PASS. (최종 전체 실행에서 e2e/31 412 Dark 1건 일시 실패 → 단독 재실행 17/17 · 총자산 추이와 무관)
- 다음: 실제 기기에서 팝업 첫 열기 지연(프록시) 관찰 · 일별 손익 추이의 DV 정의는 별도 결정 전 변경 금지 · 미래예측 BOND.STOCK→BOND 트랙은 별도.

---

## 최근 세션 요약 (2026-09-13 저녁) — 🧭 **v238 과거 이력 무결성 + v239 신규 시작 안정화** (v237 → v238 → **v239**)

**현재 production = v239** — commit `e9653f6ef8c4c7db161a148158b847e9d12abb1f`. 체크리스트 **§25(v238) · §26(v239)**에 전체 기록이 있다.

### ⛔ 가장 중요한 안전 조건
- **Recovery Apply는 계속 BLOCKED.** 2026-09-14부터 사용자가 새 자산/거래 파일로 새로 시작하므로 과거 백업 복구는 쓰지 않을 예정(PM 결정 전까지 실행 금지).
- **실제 사용자 데이터·동기화 암호는 앱 밖으로 받지 않는다.** Local 초기화와 Cloud 초기화는 사용자가 앱에서 직접 수행한다(§26-5).

### v238 (commit c112d5f) — 과거 스냅샷 자동 소급·재구성 중단
- `backfillDailyPnlHistory` · `backfillAllHoldingsDailyPnlHistory` · `reconstructHistoricalCurValues` → 부작용 없는 no-op, 부팅 호출 제거.
- 기록 없는 날 = null(그래프 공백, spanGaps false), 기록된 0 = 0, 요약은 첫·마지막 기록일 기준. e2e/82(15건).
- READ-ONLY provenance 조사: 백업 4개(analysis/snapshot_backup, git ignore) 기준 2025-08-06~2026-07-28은 자동 경로 산물, cur은 매일 365일 재구성된 파생값, 실제 기록은 2026-09-02~09-09뿐.

### v239 — 신규 시작 안정화 (§26)
- **P0** `js/11 recordDailySnapshot`: 자산 0건이면 오늘을 0원으로 기록하지 않음(같은 날 앞선 오늘 기록만 삭제). 오늘 초기화 → 내일 입력 시 "전날 0원 → 실제 금액" 가짜 급등 재현 후 수정.
- **P1** `js/14` 기기 데이터 초기화: 메모리의 티커 역할·학습 종목명도 비움(재실행 전 자산 추가 시 예전 역할 재저장 재현 후 수정).
- **명칭(v240에 포함되어 배포)**: 사용자 문구 "데이터 초기화" → **"기기 데이터 초기화"**(클라우드 데이터는 삭제하지 않음을 버튼 설명·확인창·토스트에 명시). 체크리스트 §26-7.
- **v240 (commit `9e6dcf14b363b2d461fbb6ddb1d4e11cb3f4f602`, production 배포 완료 · Pages run `34760469823` success · 산출물 25개 해시 일치 · production smoke 8뷰포트 PASS · 민감 경로 18개 404)**: 일별 이력 복구 기능 완전 제거 · **클라우드 데이터 초기화**(이 암호 슬롯만 빈 데이터 version 0 · 2단계 확인 · 잠금+진행 중 동기화 대기 · 재조회 검증 · 이 기기 동기화 끔) · 동기화 암호 저장 후 방향 선택 전 자동 동기화 멈춤(G-1) · **다른 기기의 초기화 감지(3/3)**: 원격 version 0 + 이 기기 lastVersion > 0이면 업로드·병합 없이 그 기기 동기화만 중지(로컬 보존). 체크리스트 §27. 게이트 Unit 290 · E2E 828 · Golden 122.
- 확인만(변경 없음): 거래 없는 날 0원 아님 · 앱 안 연 날 공백 · 진행 중 pull/push와 초기화 경합에서 부활·업로드 0 · Worker는 GET/POST만(삭제 불가) ·
  초기화하지 않은 기기가 같은 암호로 올리면 예전 일별 이력·역할·학습명이 섞임 → **모든 기기 초기화 + 새 동기화 암호**로 막음.
- 테스트: e2e/83(9건, 수정 전 N1·N2·N3·N6×2·N7 실패 → 수정 후 9/9). 게이트 Unit 338 · E2E 844 · Golden 122 · ESLint 0 · Data Guard PASS · Release Guard PASS.

### 다음 세션이 이어서 할 일
0. **현재 production = v240.** 실제 사용자 기기/클라우드 데이터 초기화는 아직 실행하지 않았다 — 2026-09-14 신규 시작용 초기화는 **별도 PM 지시**가 있을 때만 진행한다(모든 기기가 v240을 로딩한 뒤).
1. 사용자가 §26-5 절차(모든 기기 초기화 → 선택: 예전 슬롯 빈 데이터로 덮어쓰기 → 내일 자산/거래 엑셀 입력 → 새 암호로 최초 업로드 → 다른 기기 받기)를 수행했는지 확인.
2. 입력 후 이상이 보고되면 READ-ONLY로 먼저 조사(STABILIZATION 모드).
3. 백로그: v238 F-2 주석 정리(js/06·07·12·01·sw.js의 옛 소급 설명), 동기화 오류 표시가 초기화 직후 남는 P2.

---

## 최근 세션 요약 (2026-09-13) — 🧭 **v236 복구 안전성 코드 배포 + v237 매크로 UX 릴리스** (v235 → v236 → **v237**)

**현재 production = v237** — commit `1bf07ab1a51f9507c36842a882cd8ae5b4ba0355` (`feat: simplify macro briefing UX (v237)`),
local HEAD == origin/main. 체크리스트 **§22(v236) · §23(v237) · §24(현재 상태)**에 전체 기록이 있다.

### ⛔ 가장 중요한 안전 조건 — Recovery Apply는 BLOCKED
- **v236은 복구 기능의 안전성 수정을 배포했을 뿐이며, Recovery 문제는 해결 완료가 아니다.** 실제 휴대폰에서 Recovery Apply를 **실행하지 않았다.**
- "복구 완료" · "데이터 복구 완료" · "Recovery 정상 완료" · "historical snapshot 복원 완료" · "손상 데이터 정상 복원 확인"으로 쓰지 않는다. **Preview 실행/취소는 Apply가 아니다.**
- 미확정: 휴대폰 362일 구간이 F2 조건을 만족하는지 · 최종 후보 일수 · Apply 후 historical graph 복구 여부 · P8 최종 사용자 확인.
- 다음 단계: 사용자가 휴대폰에서 v237 로딩 확인 → [일별 이력만 복구] → 2026-09-10 백업 선택 → **1차 확인창 숫자만 기록 후 취소** → PM 보고.
  예상(추가 33 · 후보 362 · 건너뜀 0 · 형식 오류 0)과 다르면 즉시 중단. **Apply는 PM 별도 승인 전까지 금지.**

### v236 — Recovery 안전성 (commit `94f1544`, 체크리스트 §22)
- 계기: v235로 휴대폰 Preview(취소)를 하자 추가 33 · 후보 0 · 기존 유지 366 · 건너뜀 362 · 형식 오류 0(사용자 보고). 감사에서 두 결함을 확인했다.
- **P1-A**: v235 복구 핸들러가 적용 직후 `renderAll()`을 불러, 동기화 ON이면 약 3초 뒤 업로드될 수 있었다
  (아래 v235 기록의 "`skipPush`로 업로드 예약 없음"은 함수 기준으로만 맞았다). 적용 구간을 기존 `applyingRemoteUpdate` 가드로 감싸고
  대기 중인 push 예약을 취소했다. **Recovery Apply 처리 자체의 Cloud POST 0**(E2E UI 경로 · route 가로채기로 확인) —
  단 **동기화 ON이면 이후 일반 동기화에서 반영될 수 있다.** 확인창·토스트 문구도 이 의미로 고쳤다.
- **P1-B F2**(후보 **탐지** 기준 — 복구 대상 **확정** 규칙이 아니다): 현재 모든 축 dailyPnL 0 · 연속 zero-PnL ≥ **14일** ·
  그 구간의 백업 유효 날짜 중 손익 기록 ≥ max(1, ceil(n × **0.25**)) · 오늘 이전 & 백업 최대 날짜 이하 · 백업 유효 snapshot.
  **`cur` 비교는 근거로 쓰지 않는다**(과거 `cur`은 부팅마다 재구성되는 파생값). `snapshotCurShape`/USD alias는 릴리스되지 않고 제거됐다.
- 14일·25% 근거: 09-10 실제 백업 `dailySnapshots` READ-ONLY 통계(정상 zero-PnL 최대 3일, 362일 구간 손익 기록 256/362 = 70.72%, 창별 최저 50%).
  **실제 휴대폰 state에 대한 최종 검증이 아니다.**
- **P8**: 계보가 다른 백업은 자동 판별하지 않는다. 2차 확인창에 exportedAt(KST) · 이력 기간 · 소유자 · 후보 일수를 보여
  사용자가 확인하는 **제한적 통제**다(완전한 lineage 검증 시스템이 아니다).
- 검증: Unit 337 · E2E 820 · Golden 122 · ESLint 0 · Data Guard / Release Guard PASS · Pages run `34731709210` success ·
  production v236 6뷰포트 PASS · SHA-256 25/25 · Cloud 요청 0 · Apply 0.

### v237 — Macro UX 단순화 (commit `1bf07ab`, 체크리스트 §23) — RELEASE ACCEPTED
- **시장 현황 & 매크로 브리핑 제목 우측의 상하 아이콘은 제거되었으며, 상단 브리핑 영역은 항상 펼쳐진 상태로 표시된다. 접기/펼치기는 '세부 내용 보기' 영역에서만 수행한다.**
- 「시장 해석 보기」 → 「세부 내용 보기」 · 내부 「상관관계 가이드 보기」 토글 제거 · 지표 10개 항상 표시 · Risk Management 변경 없음.
- 제거된 것: `macroBriefingOpen` · 제목 리스너 · `#macroBriefingChevron` · `#macroBriefingBody` · 가이드 토글 · v234 `transitionend` 보정.
  **이 구조를 되돌리지 말 것**(`e2e/80`이 고정한다).
- 검증: Unit 337 · E2E 820 · Golden 122 · ESLint 0 · Data Guard / Release Guard PASS · Pages run `34738712186` success ·
  production v237 8뷰포트(375/768/1024/1440 × Dark/Light) PASS · SHA-256 25/25 · overflow 0 · exception 0 · Cloud 요청 0 · Apply 0.
- 범위 밖: Recovery · dailySnapshots · P1-A/P1-B · buildSnapshotSeries · backfill · reconstruct · Cloud Sync · MC · Return Key · Risk Score 등 변경 0.
  `js/04` stale 주석 미수정 · `.claude/launch.json`은 기존 dirty이며 commit 미포함.

### 남은 항목
| 항목 | 상태 |
|---|---|
| 실제 사용자 Recovery Apply | **BLOCKED** |
| `e2e/78` T-03 flaky · js/11 매수단가 주석 · 구 키 `sam_daily_backfill_done_ids_v1` | OBSERVE |
| `js/04` stale `correlationGuideToggleBtn` 주석 · 375px 지표 라벨 말줄임 | OBSERVE |
| UX 보조 터치타깃(KPI `.detail-btn` 25px 등) | OBSERVE |
| FIX-3-FULL | BACKLOG |
| BOND-P1 · FX-P1 · FUTURE-P1-BL-01 · UX-P1 | DEFERRED |

### 현재 프로젝트 상태 — 다음 세션은 여기서 시작한다
- **APPLICATION VERSION: v237 / RELEASED · ACCEPTED**
- **Recovery Apply: BLOCKED**
- **MODE: STABILIZATION / OPERATIONS** — V1.4를 시작하지 않는다.
- 다음 공식 milestone: **2026-12경 RET-02 Return Key Quarterly Review 첫 공식 검토**. RET-03(2026-09-09) 감사는 RET-02 공식 1회차로 소급하지 않는다.
- 체크리스트 §13 및 기존 착수 금지 목록(AI · 새 Risk Score · Macro→Risk 정량 결합 · FX stochastic · 복잡한 Bond 모델 · 새 자산군 · Expert 설정 등) 그대로 유지.

---

## 최근 세션 요약 (2026-09-13) — 🚀 **일별 이력 보존·복구 릴리스** (v234 → **v235**)

**버전: v234 → v235.** 현재 **production = v235**, latest commit
`1d5745de2a3c786d000063033f4e2fe759915510` (`fix: preserve and recover historical daily snapshots (v235)`),
**local HEAD == origin/main**. GitHub Pages 자동 배포 완료(run `34721917506`, success), production smoke 6뷰포트 PASS.
체크리스트 **§21**에 전체 기록이 있다. 기능 추가가 아니라 **데이터 보존 결함 수정**이다.

### 왜 했나 — 과거 일별 이력이 사라지고, 차트가 사실 아닌 수평선을 그렸다
- `remediateDuplicatedDailySnapshotHistory()`(js/01)가 오늘 이전 스냅샷을 **통째로 지웠다**. 재채움을 맡은 소급 채우기는
  지문(`sam_daily_backfill_done_fingerprints_v2`)에 이미 있는 자산을 건너뛰어 대상이 0건이었고,
  **부동산·채권·현금·달러는 티커가 없어 되살릴 방법이 없었다.**
- `reconstructHistoricalCurValues()`(js/11)가 기록 없는 과거 날짜를 새로 만들어 **오늘 값을 복제**했다 → 수개월 수평선.

### 무엇을 바꿨나 (역할을 섞지 말 것)
- **FIX-1 = 앞으로의 손실 방지.** 마이그레이션은 이제 **아무것도 지우지 않는다**(`case: 'PRESERVED'`, 완료 플래그만 기록).
  지문도 무조건 비우거나 채우지 않는다. 대신 소급 채우기가 이미 기록이 있는 날짜를 `protectedDates`로 건너뛴다 —
  `+=` 구조라 기존 날짜에 겹치면 손익이 부풀려지기 때문이다(실측 1,000원 → 2,000원). 일괄 실행은 패스 시작 시점의
  날짜만 보호하므로 같은 패스 안에서는 여러 자산이 정상 누적된다.
- **R-5 (PM 승인).** 이력이 있는 기기에 새 자산을 더해도 이미 기록된 과거 날짜에는 소급하지 않는다(js/06·js/07 단건
  호출이 인자 없이 호출 → 호출 시점 전체 날짜 보호). 빈 기기에서는 예전처럼 전 구간을 채운다.
- **FIX-2a = 이미 잃은 이력의 원본 복구.** 데이터 관리 → **[일별 이력만 복구]**. 백업에서 `dailySnapshots`만 읽고
  전체 JSON 복원을 쓰지 않는다. 미리보기 → 확인 → 저장 1회(실패 시 원복), `skipPush: true`로 저장(⚠ v236 정정: 핸들러가 직후 `renderAll()`을 호출해 동기화 ON이면 업로드될 수 있었다 — v236 P1-A로 수정, 체크리스트 §21-11).
  ADD MISSING ONLY — 값이 다른 기존 날짜는 충돌로만 보고한다. 예전 재구성이 만든 placeholder는 **6조건 AND**
  (오늘 이전 · 모든 축 손익 0 · `cur`가 오늘과 완전 동일 · **14일** 이상 연속 · 백업에 같은 날짜 · 백업 형식 정상)일 때만
  후보로 분리하고, `includePlaceholders: true`(사용자 2차 승인) 없이는 절대 교체하지 않는다. ⚠ v236에서 판정 기준이 F2로 대체됨(체크리스트 §22-3).
- **FIX-3 = 없는 이력을 만들지 않음.** 재구성이 기록 없는 과거 날짜를 새로 만들지 않는다.

### ⚠️ 다음 세션이 꼭 알아야 할 것
- **v235는 "복구 기능의 배포"다. 실제 사용자 백업은 아직 복구하지 않았다.** 릴리스 과정에서 실제 localStorage ·
  production state · Cloud 데이터 · 실제 백업 파일 접근 0건, Cloud write 0건, 자동 복구 0건.
  (설계 단계에서 PM 승인 하에 백업을 READ-ONLY로 분석한 것이 전부다 — 09-10 백업 395일, 합성 피해 상태에서
  missing 32 + 후보 363 = 전체, 정상 zero-PnL 오탐 0.)
- **테스트 날짜는 반드시 로컬 기준으로 쓴다.** `toISOString().slice(0, 10)`(UTC)은 KST 00:00~08:59에 하루 어긋나
  RC 감사 때 809/811을 냈다. 브라우저 쪽은 앱의 `todayDateStr()`/`dateKeyFromDate()`, Node 쪽은 `localDateKey()`를 쓴다.
  제품 코드의 날짜 계산은 원래 로컬이며 바꾸지 않았다.
- **소급 채우기를 "기존 날짜에 더하는" 방식으로 되돌리지 말 것** — 이중 가산이 다시 생긴다.

### 검증 결과 (v235)
- Unit **317/317** · E2E **811/811** · Golden **122/122** · ESLint 0/0 · Data Guard PASS · Release Guard PASS.
- bump 직후 첫 전체 실행에서 `e2e/78` T-03 1회 실패 → 단독 5/5 · spec 16/16, 재현 안 됨(flaky) → 전체 재실행 811/811 후 커밋.
- production: HTTP 200 · v235 표기 · SW v235 · 배포본 SHA-256 10/10 일치 · 6뷰포트 Light/Dark PASS ·
  runtime exception 0 · static asset failure 0 · Cloud write 0.

### Next Action — 실제 백업 이력 복구 (사용자 통제 · 별도 단계) — ⚠ v236 closeout: 대체됨. Recovery Apply BLOCKED(맨 위 요약 · 체크리스트 §22-7)
2026-09-10 백업: ① 사용자가 파일 선택 → ② Preview → ③ 추가/교체 후보/충돌 확인 → ④ 명시적 승인(교체 후보는 2차)
→ ⑤ `dailySnapshots`만 Apply → ⑥ 복구 후 다른 데이터 보존 검증. **전체 JSON restore 금지, 자동 복구 금지.**

### 남은 항목 (수정하지 않는다)
| 항목 | 상태 |
|---|---|
| `e2e/78` T-03 동기화 타이밍 flaky | OBSERVE |
| `test/snapshot-recovery.test.js` 머리 주석 "7일"(실제 14) | OBSERVE |
| js/11 소급 채우기 주석의 오래된 매수단가 문장(v235 이전부터) | OBSERVE |
| 구 키 `sam_daily_backfill_done_ids_v1` 잔존(R-6) | OBSERVE |
| FIX-3-FULL — 기록 없는 과거 구간의 차트 표현(R-3, 현재 0원으로 그려짐) | BACKLOG |
| BOND-P1 · FX-P1 | DEFERRED |
| UX 보조 터치타깃(v234 OBS-1 24/20px, KPI `.detail-btn` 25px 등) | OBSERVE |

### (v235 당시) 프로젝트 상태 — ⚠ 현재 상태는 맨 위 v236/v237 요약을 본다
- **APPLICATION VERSION: v235 / RELEASED**
- **MODE: STABILIZATION / OBSERVATION** — V1.4를 시작하지 않는다.
- 우선순위: ① 실제 사용자 데이터 복구 안전성 확인 → ② v235 운영 안정성 관찰 → ③ 사용자 피드백 수집 → ④ 정기 정책 검토.
- 다음 공식 운영 마일스톤은 기존 결정대로 **2026-12경 RET-02 첫 정기 검토**(§8-1 정책·주기·횟수 변경 없음).
- 체크리스트 §13 및 기존 착수 금지 목록(AI · 새 Risk Score · Macro→Risk 정량 결합 · FX stochastic · 복잡한 Bond 모델 ·
  새 자산군 · Expert 설정 등) 그대로 유지.

---

## 최근 세션 요약 (2026-09-12) — 🚀 **화면 단순화 3연속 + 매크로 가시성 수정** (v231 → v232 → v233 → **v234**)

**버전: v231 → v232 → v233 → v234.** 현재 **production = v234**, latest commit
`6628653e76b1fd9ad48bd1470a0db99b158ac912`, **local HEAD == origin/main**. GitHub Pages 자동
배포 완료(run `34692075752`, `built`/`success`, 41.2초), production smoke 6뷰포트 PASS.
체크리스트 **§20**에 전체 기록이 있다.

같은 날 UX 정리 세 건이 연달아 나갔고, 마지막 v234만 성격이 다르다 — **v233이 만든 표시
결함을 사용자 제보로 확인해 고친 수정 릴리스**다.

| 버전 | commit | 내용 | 상태 |
|---|---|---|---|
| v232 | `c4dc0d1` | 자산목록 '자산군' 필터 제거 + 3개 필터 1행 | RELEASED · ACCEPTED |
| v233 | `d24cdb3` | 평가손익 카드 정리 · Top5 제거 · 매크로 해석 접기 · 수익률 진입점 이동 | RELEASED · ACCEPTED |
| v234 | `6628653` | 매크로 지표 10개 기본 표시 · 중첩 아코디언 clipping 수정 | RELEASED · **ACCEPTED WITH OBSERVATION** |

### v232 — 자산목록 필터 단순화
자산목록 보기 버튼에서 **'자산군' 하나만** 없애고 남은 셋(전체 / 소유자 / 국내외)을 375px에서도
3열 한 줄로 뒀다. '전체'가 이미 자산군으로 그룹핑하기 때문에(`renderTable`의 `none` 분기가
`'category'`로 묶는다) 같은 개념이 버튼으로 중복 노출돼 있던 것이다 — v230 OBSERVE-01.

⚠️ **"자산군 필터를 없앤 것이지 자산군 기능을 없앤 것이 아니다."** 자산군별 목록·건수·소계·
비중·아코디언·비중 차트·분류/집계 전부 그대로다. **`getTableGroupKey`의 `'category'` 분기를
지우면 자산군 목록이 통째로 사라진다** — '전체'가 그 키로 그룹을 만든다. 주석으로 못박아 뒀으니
다음 세션에서 "안 쓰는 분기"로 보고 지우지 말 것.

### v233 — 대시보드 / 미래예측 UX 정리
- **총금융자산평가손익 카드** — [세부내용] 버튼 + 누적 평가손익 추이 팝업 제거, 설명문 2줄 제거.
  카드 숫자(현재가−매입원가, **부동산 제외**)와 팝업의 누적 추이(`dailySnapshots` 기반,
  **부동산 포함**)는 기준이 달라 "그 숫자의 내역"으로 오해되기 쉬웠다 — 설명을 덧붙이는 대신
  진입 자체를 없앴다.
- **국내/해외 Top 5** 카드 2개 제거(같은 정보를 자산목록에서 본다).
- **매크로 브리핑** — 하단 해석만 `#macroDiagnosisToggleBtn`으로 접었다.
- **「⚙ 수익률 직접 조정 (고급)」** — 미래예측 탭 회색 링크 → 포트폴리오 탭 "전체 포지션별
  목표비중 분석" ↔ "종목별 실행 가이드" 사이 독립 버튼. **같은 id를 유지해 기존 핸들러
  (`openScenarioRateManagerModal`, js/05)와 팝업을 그대로 쓴다 — JS 0줄.**
  승인 문구 그대로: "⚙ 수익률 직접 조정 (고급)" / "자산별 수익률 가정을 직접 설정할 수 있습니다."
  **"(고급)" 라벨 유지 · 변동성까지 설정한다고 쓰지 않는다.**

### v234 — 매크로 브리핑 실가시성 수정 ⭐ 다음 세션이 꼭 알아야 할 것
v233 배포 후 사용자가 제보했다. ① 대시보드에 들어와도 지수가 하나도 안 보인다
② 「📌 시장 해석 보기」를 눌러도 아무것도 안 나온다. **READ-ONLY 조사에서 둘 다 사실로 확인**됐고
원인이 서로 달랐다.

**원인 ① 지수가 안 보임 — 결함이 아니라 의도 불일치.** Phase 17 P1-1이 매크로 브리핑 전체를
기본 접힘(`macroBriefingOpen = false`)으로 뒀고 지수 타일이 그 안에 있었다. v233 보고서의
"지수 카드는 항상 표시"는 "**브리핑을 펼치면** 항상 표시"의 조건절을 뺀 부정확한 서술이었다.

**원인 ② 해석이 안 열림 — 중첩 아코디언 높이 계산 시점 결함(v233 신규 회귀).**
안쪽 `max-height`에 300ms 트랜지션이 걸려 있어서, 클릭 직후 **동기적으로** 읽은 바깥
`scrollHeight`에는 아직 접힌 높이가 잡혔다. 그 값으로 바깥 `max-height`가 고정되면서 안쪽이
다 펼쳐져도 **부모가 통째로 잘라냈다** — 6뷰포트 전부 해석 389px 중 **0px** 노출, 3단 상관관계
가이드는 263px 중 107px만. 5분 자동 갱신이나 탭 왕복이 우연히 되살려서 "가끔 되고 가끔 안 되는"
증상으로 보였다.

**수정 (js/10 실질 7줄 + index.html 초기 상태 2곳)**
- **FIX-1** — 정적 DOM인 `#macroBriefingBody`에 `transitionend` 리스너 **하나**를 달아, 안쪽
  트랜지션이 끝난 뒤 바깥 높이를 다시 확정한다. `transitionend`가 버블링되므로 2단(해석)과
  3단(상관관계 가이드)을 한 리스너로 덮고, **매 렌더마다 새로 그려지는 가이드에도 재등록이
  필요 없다.** 바깥 자신의 트랜지션은 `e.target === e.currentTarget`으로 건너뛰어 순환을 막는다.
- **FIX-2** — `macroBriefingOpen = false` → `true`. 첫 페인트부터 깜빡임이 없도록
  `#macroBriefingBody`의 `max-height:0px` 인라인 초기값을 없애고 chevron 초기 상태를 펼침으로
  맞췄다. **헤더로 접었다 펴는 기능은 그대로다.**
- `setAccordionOpen()` / `reapplyMacroDiagnosisAccordionHeight()` /
  `reapplyMacroBriefingAccordionHeight()` / 기존 토글 핸들러 3개 / 기존 즉시 계산 **전부 무변경**.
- 상관관계 가이드의 **내용·문구 변경 0건** — 같은 메커니즘으로 clipping만 해소.

**지표 10종 그대로**: VIX · 원/달러 · 美 10년물 금리 · 금 시세 · 달러인덱스 · 코스피 · 코스닥 ·
S&P 500 · 나스닥 · 다우. **신규 indicator 0건.** 결측 시 기존 표현(`-` / `조회 전` / `조회 실패`)
유지하고 **카드를 접거나 숨기지 않는다.**

### ⚠️ 이 회귀를 테스트가 놓친 이유 — 같은 실수를 반복하지 말 것
기존 검사가 **"그 요소 자신의 `height > 0`"만** 봤다. 잘리는 쪽은 자식이 아니라 **부모**라서,
자식은 389px 멀쩡한 채로 화면에는 0px만 나온다. `e2e/79`의 그 검사가 정확히 이 위양성이었다.

**앞으로 아코디언/접힘 UI를 검증할 때는 반드시 "조상 clipping을 적용한 실제 표시 높이"로 잰다.**
`e2e/80-macro-accordion-visibility.spec.js`의 `visibleHeight()`가 그 구현이다 — 요소의 사각형을
overflow를 자르는 조상들로 차례로 깎아 남는 높이를 반환한다. 신규 13건(지수 기본 표시, 결측 시
카드 유지, 열기/닫기/재열기, 재렌더 후, 탭 왕복, 3단 가이드, 1단 접기/재펼침,
375·768·1024 × Light·Dark). `e2e/79`의 위양성도 같은 방식으로 교체했고, 기본 펼침으로 바뀐
`e2e/39`·`e2e/67`의 진입 절차를 맞췄다(이제 `#macroBriefingToggleBtn`을 누르면 **오히려 접힌다**).

### 검증 결과 (v234)
- ESLint 0 / Unit **290/290** / E2E **776/776** / Golden PASS / Data Guard PASS / Release Guard PASS.
- production: HTTP 200 · `appVersionLabel` **v234** · SW `smart-asset-manager-v234` ·
  배포본 SHA-256 = 커밋 artifact 일치 · P1-1 동기화 코드 생존 확인.
- production 브라우저 smoke **6뷰포트(375·768·1024 × Light·Dark) 전부 PASS** —
  지수 10개 최초 표시 / 해석 열기·닫기·재열기 / 상관관계 가이드 clipping 없음 / 탭 왕복 /
  JS runtime error **0** / 가로 overflow 없음 / 최소 폰트 **14px**.
- **계산 로직·데이터 구조·Risk 구조 변경 0건**, **사용자 데이터 변경 0건**,
  **Production Cloud write 0건**, **수동 deploy 0건**.

### 현재 남은 Observation (수정하지 않는다 · 개발 과제로 승격하지 않는다)
| ID | 내용 | 처리 |
|---|---|---|
| OBS-1 | `macroBriefingToggleBtn` **24px** · `correlationGuideToggleBtn` **20px** (44px 미만). `macroDiagnosisToggleBtn`은 44px | v234 이전부터 동일하며 이번 변경으로 나빠지지 않았다. 기존 UX observation으로 기록, **별도 backlog 후보로만 보존. V1.4 착수 근거로 쓰지 않는다** |
| OBS-2 | 매크로 기본 표시로 RISK 관리 카드가 375px 기준 **269px 아래로 이동**(`1027px` → `1296px`) | **v234의 의도된 결과.** 변경 전에도 이미 첫 viewport(812px) 밖이었다. **Risk 카드 자체는 수정하지 않는다** |
| OBS-3 | resize 시 px 기반 accordion `max-height`가 즉시 재계산되지 않음 | **앱의 모든 아코디언에 공통인 기존 전역 특성.** 전역 refactor로 확대하지 않는다 |
| OBS-4 | 중첩 아코디언의 약 **600ms 순차 애니메이션**(안쪽 300ms → 바깥 300ms) | 승인된 `transitionend` 보정 구조의 결과. **최종 표시 결과에는 문제 없다.** 수정하지 않는다 |

### 현재 프로젝트 상태 — 다음 세션은 여기서 시작한다
- **APPLICATION VERSION: v234 / RELEASED · ACCEPTED WITH OBSERVATION**
- **MODE: STABILIZATION / OBSERVATION** — 새 기능을 만드는 단계가 아니다.
- **V1.4를 시작하지 않는다.** OBS-1~4 어느 것도 V1.4 착수 근거가 아니다.
- 다음 공식 운영 마일스톤은 기존 결정대로 **2026-12경 RET-02 첫 정기 검토**다
  (§8-1 정책·주기·횟수 **변경 없음**). V1.3은 **CLOSED** 상태 유지.
- 표현 기준: "모든 Macro UX 문제 해결" / "Accordion 문제 전부 해결" / "UX 전면 개선 완료"로
  쓰지 않는다. 정확히는 **"사용자가 제보한 v233 Macro 표시 / 시장해석 가시성 문제를 v234에서
  해결했으며, 기존 touch target 및 전역 resize 특성은 observation으로 남겼다."**

---

## 최근 세션 요약 (2026-09-12) — 🚀 **P1-1 동기화 방향 선택 릴리즈** (v230 → **v231**)

**버전: v230 → v231.** 커밋 `51818ae`, push 완료, GitHub Pages 자동 배포 완료(build `built`/
`success`, commit 일치), production smoke 통과. 기능 추가가 아니라 **동기화 데이터 보존 결함
수정**이다. 체크리스트 **§19**에 전체 기록이 있다.

### 왜 했나 — 동기화를 켜는 순간 데이터가 사라졌다
동기화를 끈 상태에서 거래·자산을 입력한 뒤 같은 암호로 다시 켜면, `onSyncPasswordSaved`가
곧장 `pullFromCloud({fullAdopt:true})`를 불렀다. fullAdopt는 병합이 아니라 **통째 교체**라
그 사이의 입력이 한 번에 사라졌다(실측: 거래 3건 추가 후 재개 → 3건 전부 소멸, 자산 수량도
클라우드의 과거 값으로 회귀). "동기화를 다시 켠다"와 "이 기기를 지우고 클라우드로 되돌린다"는
전혀 다른 뜻인데 코드가 그 둘을 구분하지 않았다.

**PM이 폐기한 두 가지(다시 꺼내지 말 것)**
- 비밀번호·`lastSyncedAt` 비교로 기존 슬롯을 **자동 판별**하는 방식 → 앱이 사용자의 의사를
  추측하는 구조보다 사용자가 직접 고르는 구조가 안전하다는 판단.
- 비밀번호를 바꿔 새 슬롯을 만들어 올리는 **우회 방식** → 정식 경로가 아니다.

### 구현 (js/12-import-export-sync.js + index.html, 최소 변경)
- **`onSyncPasswordSaved`** — 자동 pull 제거. `probeCloudSlot()`로 슬롯 존재만 확인한다
  (GET 1회, **state·localStorage에 아무것도 쓰지 않는다**).
- **Cloud 404** → 예전 업로드 확인 흐름 그대로. **방향을 묻지 않는다.**
  **복호화 실패** → 예전 안내 그대로(어느 쪽이 내 데이터인지 모르는 상태에서 덮어쓰기를 제시하지 않는다).
- **Cloud 200** → `#syncDirectionBox` 표시 + **양쪽 자산/거래 건수**를 함께 보여준다
  (샘플만 있는 새 기기에서 실수로 [올리기]를 누르는 것을 숫자로 막는다).
- **Cloud→Local** = 기존 **`pullFromCloud({ fullAdopt: true })` 그대로 호출**. 함수도 fullAdopt의
  의미도 한 줄 바꾸지 않았다 — ⚠️ **fullAdopt를 제거하지 말 것.** 처음 연결하는 기기에는 샘플
  자산이 있어 병합으로 붙이면 배우자 목록에 섞인다(실측: 1건이 되어야 할 상황에서 7건).
- **Local→Cloud** = 확인 절차 후 **`pushToCloud({ localWins: true })`**. 기존 push의 **선병합
  게이트만** 건너뛰고 GET·암호화·POST·lastVersion·lastSyncedAt·기준선 갱신·에러 처리는 전부
  재사용한다. 옵션을 넘기지 않는 기존 호출(`schedulePush`, 최초 업로드 버튼)은 예전 경로 그대로다.
- **`stampPayload()`** — 업로드 **payload 복사본에만** 시각을 찍는다. `encryptSyncBlob`이
  `JSON.stringify`만 하기에 가능한 방식이다. 대상은 `assets[].updatedAt` ·
  `transactions[].updatedAt` · `rebalance.updatedAt` · `projection.updatedAt` **네 곳뿐**.
  ⚠️ **`createdAt`은 절대 건드리지 않는다**(정렬 안정성 기준). `positionSource`·`categorySource`·
  `buyRate`·`rateMatchOverride`·`role`도 무변경.
- **로컬 state 직접 mutation 금지** — `persistAssets/persistTransactions/persistRebalance/
  persistProjection` 어느 것도 부르지 않는다. 그래서 업로드가 실패해도 **원복할 대상 자체가 없다**
  (실패 원자성이 구조적으로 성립).
- **union metadata 기존 동작 유지** — `tickerRoles` · `learnedTickerNames` · `dailySnapshots`는
  timestamp가 없는 합집합 구조라 덮어쓰기 대상이 아니다. 그래서 확인 문구에서도 이 셋을
  언급하지 않는다("모든 데이터 / 완전히 덮어쓰기" 같은 표현 금지).
- **삭제 전파는 무영향** — 삭제는 "payload에 그 id가 없음 + 받는 기기 기준선에 있었음"으로
  표현되므로 시각을 새로 찍어도 그대로 동작한다.
- 무변경: `mergeCollectionById` · `mergeAssetsAndTransactionsWithRemote` ·
  `adoptRemoteRebalanceAndProjection` · `applyRemoteState` · `buildSyncBlob` · `encryptSyncBlob`/
  `decryptSyncBlob` · `deriveKvKey` · Cloud endpoint · Cloud schema · 새 localStorage 키 0개.

### 검증
- ESLint PASS · Unit **290/290** · E2E **751/751** · Golden **35/35** ·
  Data Guard PASS · Release Guard PASS.
- 신규 테스트: `test/sync-payload.test.js`(stampPayload 순수 함수 7건 — 원본 불변·네 필드만 변경·
  보존 필드 불변) · `e2e/78-p1-1-sync-direction.spec.js`(16건 — 방향 선택·404·OFF 기간 보존·
  삭제 전파·충돌·실패 원자성·취소·union 유지·375px Light/Dark).
  **기존 테스트는 한 줄도 수정하지 않았다.**
- production smoke: 6뷰포트(375/768/1024 × Light·Dark) PASS,
  자동 Cloud→Local overwrite 방지 PASS, Cloud→Local fullAdopt PASS,
  Local→Cloud `localWins` PASS, 건수 표시 PASS,
  JS runtime exception 0 · unhandled exception 0 · static asset load failure 0.

### Production
- **v231** / deployed SHA = origin/main = local HEAD = `51818aeb3903e113dd00337c8bd82367ac713d9d`
- GitHub Pages **auto deployment SUCCESS**(build `1210296051`, run `34683488564`).
  ⚠️ 이 저장소는 Pages source가 `main`/`root`라 **main push 자체가 production 배포**다.
  별도 deploy 명령을 실행하지 않아도 배포된다는 점을 기억할 것.
- artifact integrity: 배포본 `index.html`·`sw.js`·`js/12-import-export-sync.js` 모두 커밋과
  **SHA-256 동일**. `appVersionLabel` v231, SW `smart-asset-manager-v231`.

### 안전성
- **실제 사용자 데이터 접근 0 / 변경 0 / JSON·Excel import 0 / Production Cloud write 0.**
  전 과정에서 합성 fixture만 썼고, Cloud Worker는 DNS 격리 + 요청 가로채기로 이중 차단했다.

### 다음 세션이 알아야 할 것
- **v231 이후에도 V1.4를 시작하지 않는다.** 현재 단계는 계속 "안정화 / 운영 / 관찰"이다.
  다음 공식 운영 마일스톤은 기존 결정대로 **2026-12경 RET-02 첫 정기 검토**이며,
  RET-02 정책은 변경되지 않았다.
- **v231 검증 한계 2건 — 제품 결함이 아니고 개발 과제로 승격하지 않는다**(체크리스트 §19-5)
  - `OBS-v231-1` smoke에서 뜬 시세·환율 실패 토스트는 DNS 격리 때문에 생긴 검증환경 artifact다.
  - `OBS-v231-2` `pullFromCloud` 계측에서 10초 폴링의 `{silent:true}`가 먼저 잡혀 버튼의
    `{fullAdopt:true}`를 직접 캡처하지 못했다. 실제 결과(자산 6→12, 거래 10→34)와 E2E T-02로
    동작은 검증됐다.
- **v231 알려진 한계**(§19-4, 고치지 않기로 확정) — 상대 기기가 아직 올리지 않은 신규 입력은
  Local→Cloud 반영 후에도 합쳐진다 / 기기 간 시계 오차 / 처음 연결하는 기기의 오조작은 UI로만 완화.
  이를 위해 authority flag·device generation·sync epoch·snapshot version·tombstone·
  Cloud schema 변경을 **도입하지 않는다**.
- v230 OBSERVE 5건(전체 vs 자산군별 유사성 · renderCharts/renderTable 분산 · `tableAssets()` ·
  아코디언 상태 초기화 · 사용자 피드백)은 그대로 유지된다.
- `.claude/launch.json`은 로컬 전용 파일이라 **절대 커밋하지 않는다**(계속 dirty가 정상).

---

## 최근 세션 요약 (2026-09-10) — 🚀 **대시보드 KPI · 자산 세부현황 표시 개선 릴리즈** (v229 → **v230**)

**버전: v229 → v230.** 커밋 `59b4c75`, push 완료, GitHub Pages 배포 완료(build `built`, commit 일치),
production smoke 통과. 숫자를 새로 만든 릴리즈가 아니라 **이미 있는 숫자가 무엇인지 이름과 배치로
드러낸** 릴리즈다. 계산 정정은 딱 1건이다.

### WORK PACKAGE A — 대시보드 KPI
- **일간 금융 평가손익 용어 정비**: 통화 축을 `원화 / 해외통화 / 달러` → **`원화자산 / 외화자산 /
  달러 현금`**으로 바꿔 부른다. ⚠️ `categoryDisplayKey()`는 **건드리지 않았다** — 그 출력이
  `byOwnerCategory` → `recordDailySnapshot()`로 `state.dailySnapshots`에 **저장되기 때문**이다.
  대신 표시 전용 맵 `KPI_BREAKDOWN_LABEL_OVERRIDES = { '달러': '달러 현금' }`(js/02:203)을
  `renderKpiBreakdown` 안에서만 적용했다. **집계 키 '달러'는 그대로다. 이걸 다시 바꾸지 말 것.**
- **총자산평가금액 카드 재구성**: `금융자산 총평가금액 = 원화자산 평가금액 + 달러자산 평가금액`
  구조로 나눠 보이게 하고, 소유자 구성을 큰 숫자 옆으로 올리고, 부동산 줄을 마지막으로 내렸다.
- **🔴 이번 릴리즈의 유일한 계산 정정**: `foreignCur`를 `isRealEstate` 분기 **밖**에서 더하고 있어
  **USD 부동산이 달러자산만 부풀렸다**(금융자산에는 안 들어가는데 달러자산에는 들어갔다 —
  실측 금융자산 11,470,000 vs 달러자산 145,670,000). 집계를 금융자산 분기 **안**으로 옮겼다
  (js/02:345~360). `financialCur` / `totalCur` / `realEstateCur`는 무변경.
- `달러자산 누적 환차손익` → **`달러자산 미실현 환차손익`**. `computeForeignFxPnL()` 식은 무변경.
- 총금융자산평가손익 카드에 "지금 보유 중인 자산의 미실현 손익이며, 확정 손익은 총 실현손익에
  따로 있다"는 설명을 붙였다.

### WORK PACKAGE B — 자산 현황 화면
- **필터 범위 통일 (실제 결함 수정)**: 상단 필터가 도넛 3개만 다시 그리고 아래 목록은 전체를
  계속 보여줘서, **같은 화면 위아래에 다른 총액이 동시에 보였다**(신랑 필터 기준 그래프 분모
  43,300,000 vs 목록 556,620,000). `js/08:1133~1135`·`:1140`의 핸들러에 `renderTable()`을
  추가하고, 목록 SoT를 `tableAssets()` → **`filteredAssets()`**로 바꿨다(js/07:206).
  새 필터 SoT를 만들지 않았다 — 그래프와 목록이 같은 함수를 본다.
- **자산 세부현황 아코디언**: 4개 보기 방식(**전체 포함**) 모두 요약 행(건수/소계/비중)으로 접히고
  탭하면 펼쳐진다. 복수 그룹 동시 펼침 지원. 375px 목록 높이가 1,160px → 한 화면으로 줄었다.
  **폰트를 줄여 해결하지 않았다.** 펼침 상태는 `js/07:55`의 모듈 지역 `Set`이며 `state`에도
  `localStorage`에도 저장하지 않는다(의도된 설계 — 새로고침 시 초기화가 정상).
- 필터 초기화 버튼을 화면에서 감췄다(`hidden`). **요소와 핸들러는 남겨 뒀다** — 지우면
  `js/08:1136`이 null 참조로 죽는다.
- 필터 결과 0건과 자산 0건을 다른 문구로 구분한다("데이터가 사라졌다" 오해 방지).
- 검색은 예전 그대로 팝업이며 목록을 자동으로 펼치지 않는다.

### 안전 확인
- **계산 계층 변경 0건** — `calcRow` / `calcDailyPnL` / `computeForeignFxPnL` / `financialCur` /
  `financialBuy` / `totalCur` / `totalBuy` / `realEstateCur` / `realEstateBuy` / `byOwner` /
  `byCategory` / `byCurrency` / `categoryDisplayKey` / Monte Carlo / Return Key / `state.assets` /
  `state.transactions` / `state.dailySnapshots` 전부 무변경.
- production 배포본 웹 자산 29개 전부 커밋과 **SHA-256 동일**. SW `smart-asset-manager-v230`,
  `appVersionLabel` v230, **pageerror 0**.
- **실제 사용자 데이터 사용 0** — 검증은 전부 synthetic fixture. production smoke는
  `--host-resolver-rules`로 DNS를 앱 셸 CDN 3곳 + github.io로만 제한해 돌렸다(차단 확인된 호스트:
  `asset-manager-proxy.key4125.workers.dev`, `keymaster.key4125.workers.dev`, 시세/환율 API 등
  11곳). **Cloud write 0 / 가격 API 호출 0**이 구조적으로 보장된 상태에서 측정했다.

### 다음 세션이 알아야 할 것
- **v230 이후에도 V1.4를 시작하지 않는다.** 현재 단계는 계속 "안정화 / 운영 / 관찰"이다.
- **OBSERVE 항목 5건 (v230에서 고치지 않기로 PM이 확정한 것 — 임의로 손대지 말 것)**
  - `OBSERVE-01` `전체` vs `자산군별`이 **접힌 상태에서 건수만 다르다**(주식 2건 vs 3건, 소계·비중은
    동일). 펼치면 전체 = `buildMergedRows()` 통합 관점 / 자산군별 = 원본 보유 행 관점으로 갈라지므로
    기능 결함이 아니다. 라벨 변경·건수 변경·그룹 구조 변경 **금지**.
  - `OBSERVE-02` `renderCharts() + renderTable()` 쌍이 5곳에 흩어져 있다
    (`js/07:61`·`:203`·`:652`, `js/08:1121`·`1133~1135`·`1140`). `renderInvestmentDetailTab()`으로
    일원화할 수 있으나 **이번엔 리팩터링하지 않는다.**
  - `OBSERVE-03` `tableAssets()`(js/01:1533)가 production 호출자 0건이다. `e2e/74:274`가 참조 중이라
    **삭제하지 않는다.**
  - `OBSERVE-04` 아코디언 펼침 상태가 새로고침·탭 이동 시 초기화된다. `state`/`localStorage`에
    **새 상태를 추가하지 않는다.**
  - `OBSERVE-05` 실제 사용자 피드백 관찰.
- ⚠️ **미승인 상태로 남아 있는 변경 2건**(v229 때와 동일하게 이번에도 커밋에서 제외했다):
  - `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` §3 추가분(+26/−0) — PM 승인 전. 이 파일이
    dirty라서 **v230 내용도 체크리스트에 아직 기록하지 못했다**. PM 승인 후 §3 처리와 함께
    v230 항목(§18 등)을 추가할 것.
  - `.claude/launch.json` — 로컬 전용 scratchpad 경로. **절대 커밋하지 않는다**(dirty가 정상).
- 다음 주요 운영 이벤트는 **RET-02 Return Key 분기별 정기 검토**(첫 공식 검토 2026년 12월경)다.
  그 전까지 Return Key 자동 변경 / Golden Reference 변경 / 계산 엔진 변경 / AI 기능 / 새 Risk Score /
  Macro→Risk 정량 연결 / FX stochastic / 복잡한 Bond 모델 / 새 자산군 / Expert 설정 / Tax 재설계 /
  MC 구조 확장 / 전체 UX 재설계 **전부 금지**.

### 테스트 (v230 시점)
ESLint 0 · Unit **283/283** · E2E **735/735** · Golden(계산경로/Return Key/데이터무결성) **35/35** ·
Data Guard PASS · Release Guard PASS(v230 일치) · production smoke 6뷰포트 PASS.

---

## 최근 세션 요약 (2026-09-10) — 🚀 **P1 데이터 보존 유지보수 릴리즈** (v228 → **v229**)

**버전: v228 → v229.** 기능 추가가 아니라 **데이터 보존 결함 수정**이다. commit `eb7191d`,
push 완료, GitHub Pages 배포 완료(build status `built`, commit 일치), production smoke 통과.

### 왜 했나 — P1 데이터 사고 신고
사용자가 "PC와 동기화한 뒤 스마트폰 포트폴리오가 다른 값으로 바뀌었다"고 신고했다. 읽기 전용
포렌식 감사를 4단계로 진행했다(코드 감사 → 실사용 백업 JSON 4건 포렌식 → Excel/Cloud 통합 감사 →
JSON 백업/복원 감사). **사고 자체는 UNDETERMINED로 남았다** — 2026-09-07~09-10 백업 4건 전 구간에
되돌아간 값이 하나도 없어서, 사고가 있었다고도 없었다고도 확정할 수 없다. 대신 그 과정에서
**재현 가능한 데이터 보존 결함 9건**을 찾아 이번에 고쳤다.

**포렌식에서 확정된 판정(다시 뒤집지 말 것)**
- `Date.now()` boot backfill(js/01:1329) → **이번 사고 원인에서 REJECTED**(백필은 내용을 못 바꾸고,
  `updatedAt`≠0이라 실행 조건 자체가 성립하지 않았다). 잠재 위험으로는 여전히 실재한다.
- 2026-09-08 `rebalance` 변경 → **실제 사용자 편집 HIGH CONFIDENCE**. 결정적 근거는 어휘 계보다 —
  `core_mid` → `core`/`midfielder` 전환은 코드가 자동으로 못 한다(js/01:1272 마이그레이션 삭제됨).
  스테일한 PC 사본이 덮어썼다면 `core_mid`가 남아 있어야 한다.
- 2026-09-07~09-10 구간에 Excel import·JSON restore가 실행된 흔적 → **없음(반증됨)**.

### 고친 것 (전부 js/05·js/06·js/12 세 파일 안)

| ID | 내용 |
|---|---|
| FIX-1 | 거래 저장이 자산의 `role`/`rateMatchOverride`를 **실제로 바꾼 경우에만** `asset.updatedAt`을 찍는다(js/06:975~992). 예전엔 안 찍어서 두 기기가 영원히 갈라졌고, 다음 정상 편집 한 번에 상대 지정이 사라졌다. 실사용 백업에서 33건 실측 |
| FIX-2 | 절세계좌 적립계획 저장 시 role이 지정된 항목만 `setTickerRole()`에 넘긴다(js/05:2135). 예전엔 role 없는 배분 항목이 다른 화면의 티커 역할을 지웠다 — 실사용 백업의 `tickerRoles` 4키 소실이 이것과 정확히 일치했다 |
| FIX-3 | 엑셀 내보내기가 평가금액 0인 자산을 더 이상 빼지 않는다(js/12:16). **화면 표시 정책(`tableAssets`/`filteredAssets`/`hasRealEstateHoldings`)은 안 건드렸다** — 화면에는 계속 안 보인다 |
| FIX-4/5 | 엑셀 가져오기에서 `buyRate`/`rateMatchOverride` 칸이 비었거나 열이 없으면 기존 값을 이어받는다. 새 헬퍼 `buildCarryIfAbsentIndex`/`carryOverAbsentFields`(js/12) — `carryOverPositionSource`와 동형이다 |
| FIX-6 | JSON [추가하기]가 `restoredAt`을 자산 `updatedAt`에 적용한다(js/12). 예전엔 비어서 같은 세션 push 선병합에서 복원본이 무조건 졌다 |
| FIX-7 | JSON 덮어쓰기에서 `tickerRoles`/`learnedTickerNames`를 **키 없음=유지 / 정상 object=복원 / `{}`=명시적 초기화**로 구분한다(`hasOwn`, js/12) |
| J-1 | JSON 덮어쓰기가 `rebalance`/`projection`에도 `restoredAt`을 적용한다(`adoptRemoteRebalanceAndProjection`의 `opts.stampAt`). 예전엔 이 둘만 파일의 옛 시각을 유지해 복원 직후 pull에서 되돌아갔다. **클라우드 동기화(`force:false`) 경로는 무변경** |
| J-4 | `transactions` 키가 없는 구버전 JSON(커밋 `3acbe9c` 시절 정상 백업)을 그대로 호환한다 — 원장을 지우지 않고, 자산만 되돌렸다는 사실을 결과 문구로 알린다 |

### 손대지 않기로 한 것 (PM이 명시적으로 수용 — 다시 열지 말 것)
- **N-1** 오래된 JSON [추가하기]가 클라우드보다 우선할 수 있다 → ACCEPTED / OBSERVE (BL-15가 이미
  덮어쓰기에 대해 택한 것과 같은 트레이드오프)
- **N-7** 클라우드 병합은 `role`/`rateMatchOverride`를 여전히 필드 단위로 보호하지 않는다(엑셀
  경로만 보존) → OBSERVE. **`MERGE_PRESERVE_IF_ABSENT`에 이 두 필드를 추가하지 않는다** — 그
  배열의 선정 기준이 "앱에 지우는 조작이 없는 필드만"이라 기준 자체를 깨야 한다
- **B-5**(projection 통 객체 교체) · **B-7**(거래 엑셀 후 legacy 재계산) · **B-9**(키 개명
  마이그레이션 `updatedAt` 미갱신) → OBSERVE
- **B-6**(엑셀 가져오기 시각 비교) · **B-8**(거래 엑셀 id 재발급) → DEFER
- 과거에 이미 발생했을 수 있는 손실의 **소급 복구** → 이번 범위 아님

### 테스트
- **ESLint 0 / Unit 283 (274→283) / E2E 711 (693→711) / Golden 유지 / Data Guard PASS /
  Release Guard PASS.**
- 신규 `e2e/74-p1-data-preservation-batch.spec.js` 18건 — FIX-1~7·J-1·J-4 전부 + 화면 표시 정책
  불변 + manual 자산 보호 + 명시적 해제 경로 유지 + 클라우드 경로 무변경 회귀.
- `test/merge.test.js` +9건(빈 칸/없는 열/신규 자산/원본 불변). 새 헬퍼 2개를 기존 `module.exports`
  목록에 덧붙였다(새 export 블록 만들지 않음).
- **`e2e/53-phase53-excel-restore.spec.js:349` 단언을 정책 변경에 맞춰 갱신했다** — 지우지 않고
  "열이 없으면 기존 값 이월" + "없던 값은 만들어내지 않는다" + "파일 값이 이긴다" 3개로 늘렸다.
  이 테스트를 다시 되돌리지 말 것.

### 안전 확인
- **계산 계층 변경 0건** — `js/15`·`16`·`17`·`18`·`19`·`20`·`21`·`22`가 v228과 **바이트 동일**함을
  SHA-256으로 확인했다. μ·σ·correlation·Cholesky·contribution·rebalancing·inflation·Return Key·
  `SCENARIO_RATE_PRESETS`·`getTargetProjectionRate()` 전부 무변경.
- **실제 사용자 데이터 변경 0 / 실제 JSON import 0 / 실제 Excel import 0 / Cloud write 0.**
  검증은 전부 합성 fixture·mock·E2E로만 했다. 사용자 백업 4건은 읽기 전용 분석에만 썼고 저장소에
  들어가지 않았다(Data Guard PASS).
- production 배포본 25개 파일 전부 커밋과 **SHA-256 동일**. SW `smart-asset-manager-v229`,
  `appVersionLabel` v229, pageerror 0, SoT 무변경 실측.

### 다음 세션이 알아야 할 것
- **v229 이후 자동으로 V1.4를 시작하지 않는다.** 현재 단계는 "안정화 / 운영 / 관찰"이다.
- `docs/MASTER_POLICY_REQUIREMENTS_CHECKLIST.md` **§17**에 이번 배치 전체가 기록돼 있다.
- ⚠️ **미승인 상태로 남아 있는 변경 1건**: 같은 문서 §3에 v228 OPTION C 관련 추가분(+26/−0)이
  working tree에만 있고 아직 PM 승인을 못 받았다. 이번 릴리즈 커밋에 **의도적으로 포함하지
  않았다** — 임의로 커밋하지 말고 PM 승인을 먼저 받을 것.
- `.claude/launch.json`은 이 세션의 scratchpad 경로를 가리키는 로컬 전용 파일이라 **절대 커밋하지
  않는다**(계속 dirty 상태로 남는 것이 정상).

---

## 최근 세션 요약 (2026-09-09) — 🚀 **FUTURE-P1 Release Candidate** (v227 → **v228**)

**버전: v227 → v228.** Phase 2-C 계산 계층 + Phase 3-2 UI/UX + Phase 3-3 통합검증을 하나의 release로
묶었다. 이 세션에서 push/deploy까지 진행했다(아래 "릴리즈 상태" 참고).

### Phase 3-2 — 미래예측 UI/UX 재구성 (계산 무변경)
Monte Carlo를 미래예측의 **주 결과**로 올리고, deterministic 값을 **참고값**으로 내렸다.
**`js/15`·`js/16`·`js/17`·`js/18`·`js/20`·`js/21` 변경 0건**, Return Key·SoT 변경 0건,
General-only golden 39/39 유지. `js/05`는 히어로 라벨 1줄 + 클래스 1개만 바뀌었다.

| 무엇 | 어떻게 |
|---|---|
| 화면 순서 | 참고값 hero → 나의 투자계획 → **Monte Carlo** → 절세계좌 현황 → 성장률별 참고 결과 |
| MC 자동 실행 | **하지 않는다**(수 초~수십 초 소요). 대신 실행 전 `#mcEmptyState` 안내를 둔다 |
| hero | `${years}년 후 자산 참고값` + "매년 일정하다고 가정한 단순 계산값(일반계좌 기준)" |
| P50 | `시뮬레이션 중앙값(P50)` — "예상자산" 표현을 쓰지 않는다 |
| 계좌 범위 | 일반계좌/절세계좌/통합 세그먼트. 선택이 중앙값·표·막대·목표확률에 모두 연동 |
| 기간 | 5·10·15·20년 세그먼트(표는 네 기간 비교를 그대로 유지) |
| P10~P90 | title 속성이 아니라 **화면 텍스트**로 표시(터치 기기 대응), 표·막대 어휘 통일 |
| Goal Probability | 브랜드색 해제 + "보조 정보" 박스, 위치를 분포표 뒤로 |
| 명목/실질 | `명목가치(미래 시점 금액)` / `현재가치 기준(물가상승률 N% 가정)` |
| deterministic | 삭제하지 않고 "여기부터는 참고 계산입니다" 구역으로 후순위 배치 |

**중복 제거**: Phase 2-C의 계좌 범위 금액 나열을 선택 컨트롤로 바꿔, 같은 금액이 두 번 나오던 문제를
없앴다(금액은 P50 카드 한 곳에만 크게 나온다).

### Phase 3-3 — 야간 통합검증
- **실제 브라우저에서 MC 직접 실행**: 클릭 158ms 내 진행 표시, 10,000회 773ms 완료, 취소·재실행·
  범위/기간 전환 정상. 재실행하면 선택이 기본값(일반계좌·20년)으로 복귀한다.
- **SoT 무변경 실측**: MC 실행 전후·UI 조작 전후로 `state`/`localStorage` 바이트 동일. 범위·기간
  선택은 localStorage에 저장하지 않는다(순수 화면 상태 — `mcOwnerScope`와 같은 패턴).
- **375/768/1024 × Light·Dark**: 가로 overflow 0, 잘린 요소 0, 14px 미만 0.
- **Typography 감사**: 어절 중간에서 끊기던 10곳 교정(`break-keep`, 3글자 어구만 `whitespace-nowrap`).
  글자 크기 축소·무차별 nowrap 없음. 표는 375px에서 가로 스크롤 없이 정확히 들어맞는다.
- **재배치로 사실과 어긋난 문구 2건 교정**: MC 설명 팝업의 위치 지시어, 절세계좌 카드의
  "위 일반계좌 시나리오와는 별도로 계산됩니다"(MC가 이제 절세계좌를 함께 계산하므로 사실이 아니게 됨).
- **I-3 터치 타깃 게이트**: 미래예측 실행 흐름에서 매번 조작하는 컨트롤 6종을 44px로 맞췄다
  (MC 실행/취소, 시나리오·횟수 select, 목표금액 입력, 서브탭 2개). **앱 전역 버튼 스타일은 손대지
  않았고**, 보조 아코디언 토글(33~37px)은 범위에서 제외했다.

### 다음 세션이 알아야 할 것
- **탭을 벗어났다 돌아오면 MC 결과가 사라지는 것은 의도된 기존 정책이다**(`js/05:3248` 주석 참고 —
  다크모드 토글만 Phase 19-P1 예외). 이제는 빈 화면 대신 안내 문구가 나온다.
- **계좌 범위/기간 선택은 저장되지 않는다.** 새 결과가 나오면 항상 일반계좌·최장 기간으로 초기화된다.
- **`#mcInfoModal` 본문은 "성장률별 참고 결과"를 이름으로 가리킨다** — 그 섹션 제목을 바꾸면 이 문구도
  함께 고쳐야 한다.
- Tailwind CDN은 로드 시점 DOM만 스캔하므로, `classList.add`로만 붙는 `dark:` 클래스는 라이트 모드에서
  잘못 적용될 수 있다. 세그먼트 버튼의 선택/비선택 클래스를 정적 마크업에 적어 둔 이유다.
- 테스트 인프라: `test/mc-adapter-sandbox.js`(vm 샌드박스), `e2e/32`의 MC 결과 가독성 가드는 실제
  10,000회를 돌리지 않고 렌더러에 합성 결과를 주입한다(계산 검증은 단위 테스트 담당).

### 검증 결과 (최종 working tree 기준)
```
ESLint 0 / Unit 274-274 / General-only golden 39-39
mc-account-scope 7-7 / mc-adapter 16-16 / inflation 8-8 / safety 41-41 / calibration 9-9
E2E 693-693 / Data Guard PASS / Release Guard PASS(v228)
```

### 릴리즈 상태
- v228 release commit + push 완료. 배포는 GitHub Pages 자동 반영.
- `.claude/launch.json`은 이번에도 커밋에 넣지 않았다(계속 working tree에 modified로 남아 있다).

### 남은 항목 (blocker 아님)
- **DEFERRED / NON-BLOCKING**: FUTURE-P1-BL-01(`runAnnualPreviewMC` taxScope), BOND-P1, FX-P1, UX-P1
- **RECURRING**: RET-02 Return Key 반기 검토
- 보조 아코디언 토글 33~37px(앱 전역 패턴) — 이번 범위에서 제외, 필요 시 별도 PM 판단

---

## 최근 세션 요약 (2026-09-09) — ⚠️ **FUTURE-P1 Phase 2-C 완료 / 커밋됨 · 아직 PUSH 안 함** (v226 → **v227**)

**버전: v226 → v227** — 단, **push/deploy 모두 미실행**이다. 다음 세션은 이 상태(로컬 커밋만 존재)를
그대로 이어받는다. `git log`에는 있지만 `origin/main`에는 없다.

### 무엇을 했나
Monte Carlo가 일반계좌만 계산하던 것을 **일반 / 절세 / 통합 세 가지 계좌 범위**로 넓혔다
(체크리스트 §7 "Tax MC — REQUIRED THREE SCOPES"의 계산 계층 충족). PM 지시로 UI 전면 개편은 하지
않았고, 최소 표시 연결만 했다.

| 파일 | 역할 |
|---|---|
| `js/15` | `config.taxScope`가 있을 때만 절세계좌 잔고를 **같은 루프**에서 함께 시뮬레이션. 같은 달의 같은 `X(=L·Z)`를 두 계좌가 공유하고, 연 1회 리밸런싱(`m % 12 === 0`)은 `balances`(일반계좌)만 건드린다 |
| `js/05` | `buildTaxAdvantagedMonteCarloInputs()` / `buildTaxInstrumentReturnSeries()` 신규(순수 추가, 삭제 줄 0) |
| `js/16` | tax universe 통합, 절세 전용 instrument(weight 0), `taxScope` 조립, 검증 추가 |
| `js/17` / `js/18` | passthrough + adapter↔worker 연결만 |
| `js/19` + `index.html` | `#mcAccountScopeArea` — 세 범위 중앙값(명목/실질) 표시 + 기존 대표 숫자가 일반계좌 기준임을 명시 |
| `js/20` | `accountScopes`도 milestone별 1회 실질 환산 |
| `js/21` | 범위 안내 문구를 실제 동작에 맞게 수정(아래 참고) |

### 반드시 알아야 할 설계 결정
- **combined는 path 단위 합산이다.** `combined[iter] = general[iter] + tax[iter]`를 iteration 안에서
  만들고, 백분위는 그 분포에서만 뽑는다. **P50끼리 더하는 경로는 코드에 존재하지 않는다.**
- **절세계좌는 buy-and-hold.** 리밸런싱 블록이 `taxBalances`를 건드리지 않는다. 절세계좌 target
  weight를 만들지 않으며, 현재 보유 비중을 영구 target으로 쓰지 않는다.
- **같은 종목은 instrument 하나로 merge**되어 같은 충격을 받되 **잔고는 계좌별로 분리**된다.
- **절세 전용 종목은 weight 0이지만 universe에서 빼지 않는다** — 상관행렬·난수 소비에 정상 참여한다.
  따라서 절세 전용 종목이 생기면 `n`이 커져 **일반계좌 결과도 달라진다**(PM 승인 사항, `Case B` 테스트가
  실제 값으로 고정). 절세계좌 자산·납입이 전혀 없는 사용자는 기존과 완전히 동일하다.
- **연납 타이밍**은 deterministic `computeFutureValueAnnual`의 "매년 초 1회 납입" 의미대로 m=1,13,25…
- 미배분 잔여분은 기존 `TAX_ADVANTAGED_RISK_SHARE` 규칙 그대로. 부동산·'공동' 자산은 계속 제외.
- **GBM·σ·상관행렬·Cholesky·Return Key·SoT는 한 줄도 바꾸지 않았다.**

### 구현 중 발견해 고친 실제 결함 (다시 만들지 말 것)
절세계좌 항목의 무위험(σ=0) 판정을 어댑터와 시계열 빌더가 **각자 이름으로 카테고리를 추정**하고
있었다. 그래서 이름에 단서가 없는 채권 자산(사용자가 category를 '채권'으로 직접 지정한 자산)이
위험자산으로 잘못 분류돼 가격 이력을 요구했고 **MC 실행 자체가 막혔다**(`e2e/64` I가 실제로 잡아냄).
수정: 판정을 `buildTaxAdvantagedMonteCarloInputs`에서 **한 번만** 내려 `entry.riskFree`로 공유한다.
티커가 있으면 일반계좌와 똑같이 항상 실측 가격 이력을 쓰고, 티커가 없을 때만 `state.assets`의
category(SoT)를 신뢰한다. `test/mc-adapter-account-scope.test.js` 8-c가 이 정책을 고정한다.

### 사용자 노출 문구 변경 1건
`js/21 explainAccumulationScopeAlwaysOn()`이 "절세계좌·부동산·공동 자산은 계산에서 제외됩니다"라고
말하고 있었는데, 절세계좌가 별도 범위로 계산되면서 **사실이 아니게 되어** 고쳤다. 이 문구를 인용하던
`e2e/64` 1줄과 `test/safety-layer.test.js` 검증도 함께 갱신했다(약화가 아니라, 옛 문장이 남아 있으면
실패하도록 조건을 추가했다). PM 승인 완료.

### 새 테스트 인프라
`test/mc-adapter-sandbox.js` — `test/risk-sandbox.js`와 같은 vm 샌드박스 방식으로 js/16 어댑터를
production export 추가 없이 테스트한다(네트워크 차단, 가격 이력은 fixture 주입).
**주의**: vm 컨텍스트의 배열은 realm이 달라 `assert.deepStrictEqual`이 실패한다 — `Array.from()`으로
복사해서 비교해야 한다(테스트 파일의 `arr()` 헬퍼).

### 검증 결과 (최종 working tree 기준 재실행)
```
ESLint 0 / Unit 274-274 / E2E 686-686 / General-only golden 39-39
Data Guard PASS / Release Guard PASS (v227)
```

### 커밋 상태
- **코드 커밋: `e783568` (amend 후 최종 hash)** — 이전 hash `3c69453`은 커밋 메시지 첫 줄에 `@`가
  잘못 들어가 amend했다. **`3c69453`은 최종 hash가 아니다.** 파일/patch/tree hash는 amend 전후 동일함을
  확인했다. (원인: Bash 도구에서 PowerShell heredoc 문법 `@'...'@`를 썼다 — 다음엔 `-F 파일`을 쓸 것)
- **push 하지 않았다. deploy 하지 않았다.**
- `.claude/launch.json`은 이번에도 커밋에 넣지 않았다(계속 working tree에 modified로 남아 있다).

### Deferred
- **FUTURE-P1-BL-01 — `runAnnualPreviewMC` taxScope 미지원 / Non-blocking.** preview mode는 production
  경로에 없다(`startMonteCarloRun`의 유일한 호출부인 js/19가 `mode: 'official'` 고정, 저장소 전체에
  preview 호출부 없음). 사용자 영향 0이라 수정하지 않았다. 체크리스트 §7-2에 기록됨.

### 다음 단계
**FUTURE-P1 UI/UX restructuring** — 별도 PM 지시 후 착수한다. 방향: MC를 미래예측 주 결과로 승격,
deterministic hero 후순위화(계산 자체는 삭제하지 않고 하단 참고 문구로 유지), 5/10/15/20년 ×
P10~P90 × 세 계좌 범위 노출, 목표확률은 보조 정보, percentile ≠ probability 명확화, P50을
"예상/보장금액"처럼 표현하지 않기, Mobile/Dark First 375px. **계산 계층은 Phase 2-C 상태를 기준선으로
고정하고 UI만 그 위에 올린다 — UI를 바꾸면서 계산을 동시에 손대지 않는다.**

---

## 최근 세션 요약 (2026-09-09) — 🚀 **V1.2-B 종료 + V1.3 BL-19/P1-1 릴리즈** (v222 → **v226**)

PM 주도 거버넌스 세션. 한 세션에서 v223~v226까지 4번 릴리즈했다. **전부 push 완료.**

**릴리즈 순서와 커밋**
| 버전 | 내용 | 커밋 |
|---|---|---|
| v223 | BL-17 category confirmation (`categorySource` 상태 모델 + Cloud merge pair 보호) | `2a95daa` |
| v224 | **BL-17 persistence hotfix** — `persistAssets()` 저장 목록에 `categorySource`가 빠져 새로고침마다 사용자 확정이 legacy로 되돌아가던 결함 | `da1948e` |
| v225 | BL-18 — Cloud merge 후 `syncAssetsFromTransactions({auto:true})` 재동기화 | `18c0295` |
| **v226** | **BL-19 + P1-1** (이번 릴리즈) | `b289b8a` / 체크리스트 `3ae1c42` |

**v226에서 한 일 (둘 다 "안내 강화"이고 계산은 무변경)**
- **BL-19**(js/08): 자산/거래 불일치 경고가 "다르다"고만 말하던 것을, `assessPositionConsistency()`가 **이미 반환하고 있던** `ledgerQuantity`/`ledgerBuyPrice`를 현재 자산값과 나란히 보여주고 확인할 화면(거래내역 탭)을 문장으로 안내하도록 강화. **판정 함수 무변경**, 내부 상태코드(`LEDGER_UNKNOWN` 등) 비노출, **버튼/링크 추가 안 함**(e2e/52 F-UI의 `button/a = 0` 계약 유지 — PM이 이동 버튼안을 명시적으로 제외).
- **P1-1**(js/10): 종합 위험점수 범위 고지. ⚠️ **감사 정정** — 메인 RISK 카드에는 `#riskScopeNote`(index.html + `updateRealEstateGuidanceText`, js/03)로 **이미 고지가 있었다**(e2e/40 "5"가 고정 중). 실제 누락 지점은 **`riskAlertModal`(위험 경고 팝업)** 하나뿐이었고 거기에만 한 줄 추가했다. `RISK_ELIGIBLE_CATEGORIES`/산식/Universe 무변경.
- 신규 테스트: `e2e/71`(BL-19, 6건) · `e2e/72`(P1-1, 6건). 둘 다 **문자열 존재가 아니라 실제 함수 반환값과 화면 숫자가 일치하는지** 검사한다.

**Bond Domain READ-ONLY Audit (코드 변경 0건)** — 결과는 체크리스트 §9-1/§9-2에 기록.
- 신규 P0/P1 **구현 버그 없음**. 남은 쟁점은 전부 정책/모델 정의 문제라 `BOND-DEF-01~05` backlog로만 남겼다.
- 알아둘 사실: 개별채권(티커 없음)은 `NON_TRADABLE_CATEGORIES`라 시세조회에서 빠지고 `currentPrice`가 **사용자 입력값 그대로 유지**된다. 채권 ETF는 가격/변동성/Risk는 ETF 경로지만 **Return Assumption에서는 `resolveAssetCharacter`가 채권 성격을 따로 인식**한다(감사 1차 보고의 "일반 ETF와 완전 동일" 서술은 정정됨). 개별채권 σ=0은 `isRiskFree`(js/16)의 **의도된 모델링**이며 "데이터 부족"과는 코드상 분리돼 있다(Phase 3-5 B1).

**🔚 V1.3 CLOSED (PM 최종 결정)** — BL-19(v226) + P1-1(v226) 릴리즈로 종료. Bond는 Decision Gate까지 마치고 **production code 변경 0건**으로 닫았다. BOND-DEF-01/02는 BACKLOG 유지, 03은 POLICY/MODEL BACKLOG, 04·05는 현행 유지(체크리스트 §9-3). **BOND-DEF-02(직접 입력 채권 currentPrice 자동 갱신 안 됨 안내)는 소규모 UX 개선 후보일 뿐이며 P1로 승격하지 않는다** — 다음 세션이 이걸 "해야 할 일"로 오해하지 말 것.

**📐 RET-02 확정 (V1.3 CLOSED 이후, 코드 변경 0건)** — Return Key 정기 검토 거버넌스를 체크리스트 **§8-1~8-3**에 문서로 확정했다. 핵심: **"검토"와 "변경"은 별개**이고 "변경하지 않음"도 정상적인 검토 결과다 · 반기 검토가 **user override를 자동 변경할 수 없다** · 역사적 수익률/단일 기관 전망/다기관 평균으로 **자동 변경 금지** · 근거 부족(KOSDAQ·BOND·부동산 등)은 "즉시 수정"이 아니라 RET-03 대상 · 검토 이력은 **§8-2 표로만** 관리하고 코드 구조를 만들지 않는다(`CMA_SOURCE_METADATA.asOfDate`는 외부 자료 기준일이지 우리 검토일이 아니다).

**📊 RET-03 확정 (2026-09-09, 코드 변경 0건 · Return Key 숫자 변경 0건)** — 전체 Key 감사 후 PM이 **전부 현행 유지**로 결정했다(체크리스트 **§8-4**). KOSPI 5/7/11 · KOSDAQ(KOSPI 상속) · BOND 3.5/4.0/5.5 · 부동산 3/5.5/8 · US Equity 4.1/5.1/6.0 · 개별주식 anchor(alpha NO-GO) · CASH 0/0/0 · Mixed Asset 전부 유지. legacy Key(KOSPI·KOSDAQ·BOND·부동산)는 **근거 확보 전 동결**이며 RET-02 반기 검토에서 근거 확보를 계속 시도한다.
- **핵심 PM 판단**: *"근거가 부족하다" ≠ "임의로 보수적인 숫자를 만들어야 한다"* — 특히 **KOSPI Bull 11%를 임의로 낮추지 않는다**(대체 근거가 없으므로). 민감도가 크다는 사실은 기록만 남긴다.
- 감사 중 확인: 한국 주식 CMA는 **4번째 조사에서도 확보 실패**(한국투자신탁운용 2026 LTCMA 발표됐으나 수치 비공개). US equity는 다기관 종합(Morningstar 2026, 5.2%)과 앱 normal 실효값(≈5.22%)이 사실상 일치 → 단일 source(Vanguard) 유지가 타당.
- **legacy 값 미변환 주의**: 앱 저장값은 APR(월복리)이라 KOSPI 저장 7.0은 실효 7.229%로 동작한다(PM이 현행 의미로 확정한 사안).

**다음 작업 우선순위(PM 확정)**: ① RET-02(완료) → ② RET-03(완료) → ③ **FUTURE-P1(Monte Carlo 중심 미래예측 구조 개편 — 진입 승인됨, 다음 단계)** → ④ BOND-P1 → ⑤ FX-P1 → ⑥ UX-P1.

**⚠️ 다음 세션이 반드시 알아야 할 것**
1. **Bond 구현을 임의로 시작하지 말 것.** audit·Decision Gate가 끝났다는 것이 구현 승인이 아니다 — V1.3은 CLOSED이고 다음 단계는 PM이 별도로 정한다. RET-02 확정 역시 RET-03의 값 변경을 승인한 것이 아니다.
2. `.claude/launch.json`은 이 PC의 로컬 변경이라 **계속 커밋 대상이 아니다**(unstaged로 남겨둔다).
3. `e2e/06-mc-run-cancel`(MC 워커 시작 타이밍)과 `e2e/31-phase25-mobile`(뷰포트 렌더링)은 **전체 스위트에서 간헐적으로 1건 실패**하는 기존 flaky다. 격리 재실행·전체 재실행에서 모두 통과함을 확인했으니, 이 둘이 뜨면 먼저 재실행해 flaky인지 구분할 것.
4. 미결로 남은 이론적 이슈: "같은 id가 기기마다 다른 `positionSource`를 가질 수 있는가"(실제 발생 가능성 미확정).

**최종 상태**: Unit 249/249 · E2E 683/683 · ESLint 0 · Data Guard PASS · Release Guard PASS · production v226 smoke PASS.

---

## 최근 세션 요약 — 🚀 **V1.1 Phase 1~5 Release Candidate** (v220 → v221)

**릴리스 커밋** (인계 갱신과 같은 commit에 포함 — 진행 상황은 아래 상태표 참고)
**SW v220 → v221.**

> **push는 아직 하지 않았다.** 이 세션은 Phase 4·5 코드 커밋 + 이번 release metadata 커밋까지만
> 만들고 PM의 별도 push 승인을 기다리는 중이다. 다음 세션이 이 상태를 그대로 이어받는다면,
> `git status`/`git log`로 실제 push 여부를 다시 확인할 것 — 이 문서만 믿지 말 것.

### V1.1 Scope Lock — Phase 1~5 완료 상태

| Phase | 대상 | 상태 | 파일 | commit |
|---|---|---|---|---|
| 1 | BL-7a/13/15/16 (sync/restore가 사용자 입력값을 지우는 문제) | 완료 | `js/12` | `bae1658` |
| 2 | T-1/T-2 (MC 원금 ↔ 목표 비중 모집단 불일치) + Safety 범위 안내 | 완료 | `js/05`, `js/21` | `67d9787` |
| 3 | BL-11 (70:30 fallback 성격 조사) | **CASE D — 의도된 안전장치, 변경 없이 종결** | - | - |
| 4 | BL-14 (KRW/USD 현금 고아정리 통화 비대칭) | 완료 | `js/06` | `4a0937d` |
| 5 | BL-19 (legacy 불일치 경고 correction path 조사) | **CASE A — 기존 정책대로 정상, 변경 없이 종결** | - | - |
| 5 | BL-8 (manual 자산이 거래 매칭 때문에 수정/삭제 UI가 막히던 문제) | 완료 | `js/08` | `611856f` |

**Release Candidate 판정**: Phase 1~5 코드 전체가 정책·SoT·계산·보안·Scope Lock 대조에서 blocker 없이 통과. 이번 세션에서 `js/05·06·08·12`가 v220 릴리스 이후 각기 다른 시점에 바뀐 채 CACHE_NAME이 그대로였던 것(Release Guard가 지적한 상태 — Phase 1·2는 이미 origin/main에 push되어 있었으나 SW 미갱신으로 기존 사용자에게 전달 안 됨)을 이번 v221 릴리스 하나로 묶어 해소한다.

### 다음 단계
1. 이번 release metadata commit에 대한 PM 최종 승인.
2. `git push` — Phase 4/5 코드 commit과 이번 release metadata commit을 한 번에 push (별도 push 승인 필요).
3. push 후 GitHub Pages 배포 확인, Release Guard 재확인.
4. V1.2 이하 backlog는 이 릴리스와 무관하게 별도 Phase로 진행.

---

## 최근 세션 요약 — 🔒 **S-01 보안사고 종결** + 🚀 **v220 릴리스**

> ## ⚠ History Rewrite Boundary — 이 문서를 읽는 모든 세션이 먼저 알아야 할 것
>
> **2026-09-08, S-01 보안 대응으로 이 저장소의 Git history를 재작성했다.**
>
> | | |
> |---|---|
> | **Old HEAD (rewrite 이전)** | `b7898f7f806b2537e37251dd9236ec574ba7e197` |
> | **Rewritten HEAD (경계점)** | `ff0ba0143871878dac08e122a994d38bf0d3b314` |
> | 커밋 수 | 280 → **278** (제거 대상 파일만 담고 있던 빈 커밋 2개 prune) |
> | 재작성된 커밋 | **280개 전부** (해시 전량 변경) |
>
> **이 문서의 `ff0ba01` 이전 시점 기록에 적힌 commit hash는 전부 무효다.**
> 조회하려 하지 말고 **당시의 역사적 기록(historical reference)으로만 읽는다.**
> 커밋 메시지·날짜·변경 내용 서술은 그대로 유효하므로 이력 추적에는 문제가 없다.
> (PM 확정 A+C 방식 — 76개 해시/101회 등장을 새 해시로 일괄 치환하지 않는다.)
>
> **rewrite 이후 문서에서는 새 해시를 사용한다.**

**릴리스 커밋** `052b00a` "release: bump service worker to v220"
**인계 갱신** (이 커밋). **SW v219 → v220.**

---

### 🔒 S-01 보안사고 종결 기록

**사고**: 실제 개인 금융정보가 담긴 엑셀 파일 1개(`자산관리_표준템플릿.xlsx`)가 2026-07-29에
저장소에 커밋되어 **GitHub Pages로 약 1시간 22분 공개 배포**됐다. 53분 뒤 삭제 커밋이 있었으나
git 특성상 과거 커밋의 객체는 그대로 남아 있었다.

**대응**: P-1 — `git-filter-repo` history rewrite + force push (2026-09-08)

#### 노출 확정 정보 (카테고리만 기록 — 실제 값은 어떤 문서에도 남기지 않는다)

| 구분 | 판정 |
|---|---|
| **개인 실명** | **노출 확정** — 엑셀 `docProps/core.xml`의 `lastModifiedBy` 메타데이터 |
| **보유 종목 구성** | 노출 확정 |
| **보유 수량** | 노출 확정 |
| **매수단가** | 노출 확정 |
| **계좌 구조(계좌구분)** | 노출 확정 |
| **국내/해외 · 통화 구분** | 노출 확정 |
| 평가금액 | 컬럼 자체는 없었으나 **수량 × 매수단가로 자산규모 추정 가능** |
| 소유자 컬럼 | 역할 라벨 2종 — **실명 아님**(해시 대조로 확인) |

#### 노출되지 않은 것으로 확인된 정보

회사/부서/팀/직급 · 전화번호 · 이메일 · 주민등록번호 · 생년월일 · 주소 ·
**계좌번호** · 은행/증권사명 · 로그인 ID · 비밀번호 · PIN · OTP · 인증서 정보 ·
API key/secret · access/refresh token · 거래내역(매수/매도 이력)

> 근거: ZIP 전체 XML 정규식 10종 + 키워드 28종 전수 스캔, 패턴 적중분 **전건 문맥 확인**
> (전부 Office revision GUID 또는 매수단가 소수부였다). 숨김 시트/행/열 0, 외부링크·주석·
> custom property 0. `Company`/`Manager` 태그 부재.
>
> ⚠ **현재 작업용 엑셀에는 회사/부서/직급이 `lastModifiedBy`에 들어 있다.** 문제 파일에는 그
> 부분이 구조적으로 없었다 — **"현재 파일에 있다 = 노출됐다"로 연결하지 않았다.**

#### 위험 평가

| 구분 | 판정 |
|---|---|
| **직접 자산 이동 가능성** | **확인되지 않음** — 로그인/주문/출금에 쓸 인증정보가 파일에 없었다 |
| **2차 공격 가능성** | **중간** — 실명 + 구체적 포트폴리오 조합은 표적형 피싱에 유효하다. 다만 연락처가 함께 노출되지 않아 공격자가 피해자에게 도달할 경로는 이 파일만으로 확보되지 않는다 |
| **개인정보 노출 심각도** | **높음** — 실명 + 재산 상태는 **회전·무효화가 불가능**하다 |

**"해킹 불가능"이라고 단정하지 않는다.** 파일 안에 인증수단이 없음을 확인했을 뿐이며,
**제3자의 과거 다운로드/복제 여부는 확인할 수 없다.**

#### GitHub Support 결정 (PM 확정)

> **GitHub Support를 통한 서버측 cached view / unreachable object 정리 요청은
> 사용자 통제 범위 내 대응으로 판단하여 실시하지 않았다.
> 제3자의 과거 접근/복제 여부는 확인할 수 없다.**

⚠ **"서버측 잔존 객체가 존재하지 않는다"는 뜻이 아니다.** force push 직후 실측에서 old commit
SHA가 GitHub API로 여전히 조회됐다(GitHub 공식 문서가 예고한 상태). 이 상태가 언제 해소되는지는
확인할 수 없다.

#### rewrite 결과 (실측)

```
대상 파일        : 자산관리_표준템플릿.xlsx (1개)
문제 blob        : 2c5b6ade2a9c85dbd9b2cc35aebfe087fc5595de (10,797 bytes)
도구             : git-filter-repo 2.47.0 (--sensitive-data-removal)
force push       : refs/heads/main 1개만 (--mirror 미사용)

대상 파일 history : 0건
문제 blob        : unreachable
현재 main        : 대상 파일 0건
Pages            : 대상 파일 HTTP 404 / 사이트 200
git fsck         : 오류 0건

★ HEAD tree SHA  : 4fa322b2df11b0bb46dd1413a1ed40f06aefc6b6 — rewrite 전후 완전 동일
   = 현재 코드·데이터가 한 바이트도 바뀌지 않았다는 증명
★ 277 커밋의 tree SHA 동일 / tree가 바뀐 커밋 1개(대상 파일 항목만 제거) / 새 tree 0개
```

**제품 코드·계산 로직·데이터 모델 변경 0.**

#### 복구본 (폐기하지 않는다)

```
G:\jasan_security_backup\S01R        rewrite 이전 완전 복구본
                                     bare mirror · main=b7898f7 · 280 commits
                                     문제 blob 보유 · remote 0 · fsck 정상
S01R-pre-rewrite-baseline.txt        rewrite 전 기준값
S01R-post-rewrite-result.txt         rewrite 후 결과
```

⚠ **이 백업 자체가 민감 데이터다.** GitHub/원격 push 금지 · 클라우드 동기화 폴더 금지 ·
working tree 내부 보관 금지. 폐기 시점은 PM이 결정한다.

#### 재오염 방지 상태

| 항목 | 상태 |
|---|---|
| `jasan_backup_v207_2026-09-04` | **폐기 완료** (동일 origin + 문제 blob 보유 P0 경로였다) |
| mirror backup | remote 0개 — push 경로 없음 |
| GitHub origin 보유 clone | **1개** (작업 clone `G:\dragon_클로드\jasan`)뿐 |
| 회사 PC | 프로젝트 자료 삭제 완료 / 향후 Git 작업환경으로 쓰지 않는다. 회사에서는 **집 PC에 원격 접속**해 작업 |
| `Update ticker master` | rewrite 중 Disable → **검증 후 재활성화 완료** |
| **예방 장치** | `.gitignore` 강화 + **Data Guard**(`npm run data-guard`, 12/12 테스트, 한글 경로 우회 차단) — 이 사고 직후 구축돼 작동 중 |

⚠ **이번 사고의 유입 경로는 `"Add files via upload"` — GitHub 웹 UI 직접 업로드였다.**
웹 UI 업로드는 `.gitignore`·pre-commit hook·Data Guard(커밋 직전 로컬 검사)를 **전부 우회한다.**
**실제 자산 파일을 GitHub 웹 UI로 올리지 않는다**는 운영 규칙이 가장 실효성 있는 방지책이다.

---

### 🚀 v220 릴리스

**v219 → v220.** 이번 릴리스는 **기능 추가가 아니라** 그동안 쌓인 positionSource 관련 수정
세 건을 사용자에게 전달하는 것이다.

| 실려 나가는 수정 | 파일 |
|---|---|
| **BL-12** 거래 삭제의 고아 정리가 `manual` 자산을 0으로 지움 (실측 100 → 0) | `js/06-transactions.js` |
| **S-1 D-3** 부팅 자동 재계산이 legacy 자산을 거래원장 값으로 덮어씀 (실측 150 → 70, 경고 없음) | `js/06`, `js/14-settings-boot.js` |
| **S-1b** legacy 불일치를 `LEDGER_UNKNOWN`으로 알림 (기존 경고 슬롯 재사용, 새 UI 0) | `js/06-transactions.js` |

**릴리스 커밋 변경 파일: `sw.js`(CACHE_NAME) · `index.html`(appVersionLabel) 두 개뿐.**
앱 코드는 이번 커밋에서 손대지 않았다.

**검증**
```
Unit          205/205 PASS
E2E           594/594 PASS  (전체 1회)
ESLint          0 errors
Data Guard      PASS  (추적 116개 - 사용자 데이터 없음)
Release Guard   PASS
Worker/API      0     (DNS 격리)
```

**`Update ticker master` 재활성화 검증 (수동 트리거 1회)**
```
run              : 34178610274 · workflow_dispatch · success
자동 commit      : 410b803 "chore: update ticker master data (2026-09-08)"
변경 파일        : data/ticker-master.json 1개뿐
부모 커밋        : ff0ba01 (rewritten HEAD) — rewritten history 위에 정상 적재
대상 파일 history : 0건 (실행 후에도)
문제 blob        : 재등장 없음
→ 자동화가 rewrite된 history를 되돌리지 않음을 실측 확인
```

---

### 다음 단계

1. **V1.1 Scope Lock** ← 다음
2. V1.1 개발
3. backlog(PM 개별 승인 시에만): S-1b 후속 · BL-7/7a · BL-8 · BL-13~BL-19 · B-3 · T-1/T-2 · BL-1 · BL-9/10/11

---

## 최근 세션 요약 — V1.1 **S-1b 완료** (legacy 불일치 진단 `LEDGER_UNKNOWN`) **v219 유지**

> ## ⚠ 다음 단계는 **Security Remediation Plan**이다
>
> **Security S-01 — 실제 사용자 자산 데이터 공개 노출 사고**가 PM에 의해 확정됐다.
> 이 대응은 **S-1b와 완전히 별도 트랙**이며, 아래 S-1b 내용과 혼동하지 않는다.
> 새 세션은 이 인계장을 읽은 뒤 **Security Remediation Plan을 먼저 확인**하고,
> PM 지시 없이 임의로 remediation을 실행하지 않는다.

> **상태 구분 — 반드시 지킬 것**
>
> | 항목 | 현재 |
> |---|---|
> | S-1b 코드 구현 | **완료** |
> | S-1b commit / push | **완료** (`19be0c2`) |
> | **SW v220 release** | **미실시 — v219 그대로** |
>
> **"S-1b 구현 완료"와 "SW v220 release 완료"는 다른 것이다.**
> 현재 S-1 D-3 + S-1b 코드는 저장소에는 있지만 **v219 APP_SHELL에는 들어있지 않다.**
> 그래서 Release Guard가 FAIL하는 것이 **정상**이며, v220 release는 **PM 승인 대기 중**이다.

**코드 커밋** `19be0c2db110bf58c76d3744a639b048b27a9cb5`
"fix: flag unmarked assets whose holdings disagree with the ledger"
**인계 갱신** (이 커밋). **SW bump 없음 — v219 유지.**

### S-1 D-3과의 관계 (이것이 S-1b의 존재 이유다)

S-1 D-3이 부팅 자동 재계산으로부터 legacy 자산을 보호하면서 **부작용으로 사각지대가 생겼다.**

- **예전**: 부팅이 (잘못된 방식으로나마) legacy 자산을 거래원장 값에 맞춰버려 불일치가 남지 않았다.
- **D-3 이후**: 자산 마스터 값이 그대로 유지된다 — 옳은 동작이지만, **불일치가 영구히 살아있는데
  아무도 알려주지 않는다.** `assessPositionConsistency`가 legacy를 판정 대상에서 아예 뺐기 때문이다.

**S-1b는 그 사각지대만 메운다.** D-3의 논리적 마무리이며, D-3 없이는 의미가 없고 D-3만으로는 불완전하다.

### 확정 정의

**legacy = `positionSource === undefined`** — 이것 하나뿐이다.
`sanitizePositionSource`(js/01:793)가 `null`·빈 문자열·`'legacy'`·기타 값을 전부 `undefined`로 접으므로
**동일 의미의 다른 값은 존재하지 않는다.**

**`LEDGER_UNKNOWN` 발동 조건 — 두 가지가 모두 참일 때만**

1. 매칭되는 거래(ledger position)가 **실제로 존재**하고,
2. `quantity` **또는** `buyPrice`가 불일치 (`positionValuesDiffer`, 기존 허용오차 그대로)

**"legacy라서" 경고하지 않는다.** 거래가 없거나(부동산·현금·자산 화면에서 직접 등록한 종목은
거래가 없는 게 정상이다) 값이 맞으면 예전 그대로 조용하다 — 실측으로 legacy 자산 6건 전부
값 일치 시 **경고 0건**을 확인했다.

### ⚠ `buyRate`는 비교하지 않는다 (되돌리지 말 것)

나중에 "환율도 비교해야 하지 않나" 싶어지면 **이 문단을 먼저 읽는다. 실측 근거가 두 개 있다.**

1. **원화 자산 전량 오탐** — `pos.avgRate`는 KRW 포지션에서도 **`1`을 반환**한다. 자산의 `buyRate`는
   `undefined`(→`num()`으로 0)라 통화 가드 없이 비교하면 **모든 원화 자산이 상시 불일치**가 된다.
2. **legacy USD 자산 오탐** — `buyRate`는 Phase 53에서 생긴 필드다. **그 이전에 만들어진 USD 자산은
   값이 아예 없어**, 수량·취득가가 완벽히 같아도 그 값이 없다는 이유만으로 전부 경고가 뜬다.

`MANUAL_WITH_TX`도 `buyRate`를 비교하지 않으므로, 빼두면 **두 판정이 완전히 대칭**이다.
비교 대상은 `quantity`·`buyPrice` **두 개뿐**이고, `currentPrice`·`category`·`role`·
`rateMatchOverride`·`owner`·`accountType`은 자산 마스터 단독 소유라 애초에 비교 대상이 아니다.

### 하지 않는 것

- **자동 수정 0** — 값을 거래원장에 맞춰주지 않는다
- **자동 승격 0** — legacy는 끝까지 UNKNOWN으로 남는다
- **`positionSource` 쓰기 0** — 진단은 읽기만 한다(diff에 쓰기 라인이 없다)
- **자동 해결 버튼 0** — 어느 쪽이 맞는지는 사용자만 안다

### UI — 새로 만든 것이 없다

기존 **`#assetDetailPositionNotice`**(자산 상세 모달)를 그대로 쓴다.
`renderAssetDetailPositionNotice`(js/08:207)가 이미 `POSITION_CONSISTENCY` 밖의 status
(`OWNER_UNASSIGNED`)까지 렌더하고 있어 **js/08도 index.html도 손대지 않았다.**

문구: `거래내역과 자산 정보가 다릅니다. 이 자산은 자산관리 화면과 거래내역 중 어느 쪽 값이 맞는지 확인이 필요합니다.`

⚠ **한계(알고 둔 것)**: 이 슬롯은 **자산 상세 모달을 열어야만 보인다.** 목록·대시보드에 집계 표시가
없으므로 사용자가 그 자산을 직접 열지 않으면 차이를 모른다. `MANUAL_WITH_TX`도 같은 조건이며,
"새 카드/탭/배지 금지" 지시와 상충하지 않는 유일한 위치라 그대로 두었다.

### 변경 파일 (정확히 3개)

| 파일 | 변경 |
|---|---|
| `js/06-transactions.js` | `LEDGER_UNKNOWN` 키 1 · 문구 1줄 · `assessPositionConsistency` legacy 분기 · 블록 주석 |
| `e2e/62-s1b-ledger-unknown-diagnosis.spec.js` | **신규** 17건 |
| `e2e/52-phase50-position-sot.spec.js` | F-2의 구정책 단언 1건 갱신 (아래) |

`index.html` · `js/08` · `js/14` · `sw.js` 미변경. `js/06`의 diff 5개 hunk가 전부 진단 블록
(305~351행) 안에 있고 `syncAssetsFromTransactions`는 한 글자도 바뀌지 않았다.

**`e2e/52` F-2를 고친 이유** — `judge('legacy(거래있음)', quantity:1, [40주 거래])` → `OK` 단언이 있었고
주석이 *"legacy는 원천을 모르므로 아예 판정하지 않는다 - 거래가 있든 없든"*이었다. **이번 승인이
정확히 그 정책을 바꾼 것**이므로 기능 회귀가 아니라 낡은 단언이다. 그 케이스를
`legacy(거래있고 값 일치)`로 바꿔 "정상 상태는 조용하다"는 원래 취지를 유지했고(케이스 수·`OK`
단언 그대로 — 약화시키지 않았다), 불일치 판정은 `e2e/62`가 전담한다.

### 검증 결과

```
S-1b E2E (신규)    17/17  PASS
관련 E2E          122/122 PASS   (48·49·51·52·53·54·55·56·58·59·60·61·smoke)
Unit              205/205 PASS
ESLint              0 errors
Data Guard          PASS
Production Worker/API  0
외부 가격 API           0        (DNS 격리, e2e/49 PASS)
사용자 데이터 변경        0        (전부 fixture)
Release Guard       FAIL — 정상 (js/06 + js/14가 v219 APP_SHELL 밖)
SW                  v219 유지
```

**계산 invariant**: 진단 5회 연속 호출 후 `state.assets`/`state.transactions`가 **byte-level JSON
불변**임을 e2e/62 시나리오 G가 고정한다. Projection/MC/Risk/Safety 계산 영향 0
(e2e/52 L-2 "동기화 전후 동일" PASS).

**D-3 불변조건 6개 전부 유지** — legacy 자동 승격 0 · `positionSource` 쓰기 0 ·
`{auto:true}`는 `bootApp`만 · 거래 저장/삭제/엑셀 3경로 기존 동작 · BL-12 manual 보호 · 원화 현금 가드.

### S-1b에서 새로 기록한 backlog

- **BL-18** — `ledger` 자산은 `assessPositionConsistency`에서 **값 불일치를 비교하지 않는다**
  (거래 존재 여부만 본다). 부팅 sync가 곧 맞춰주므로 실害는 없으나 `manual`/`legacy`와 판정 기준이
  비대칭이다. **이번에 의도적으로 확대하지 않았다.**
- **BL-19** — legacy 자산은 `isTransactionTracked`가 true라 자산 상세의 **[수정]/[삭제] 버튼이
  숨겨진다.** 즉 `LEDGER_UNKNOWN` 경고를 봐도 **그 화면에서 고칠 수는 없고**, 엑셀 재업로드나
  거래 입력이 유일한 창구다. **BL-8 영역이라 건드리지 않았다.**

### 기존 backlog (그대로 유지)

BL-7 / BL-7a · BL-8 · BL-13 · BL-14 · BL-15 · BL-16 · BL-17 · B-3 · T-1/T-2 · BL-1 · BL-9/10/11

### 다음 단계

1. **Security Remediation Plan** ← **현재 최우선. S-1b와 별도 트랙.**
2. SW v220 release (S-1 D-3 + S-1b를 함께 내보낸다) — PM 승인 대기
3. 위 backlog는 PM이 개별 승인할 때만 진행한다

---

## 최근 세션 요약 — V1.1 **S-1 D-3 ✅ CLOSED** (부팅 자동 sync가 legacy를 덮어쓰지 않는다) **v219 유지**

> **상태: CLOSED (PM 판정 GO · 완료 처리).**
> 구현이 당초 승인한 D-3 정책과 정확히 일치함을 PM이 확인했다.
> **D-3 자체는 더 이상 수정하지 않는다.** 아래 정책표는 이제 변경 불가 기준이므로,
> 이 동작을 바꾸려면 반드시 새 PM 승인을 받아야 한다.

**코드 커밋** `6ef246f` "fix: stop the boot resync from overwriting unmarked assets".
**인계 갱신** `e3a9baa` + 이 커밋(CLOSED 확정 기록). **SW bump 없음 — v219 그대로다. v220 릴리스는 별도 단계다.**

### 확정된 SoT 정책 (PM 승인 · CLOSED — 이제 이 프로젝트의 상시 기준)

`positionSource`의 의미 = **"현재 보유 상태(quantity / buyPrice / buyRate)를 누가 관리하는가"를
자산 마스터가 스스로 적어 둔 사실 표식.** 나머지 필드(category·role·rateMatchOverride·currentPrice·
owner·accountType·currency·isDomestic)는 **전부 자산 마스터 단독 소유**이며 이 표식과 무관하다.

거래원장이 최종 책임을 갖는 것은 **거래 사실(날짜·건별 수량·건별 단가·수수료)뿐**이다.

**S-1 = D-3**

| 상태 | 부팅 자동 재계산 | 사용자의 명시적 거래 행동 |
|---|---|---|
| 원화 현금 | Master 승 (기존) | Master 승 (기존) |
| `manual` | Master 승 (기존) | Master 승 (기존) |
| `ledger` | Ledger 승 (기존) | Ledger 승 (기존) |
| **legacy(표식 없음)** | **Master 승 ← 이번 변경** | **Ledger 승 (기존 유지)** |

**legacy는 끝까지 UNKNOWN으로 남는다.** manual/ledger로 승격시키지 않는다 — migration 0, schema 0,
새 positionSource 저장 0.

**PM이 CLOSED 판정에서 명시적으로 확인한 불변 조건** — 앞으로 이 여섯 개를 깨는 변경은 하지 않는다.

1. legacy를 manual/ledger로 자동 승격하지 않는다.
2. `positionSource`를 새로 쓰거나 migration하지 않는다.
3. `{ auto: true }`는 `bootApp` 하나에서만 넘긴다.
4. 거래 저장 / 거래 삭제 / 거래 엑셀 업로드는 기존 동작을 유지한다.
5. BL-12의 manual 자산 보호를 유지한다.
6. 원화 현금 가드를 그대로 둔다.

### 무엇이 문제였나

`positionSource`가 없는 legacy 자산은 "누가 수량을 관리하는지 앱이 모르는" 상태인데, 지금까지는
그것을 ledger로 취급해 **부팅마다 거래원장 값으로 덮어썼다.** 그래서 사용자가 자산관리 엑셀로
현재 보유 수량을 정정해도(거래 누락을 바로잡는 공식 창구다) 다음 부팅에 조용히 되돌아갔다.

**실측(STEP A-3)**: 자산 150 + 거래 70 → 부팅 → **70/50,000**. 게다가
`assessPositionConsistency`는 legacy를 판정 대상에서 제외하므로 **진단조차 `OK`**로 떴다.

### 무엇을 고쳤나

호출부가 정확히 넷이고 성격이 깨끗하게 둘로 갈린다는 점을 이용했다.

| 호출부 | 성격 | 인자 |
|---|---|---|
| `bootApp` (js/14:186) | **자동 안전망 재계산** | **`{ auto: true }`** ← 이것만 |
| 거래 폼 저장 (js/06:939) | 사용자의 명시적 행동 | 없음 (기존 그대로) |
| 거래 삭제 (js/06:973) | 사용자의 명시적 행동 | 없음 (기존 그대로) |
| 거래 엑셀 업로드 (js/06:556) | 사용자의 명시적 행동 | 없음 (기존 그대로) |

`syncAssetsFromTransactions(opts)` 안, 기존 manual 가드 **바로 아래** 한 줄:

```js
if (asset && asset.positionSource === 'manual') return;
if (isAutoSync && asset && asset.positionSource === undefined) return;   // ← 추가
```

`asset &&` 조건 때문에 **자산이 아예 없는 포지션은 걸러지지 않는다** — 그건 기존 값을 덮어쓰는 게
아니라 거래에서 태어난 자산을 처음 만드는 안전망이라 예전 그대로 `ledger` 표식과 함께 생성된다.

새 helper 0 · 새 abstraction 0 · 기존 함수 구조 유지.

### 회귀 장치 — `e2e/61-s1-d3-legacy-boot-sot.spec.js` (신규 11건)

"부팅"은 전부 `page.reload()`로 **진짜 `bootApp()`을 태운다.**

| # | 시나리오 | 수정 전 |
|---|---|---|
| **A** | legacy 150 + 거래 100 → 부팅 → **150/90,000 유지**, ps=UNDEF, 거래 1건 유지 | **FAIL(100/80,000)** |
| B | legacy + 거래 UI 매수 추가 → 150 | PASS(대조군) |
| C | legacy + 거래 수정 → 200/70,000 | PASS(대조군) |
| D | legacy + 거래 삭제 → 0 (기존) / **manual → 100 유지(BL-12)** | PASS(대조군) |
| E | manual 150 + 거래 100 → 부팅 → 150 | PASS(대조군) |
| F | ledger 150 + 거래 100 → 부팅 → 100 | PASS(대조군) |
| G | ledger + 거래 추가 → 150 | PASS(대조군) |
| H | 원화현금 legacy → 부팅 → 유지 / 달러현금 ledger → 부팅 → 덮어씀 | PASS(대조군) |
| **I** | **[핵심] 엑셀 150 정정 → 부팅 → 150/90,000 유지**, ps=UNDEF, 거래 1건 | **FAIL(70/50,000)** |
| **J** | I 이후 거래 UI로 30주 추가 → **100** (거래원장 기준) | **FAIL** |
| K | 자산 없는 거래 → 부팅 → ledger 자산 생성 | PASS(대조군) |

**수정 전 코드로 되돌려 A·I·J가 실제로 FAIL하는 것을 확인했다** — 나머지 8건은 양쪽에서 PASS하는
진짜 대조군이다.

### 검증 결과

```
Unit          205/205 PASS
E2E           577/577 PASS   (전체 1회 실행, 신규 11건 포함)
ESLint        0 errors       (전체)
Data Guard    PASS
Release Guard FAIL — 정상. js/06·js/14가 바뀌었는데 CACHE_NAME v219 그대로다.
Worker/API    0
External API  0              (DNS 격리)
사용자 데이터  변경 0
```

### 이번 단계에서 의도적으로 **하지 않은 것**

- **진단 `LEDGER_UNKNOWN` 추가 안 함** — `assessPositionConsistency`는 손대지 않았다.
  legacy 불일치는 여전히 `OK`로 뜬다(다만 이제 값이 되돌아가지는 않는다). **다음 작업 후보 1순위.**
- BL-13(cloud merge) · BL-7(JSON append) · BL-15(JSON overwrite) · BL-8 · BL-14 · BL-16 · BL-17
- Target Portfolio · Future Projection · Tax MC · P20/P30/P40 · Worker/API · SW

### backlog 현황 (STEP A-3 감사에서 확정, 우선순위 순)

- **S-1b** legacy 불일치 진단(`LEDGER_UNKNOWN`) — 기존 한 줄 경고 영역 재사용, 새 UI 0.
  ⚠ **바로 구현하지 않는다** — PM이 진단 정책을 별도로 검토한 뒤에 진행한다.
  이번 CLOSED 판정에서 `assessPositionConsistency`와 `LEDGER_UNKNOWN`은 명시적 변경 금지 항목이었다.
- **BL-7a** JSON [추가하기]가 파일의 `manual`을 **로컬 `ledger`로 뒤집음**(`restored`가
  `positionSource`를 안 읽어 M4 carry-over가 잘못 발동). `updatedAt`은 **보존하면 안 된다**
- **BL-13** 클라우드 병합이 원격 구버전 레코드로 `manual`을 지움 → 최소안: `positionSource`가
  `undefined`일 때만 상대 값 승계(3줄). field-level merge는 하지 않는다
- **BL-15** JSON [덮어쓰기] 복원이 클라우드 병합에 되돌려짐(복원본 `updatedAt`이 항상 과거).
  기존 경고 토스트가 목표비중/자산예측만 언급하고 자산은 언급하지 않음
- **BL-16** 클라우드 병합에서 `role`·`rateMatchOverride`·`buyRate`도 함께 소실
- **BL-8** manual 자산에 거래를 넣어도 반영 안 됨 + 화면 수정 경로 없음
- **BL-14** `deleteTransaction`과 sync의 현금 가드 조건 불일치(달러 현금)
- **BL-17** `normalizeImportedAsset`이 없는 `category`를 `'주식'`으로 지어냄
- B-3 · T-1/T-2 · BL-1 · BL-9/10/11 — 이전 감사 그대로

### 참고 — 이번 감사에서 밝혀진 중요한 사실

**자산 폼 [수정]은 `positionSource`를 건드리지 않는다**(js/07:865 `{...oldAsset, ...payload}`,
payload에 그 필드 없음). 그리고 legacy + 거래가 있는 자산은 **[수정] 버튼 자체가 숨겨진다.**
→ **legacy를 manual로 만들 수 있는 앱 내 경로가 하나도 없다.** `manual`이 생기는 유일한 경로는
자산 폼으로 **신규** 자산을 만드는 것뿐이다(js/07:869). BL-8을 설계할 때 이 사실이 전제가 된다.

---

## 최근 세션 요약 — V1.1 **BL-12 단독 수정** (거래 삭제 시 manual 자산 보호) **v219 유지**

**코드 커밋** `6af2ec3` "fix: keep manual assets when deleting their last transaction".
**인계 갱신** (이 커밋). **SW bump 없음 — v219 그대로다. 릴리스는 별도 단계로 분리했다(PM 지시).**

### 무엇이 문제였나

`syncAssetsFromTransactions`에는 `positionSource === 'manual'` 자산을 거래원장이 덮어쓰지 못하게 하는
가드가 Phase 50부터 있었다. 그런데 **`deleteTransaction`의 고아(orphan) 자산 정리 분기에만 그 가드가
빠져 있었다.**

거래를 지우면 `computePositionsAndRealizedPnL()`의 positions 맵에서 그 종목 키가 통째로 사라진다.
그러면 sync가 그 자산을 아예 만나지 못하므로(= manual 가드가 실행될 기회 자체가 없다) 곧바로 고아
정리 분기로 넘어가고, 거기서 무조건 `quantity = 0`이 됐다.

**실측 재현**: manual 자산 100주 + 그 자산과 연결된 거래 1건 → 그 거래 삭제 → **자산 수량 100 → 0.**
(STEP A-2 감사 시나리오 7에서 발견)

### 무엇을 고쳤나 — 한 줄

`js/06-transactions.js` `deleteTransaction()` 고아 정리 분기(현재 ~972행):

```js
if (orphan && orphan.positionSource !== 'manual' && orphan.category !== '현금' && orphan.quantity > 0) orphan.quantity = 0;
```

`orphan.positionSource !== 'manual'` 한 조건만 추가했다. **sync에 이미 있는 가드와 같은 의미**이고,
새 헬퍼·새 추상화·새 정책 계층을 만들지 않았다.

### 무엇을 그대로 뒀나

- **ledger 자산**: 거래를 지우면 예전 그대로 0이 된다.
- **legacy 자산(표식 없음)**: 예전 그대로 0이 된다. **"거래가 있으니 ledger겠지"라고 추정하지 않는다.**
- **현금 가드**: `orphan.category !== '현금'` 그대로. ⚠ sync의 현금 가드는
  `category === '현금' && currency !== 'USD'`(원화 현금만)이라 **두 경로의 현금 가드 조건이 다르다** —
  이번 단계에서 건드리지 않았다(아래 backlog **BL-14**).
- 통화까지 보는 매칭(`assetMatchesLedgerIdentity` / `transactionIdentityKey`), 정리 순서, 거래 삭제의
  다른 모든 동작.

### 회귀 장치

**`e2e/60-bl12-delete-tx-manual-guard.spec.js`** (신규 6건)

| # | 내용 | 수정 전 |
|---|---|---|
| A | manual 자산 + 연결 거래 1건 → 거래 삭제 → 수량/취득가/대표매칭키/역할/표식 전부 유지 | **FAIL(0으로 지워짐)** |
| B | ledger 자산은 예전 그대로 0 | PASS(대조군) |
| C | legacy 자산은 예전 그대로 0, 표식도 안 생김 | PASS(대조군) |
| D | manual 달러 자산 + `buyRate` 유지 | **FAIL** |
| E | manual 달러 현금도 보호(현금 가드와 독립) | PASS(대조군) |
| F | 거래가 하나 더 남아 있으면 고아 정리 자체가 안 일어남 | PASS(대조군) |

**수정 전 코드로 되돌려 실제로 A·D가 FAIL하는 것을 확인했다** — 테스트가 이 버그를 진짜로 잡는다.

### 검증 결과

```
Unit         205/205 PASS   (npm test)
E2E           39/39  PASS   (e2e/60 신규 6 + 59 / 51 / 52 기존 33)
ESLint        0 errors      (전체)
Data Guard    PASS
Release Guard FAIL — 정상. js/06이 바뀌었는데 CACHE_NAME v219 그대로이기 때문이다.
                     SW bump은 이번 작업 범위 밖(PM 지시). 릴리스 때 v220으로 올린다.
Worker/API    0             (playwright.config.js DNS 격리)
사용자 데이터  변경 0        (테스트 fixture 안에서만)
```

### 이번 단계에서 **의도적으로 건드리지 않은 것**

S-1(legacy SoT) · BL-13(cloud merge positionSource) · BL-7(JSON append) · BL-8(MANUAL_WITH_TX edit gate) ·
Target Portfolio · Future Projection(70:30 포함) · Tax MC · P20/P30/P40 · MC preset · SW · Worker/API.

### 새 backlog

- **BL-14** `deleteTransaction`의 현금 가드(`category !== '현금'`)와 `syncAssetsFromTransactions`의 현금
  가드(`category === '현금' && currency !== 'USD'`)가 **서로 다르다.** 달러 현금 자산은 sync에서는
  거래원장으로 관리되는데 고아 정리에서는 통째로 제외된다 — 거래를 전부 지워도 달러 현금 수량이
  남는다. 어느 쪽이 맞는지는 정책 판단이라 이번에 건드리지 않았다.

### 다음 단계 (PM 승인 필요)

1. **S-1 SoT 정책 확정** — 감사 결론은 **D안**(legacy를 UNKNOWN으로 두고 자동 변환 없이 진단만).
   핵심 결정 사항: **legacy 자산을 boot sync가 계속 덮어쓸 것인가.**
2. BL-13(cloud merge가 원격 legacy로 로컬 manual을 덮어쓸 수 있음) — 실측 확인됨.
3. BL-7(JSON [추가하기]가 `positionSource`를 안 읽음) — 감사 결론은 **`positionSource`만 보존**.
4. v220 릴리스(SW bump) — 위 항목들을 묶어서 낼지, BL-12만 먼저 낼지는 PM 판단.

---

## 최근 세션 요약 — 🚀 **v218 → v219 릴리스 완료** + STEP A/B/C 감사

**릴리스 커밋** `4baf301` "release: bump service worker to v219" — push 완료.
**인계 갱신** (이 커밋). 이번 세션의 코드 수정은 직전 커밋 `4d84f39`(거래 폼·삭제 경로 identity)뿐이고,
**STEP A/B/C는 전부 READ-ONLY 감사였다.**

### ✅ v218 → v219 캐시 전환 실측 (릴리스 완료 근거)

**캐시를 삭제하거나 강제로 비우지 않았다.** 진짜 v218 릴리스 파일(`1253ce4`)로 캐시를 만든 뒤,
**캐시를 그대로 둔 채** v219를 배포하고 `reg.update()` + reload만 했다.

| | v218 사용자 (갱신 전) | 다시 연 뒤 |
|---|---|---|
| 캐시 | `…-v218` (17 → 재부팅 후 26) | **`…-v219` 하나만** (v218 제거됨) |
| 화면 버전 | v218 | **v219** |
| 캐시 안 `js/06`의 `deleteTransaction`이 헬퍼 사용 | **false** | **true** |
| 캐시 안 `js/06`의 저장 핸들러가 헬퍼 사용 | **false** | **true** |
| 캐시 안 `index.html` | 218 | **219** |
| **자산·거래·목표비중·수익률설정·환율·positionSource** | — | **전 필드 동일(스냅샷 일치)** |

전환 후 실제로 달러 거래를 지워 **원화 자산 수량이 100으로 유지**되는 것도 확인했다.
**Release Guard PASS** · `npm test` 205/205 · 전체 e2e **560/560** · ESLint 0 · Data Guard PASS ·
**non-CDN 외부 응답 0건**.

> ⚠ **다음에 APP_SHELL(index.html · js/01~14)을 고치면 릴리스 때 CACHE_NAME과 appVersionLabel을
> 함께 올려야 한다.** `npm run release-guard`가 잊었을 때 알려준다.

---

### 📌 STEP A — Asset Master / Transaction / Excel / JSON SoT 감사

**identity 규칙이 모든 소비처에서 일관됨을 최종 확인했다.**
```
포지션 키    신랑__일반계좌__005930.KS      (티커 → 통화 없음)
             신랑__일반계좌__실물채권__KRW   (무티커 → 통화 포함)
assetMergeKey 신랑|일반계좌|005930.KS        (티커)
              신랑|일반계좌|현금|예수금|USD|국내  (무티커 → 통화·지역 포함)
```
**자산↔거래 매칭 인라인 패턴은 저장소에 0건이다.** 앞으로는 반드시
`assetMatchesLedgerIdentity` / `transactionIdentityKey`를 쓴다.

#### 🔴 S-1 / BL-7 / BL-8은 하나의 문제다 — **전부 STOP(PM 판단 필요)**

**공통 원인: `positionSource`가 "누가 수량을 관리하는가"를 정하는데, 값이 없는 `legacy` 자산이
대량으로 존재하고 앱이 그것을 `ledger`로 취급한다.**

**S-1 실측 — 사용자가 엑셀로 수량을 100/70,000으로 정정하고, 거래원장에는 70/50,000이 있을 때**

| positionSource | 부팅 후 남는 값 | 정정이 살아남는가 | 진단 | [수정]/[삭제] |
|---|---|---|---|---|
| `manual` | **100 / 70,000** | **O** | `MANUAL_WITH_TX` 경고 | **숨김** ⚠ |
| `ledger` | 70 / 50,000 | X | `OK` | 숨김 |
| **`legacy`** | **70 / 50,000** | **X** | **`OK` — 경고조차 없음** | 숨김 |

**legacy를 만드는 경로**: ① v217 이전 사용자의 기존 자산 전부 ② 엑셀 import(시트에 칸이 없음 —
M4 carry-over가 기존 자산과 매칭될 때만 구제) ③ **JSON [추가하기]**(BL-7).

**BL-7 실측** — 파일에는 `positionSource:'manual'`, `updatedAt:111111`이 담겨 있는데:

| 경로 | positionSource | updatedAt |
|---|---|---|
| 덮어쓰기 `normalizeImportedAsset` | **manual** | **111111** |
| **추가하기 `restored`(js/12:488~)** | **읽지 않음** | **읽지 않음** |
| 추가하기 + 기존 자산 있음 | manual (M4 carry-over가 구제) | **UNDEF** |
| **추가하기 + 기존 자산 없음**(다른 기기 첫 복원) | **UNDEF** | **UNDEF** |

> **이번에 고치지 않은 이유**: `positionSource`만 보면 M4 규칙("파일이 이긴다")의 누락 적용이지만,
> **`updatedAt`은 클라우드 병합(`mergeCollectionById`)의 승패를 바꾼다.** 지금은 UNDEF → 부팅 시
> `Date.now()`로 백필되어 그 기기가 항상 이긴다. 파일의 원래 시각을 읽으면 병합 결과가 달라진다.
> 또 `positionSource`가 바뀌면 **다음 부팅의 수량이 바뀔 수 있다.** 둘 다 정책 판단이다.

**BL-8 실측** — `MANUAL_WITH_TX` 자산은 경고를 보면서 **[수정]/[삭제] 버튼이 숨겨진다**
(게이팅이 `isTransactionTracked` = 현재 상태). 다만 **엑셀 재업로드로는 고칠 수 있다** —
화면에서 직접 고치는 경로만 막혀 있다. 게이팅 기준을 `positionSource`로 바꾸는 것은 기존 기능의
의미를 바꾸는 변경이라 STOP.

**판단**: BL-7을 고치면 legacy 생산이 줄지만 **이미 있는 legacy는 그대로다. S-1 정책 없이는 셋 다
완결되지 않는다.**

---

### 📌 STEP B — Target Portfolio 감사

**C-1~C-4가 한 화면에서 동시에 일관된다(실측).** 국내에 같은 이름의 원화/달러 예수금 + 국내·해외
양쪽에 같은 이름의 목표를 둔 상태에서:

| | 결과 |
|---|---|
| **C-1** 통화별 분리 | `USD/14,500,000/-3,520.41주` · `KRW/10,000,000/-3,520,408주` — 수량이 각자 통화 기준 |
| **C-2** 드릴다운 | "국내·예수금" → 국내 2건만 · "해외·예수금" → 해외 1건만 (**섞이지 않음**) |
| **C-3** 카드 | 모든 행이 `region` + `isForeign`을 갖는다 |
| **C-4** 진단 | 양쪽 다 매칭 자산이 있어 `mismatchRegion = null`(정상) |

**목표 스키마는 `{type, name|ticker, label, pct, role?}`** — currency 축도 accountType 축도 없다.
`targets[].rateMatchOverride`를 쓰는 코드 0건. `syncAssetsFromTransactions`는 `state.rebalance`를
참조하지 않는다 — **거래가 목표를 바꾸지 않는다.**

**instrument 키**: `N:국내:예수금` / `N:해외:예수금` — **region은 있고 currency·account·owner는 없다.**
household 병합은 owner별 금액 가중.

**목표가 없으면 수익률 0 · instruments 0** — **현재자산을 미래계획으로 삼는 fallback은 없다.**
정책 8("Future Projection은 미래 Target Portfolio 기반")과 코드가 일치한다.

#### B-3 판단 — **계산상 안전. 남은 것은 의미론적 선택이다.**

실행 가이드는 통화별로 완전히 분리되지만(C-1), **MC/결정론의 instrument는 `N:국내:예수금` 하나로
합쳐진다**(키에 통화 축이 없으므로). 즉 **원화 예수금과 달러 예수금이 하나의 μ/σ를 공유한다.**
현재는 둘 다 현금이라 μ=0·σ=0이어서 결과가 같지만, **채권처럼 μ가 0이 아닌 무티커 자산을 두 통화로
들면 가중평균 없이 한 쪽 성격으로 계산된다.**

목표에 통화 축을 두려면 **`state.rebalance` 스키마 변경이 필요하다 — 임의로 바꾸지 않았다.**

---

### 📌 STEP C — Future Projection 감사

**⚠ 절세계좌 결정론이 경로 A와 B를 섞어 쓴다(실측 확정)**

| 구성 | 쓰는 경로 | 실측 |
|---|---|---|
| **원금**(보유종목) | **경로 A** `getAssetProjectionRate` | ISA삼성 → `KOSPI` 7% · ISA국채 → `채권` 4% |
| **배분된 적립금** | **경로 B** `getTargetProjectionRate` | 005930.KS → 7% |
| **미배분 적립금** | 하드코딩 | `TAX_ADVANTAGED_RISK_SHARE=0.7` → KOSPI 7% : BOND 4% = 70:30 |

**결정론 결합**(일반 1천만 + ISA삼성 800만 + IRP국채 2,000만 + 부동산 5,000만):

| 관점 | 0년 | 20년 |
|---|---|---|
| 일반계좌 | 10,000,000 | 730,000,000 |
| 절세계좌 | 28,000,000 | 426,632,482 |
| 부동산 | 50,000,000 | — |
| **전체자산 뷰** | **88,000,000** | 세 배열을 연도별로 더함(js/05:3222) |
| **MC 원금** | **38,000,000** (일반+절세, 부동산 제외) | — |
| MC 가중치 basis | 10,000,000 (일반계좌만) | — |

**milestone은 결정론·MC 모두 `[5,10,15,20]`으로 동일.**
**실질 변환은 MC 전용** — 결정론(절세계좌·전체자산 표)에는 없다.

**현재자산 유지 시나리오**: `simulateNonRebalancedGroups` **없음(완전 삭제 확인)**. 잔재는
`getGroupReturnRate`(호출부 0) · `PROJECTION_GROUP_DEFAULT_RATES` · `state.projection.categoryReturns`
(읽는 계산 0건인데 저장·복원·동기화됨).

**P20/P30/P40 연결 가능성** — `P(X ≥ Pk) = 1 − k/100` 재확인(실측 0.9 / 0.75 / 0.5 / 0.2502 / 0.1002).
필요한 **P40/P30/P20은 현재 저장되지 않는다**(`p10,p25,p50,p75,p90`만). 원표본은
**`extractMilestoneStats`(js/15:297) 내부에만** 있고, `js/20`의 `applyInflationToMilestone`은
`mean,p10,p25,p50,p75,p90` **6개 필드를 하드코딩**한다 — 새 분위수를 추가하면 그 파일도 함께 고쳐야
실질 금액이 누락되지 않는다.

---

### 📌 Tax MC (T-1/T-2) — 분석만, 구현하지 않음

**현재 문제**: 절세계좌 금액은 `computeHouseholdMonteCarloPV`(js/05:3282, 부동산만 제외)로 **원금에
들어가고**, 가중치 basis(`getProjectionGroupStats`, 절세계좌 제외)에는 **들어가지 않는다.** 실측:
MC 원금 3,800만인데 instruments는 일반계좌 목표뿐 → **절세계좌 2,800만이 일반계좌 목표비중으로
재배분되고 매년 리밸런싱된다**(정책 9 위반).

**구현을 막는 두 구조적 사실**
1. **엔진이 per-iteration 샘플을 반환하지 않는다** — 결과 필드는 `mode, modelVersion, simulations,
   years, assets, milestones, finalValue, executionTime, diagnostics`뿐.
2. **RNG 스트림이 instrument 수 `n`에 의존한다** — 같은 seed·같은 μ/σ에서 `n=1 p50 = 326,696,299` vs
   `n=2 p50 = 374,527,636`. → **계좌별 독립 실행 후 simulation index 합산은 의미가 없다.**

**필요한 입력**: 절세계좌 보유종목을 instrument로 추가(경로 A 키 기준 μ) · `taxAdvantagedPlan`의
계좌별 적립(현재 MC contribution은 `getHouseholdMonthlyContributionTotal`만 읽어 **절세계좌 적립이
0원**) · 리밸런싱 대상 인덱스 분리(절세계좌는 재배분하지 않음).

**Candidate B 적합성**: 상관행렬이 **이미 계좌·소유자 경계를 넘어 asset 키(`T:`/`N:`/`C:`) 기준**이라
같은 기초자산은 자동으로 같은 shock을 공유한다. 후보 B(가구 전체 하나의 MC 안에서 allocation rule만
분리)는 **엔진의 수학적 정의 4가지를 하나도 건드리지 않고** 가능하며, `milestoneSamples`가 이미
가구 전체 총액이라 **별도 index 합산 코드조차 필요 없다.**

---

### 📌 Backlog — 전부 손대지 않았다

| ID | 상태 | 내용 |
|---|---|---|
| **S-1** | **STOP(PM)** | `legacy` 자산의 SoT — 엑셀 정정이 부팅마다 되돌아가고 경고조차 없다 |
| **BL-7** | **STOP(PM)** | JSON [추가하기]가 `positionSource`·`updatedAt` 미독취. `updatedAt`은 클라우드 병합 승패를 바꾼다 |
| **BL-8** | **STOP(PM)** | `MANUAL_WITH_TX` 자산의 화면 수정 경로 없음(엑셀로는 가능) |
| **B-3** | **보류(PM)** | 목표 instrument 키에 통화 축 없음. 현금은 무해, μ≠0 자산에서는 문제. 스키마 변경 필요 |
| **T-1/T-2** | **다음 단계** | Tax MC. 위 분석 완료 |
| **BL-1** | 미해결 | 거래 스키마에 `isDomestic` 없음 |
| **BL-2** | 영향 없음 | `findMatchingCashAsset` — 결과가 "차단"으로 동일 |
| **BL-3** | 관찰 | `pos.currency` 마지막 덮어쓰기(현재 무해) |
| **BL-6** | 미해결 | 공동 자산이 리밸런싱 화면에 안 보임 · 현금 수량 단위 "주" |
| **BL-9** | 관찰 | namedHolding의 `isRiskFree`가 `classifyCategory('', name)`에 의존 — **이름에 따라** 위험/무위험이 갈린다 |
| **BL-10** | 관찰 | dead code 3종(`getGroupReturnRate`·`PROJECTION_GROUP_DEFAULT_RATES`·`categoryReturns`) |
| **BL-11** | 관찰 | 절세계좌 결정론이 원금은 경로 A, 적립금은 경로 B를 쓴다. 미배분분은 KOSPI:BOND 70:30 하드코딩(조정 UI 없음) |

### 현재 상태

**SW `v219`** — `CACHE_NAME`/`appVersionLabel` 모두 v219이며 Release Guard **PASS**. 이번 세션의
모든 코드 수정이 사용자에게 전달되는 상태다.

---

## 최근 세션 요약 — 야간 SoT/Target/Projection 감사 + 거래 폼·삭제 경로 identity 수정 **v218 유지**

**커밋** `4d84f39` "fix: apply ledger identity to transaction form and delete paths" — push 완료.
**인계 갱신** (이 커밋). **SW는 v218 그대로 — 이번 세션에서 bump하지 않았다.**

### ① 이번 세션에서 실제로 고친 것 — B-5의 나머지 소비처 4곳

B-5(커밋 `932c915`)에서 동기화·포지션 계산·초과매도 검증의 매칭을 고쳤지만, **같은 인라인 규칙이
거래 폼과 삭제 경로에 네 곳 더 남아 있었다.** 전부 "이 거래의 자산을 찾는다"는 같은 판정인데
통화를 보지 않아 같은 이름의 다른 통화 자산이 잡혔다.

| 위치 | 증상 | 실측 |
|---|---|---|
| **`deleteTransaction`**(js/06) | **달러 거래를 지우면 무관한 원화 자산 수량이 0으로 지워짐** | **100 → 0** ⚠ P0 |
| 동상 | 원화·달러 거래가 둘 다 있으면 `stillHasTx`가 다른 통화 거래를 보고 true → 정작 거래가 사라진 쪽이 고아로 남음 | USD 자산 50 그대로 |
| `openTransactionModal` | 달러 거래를 열면 **원화 자산의 대표매칭키·역할이 폼에 채워짐**(저장 시 옮겨 붙음) | `KOSPI/defender` 표시 |
| `transactionForm` submit | 달러 거래를 저장했는데 **원화 자산에 대표매칭키·역할이 쓰임** | 원화 자산이 대상 |
| `findAssetForTxForm` | 추천 안내가 다른 통화 자산 기준으로 나감 | 동일 규칙 |

**판정만 `assetMatchesLedgerIdentity` / `transactionIdentityKey`로 바꿨다.** 고아 정리 규칙 ·
원화현금 가드 · 신규 거래 빈칸을 "건드리지 않음"으로 해석하는 Phase 30 보호 · 티커 자산 규칙 —
**전부 그대로**다. 규칙이 아니라 **대상을 찾는 방식**만 정확해졌다.

**검증**: 신규 `e2e/59`가 수정 전 **4 failed / 1 passed**(대조군만 통과) → 수정 후 **5 passed**.
교체·복원은 `md5sum -c`로 확인했다.

> **🔒 이제 자산↔거래 매칭 인라인 패턴은 저장소에 0건이다.** 앞으로 자산이나 거래를 찾는 코드를
> 새로 쓸 때는 반드시 `assetMatchesLedgerIdentity` / `transactionIdentityKey`를 쓴다.

### ② PART A — SoT 데이터 흐름 감사 결과

**identity 규칙이 모든 소비처에서 일관됨을 확인했다.** 실측 포지션 키:
`신랑__일반계좌__005930.KS`(티커) / `신랑__일반계좌__실물채권__KRW` / `..__USD`(무티커+통화).

**JSON blob이 내보내는 자산 필드 17개**: id · ticker · owner · accountType · category · name ·
isDomestic · currency · quantity · buyPrice · currentPrice · regularMarketPrice · buyRate ·
updatedAt · rateMatchOverride · role · positionSource.

⚠ **JSON [추가하기]의 `restored` 객체만 `positionSource`와 `updatedAt`을 읽지 않는다**(js/12:488~).
덮어쓰기(`normalizeImportedAsset`)는 둘 다 읽는다. **같은 파일이 경로에 따라 다르게 복원된다.**
고치면 "파일이 이긴다"로 동작이 바뀌고 `updatedAt`은 클라우드 병합 승패를 바꾸므로 **정책 판단이
필요하다 - 이번에 고치지 않았다**(BL-7).

### ③ PART B — S-1 실측 결과 (구현하지 않음, PM 판단 대상)

Excel로 수량을 100/70,000으로 고친 뒤 거래원장(70/50,000)이 있는 상태에서 부팅:

| positionSource | 부팅 sync 후 | 진단 | 상세모달 [수정] 버튼 |
|---|---|---|---|
| `manual` | **100 / 70,000 (Excel 값 유지)** | `MANUAL_WITH_TX` 경고 | **없음** ⚠ |
| `ledger` | **70 / 50,000 (거래원장 승)** | `OK` | 없음 |
| **`legacy`(undefined)** | **70 / 50,000 (거래원장 승)** | **`OK` — 경고조차 없음** | 없음 |
| 거래 없음 | 그대로 | `OK` | 있음 |

**S-1의 실체는 `legacy`다.** `ledger`는 "수량은 거래원장이 관리한다"는 **저장된 사실**이 있으니
거래원장이 이기는 것이 정합적일 수 있다. 그러나 `legacy`는 **원천을 모르는 상태인데 ledger로
취급**되고, 경고조차 없다. 어느 쪽으로 확정하든 **되돌릴 수 없는 사용자 데이터 결정**이므로
PART B가 금지한 항목(legacy 일괄 migration / 강제 덮어쓰기 정책 신설)에 해당한다 — **STOP.**

⚠ **`MANUAL_WITH_TX` 자산은 경고를 보면서 [수정] 버튼이 없다.** 게이팅이 `isTransactionTracked`
(현재 상태)라서다. 고치려면 게이팅 기준을 `positionSource`로 바꿔야 하는데 이는 기존 기능의 의미를
바꾸는 UI 변경이라 **STOP**(BL-8, 기존 N-7과 같은 뿌리).

### ④ PART D — Target Portfolio 감사 (B-3 포함)

**목표 항목 스키마는 `{type, name|ticker, label, pct, role?}`** — **currency 축도 accountType 축도
없다.** `targets[].rateMatchOverride`를 쓰는 코드는 js/04 전체에 0건(js/05:1299의 미사용 훅만 존재).
`syncAssetsFromTransactions`는 `state.rebalance`를 참조하지 않는다 — **거래가 목표를 바꾸지 않는다.**

**B-3 실측 (같은 지역·같은 이름의 원화/달러 예수금 + namedHolding 목표 1개)**

| | 결과 |
|---|---|
| 목표 매칭금액 | 24,500,000 (두 통화 **합산**), claim 2개, uncovered 0 |
| 실행가이드 | **통화별 2행으로 분리** — `USD 14,500,000` / `KRW 10,000,000` |
| 목표금액 배분 | 현재금액 비중대로 각자 — 목표 절반: USD 7,250,000 / KRW 5,000,000 |
| 수량 | **각자 통화 기준** — `-5,000주`(달러) / `-5,000,000주`(원) |
| instrument 키 | `N:국내:예수금` **하나**(통화 축 없음) → μ/σ는 통화 무관 하나 |

> **C-1 이후 B-3은 계산상 안전하다.** 금액·차이·수량·환율이 전부 통화별로 독립한다. 남은 것은
> **"목표 항목 하나가 두 통화를 담는 것을 허용할 것인가"라는 의미론적 선택**이며, 나누려면
> `state.rebalance` 스키마 변경이 필요하다 — **임의로 바꾸지 않았다.**

### ⑤ PART E — Future Projection 감사

동일 시드(일반 1천만 + ISA 3천만 + 부동산 5천만 + 공동 2천만 = Dashboard 1.1억):

| 관점 | 0년 금액 | 공동 | 절세 | 부동산 |
|---|---|---|---|---|
| Dashboard | **110,000,000** | 포함 | 포함 | 포함 |
| 일반계좌 결정론 | **10,000,000** | 제외 | 제외 | 제외 |
| 절세계좌 결정론(경로 A) | **30,000,000** | — | 대상 | — |
| 전체자산 뷰 | **90,000,000** | **제외** | 포함 | 포함 |
| **MC 원금** | **60,000,000** | **포함** | **포함** | 제외 |
| MC 가중치 basis | 10,000,000 | 제외 | 제외 | 제외 |

**milestone은 결정론·MC 모두 [5,10,15,20]으로 동일**하다. **nominal/real 변환은 MC 결과 전용**이고
결정론(절세계좌·전체자산 표)에는 실질 변환이 없다.

**현재자산 유지 시나리오 잔재**: `simulateNonRebalancedGroups` **없음(완전 삭제 확인)**,
`getGroupReturnRate` **dead code 존재**(호출부 0), `PROJECTION_GROUP_DEFAULT_RATES` 존재(그 dead
함수만 참조), `state.projection.categoryReturns` **읽는 계산 0건인데 저장·복원·동기화됨**.

### ⑥ PART F — Tax MC(T-1/T-2) 분석 (구현하지 않음)

**현재 경로**: 절세계좌 금액은 `computeHouseholdMonteCarloPV`(js/05:3282, 부동산만 제외)로 **원금에
들어가고**, `computeHouseholdTargetInstrumentWeights`(basis = `getProjectionGroupStats`, 절세계좌
제외)에는 **들어가지 않는다.** 실측: MC 원금 6,000만인데 instruments는 일반계좌 목표 하나뿐.
→ **절세계좌 3,000만이 일반계좌 목표비중으로 재배분되고 매년 리밸런싱된다**(PM 정책 9 위반).

**구현을 막는 두 가지 구조적 사실(실측 재확인)**
1. **엔진이 per-iteration 샘플을 반환하지 않는다.** 결과 최상위 필드는 `mode, modelVersion,
   simulations, years, assets, milestones, finalValue, executionTime, diagnostics`이고
   milestone 필드는 `year, mean, p10, p25, p50, p75, p90`뿐이다.
2. **RNG 스트림이 instrument 수 `n`에 의존한다.** 같은 seed·같은 μ/σ에서 `n=1 p50 = 326,696,299` /
   `n=2 p50 = 374,527,636`. → **계좌별 독립 실행 후 simulation index 합산은 의미가 없다.**

**필요한 입력**: 절세계좌 보유종목을 instrument로 추가(경로 A 키 기준 μ) + `taxAdvantagedPlan`의
계좌별 적립(현재 MC contribution은 `getHouseholdMonthlyContributionTotal`만 읽어 **절세계좌 적립이
0원으로 들어간다**) + 리밸런싱 대상 인덱스 분리(절세계좌는 재배분하지 않음).
**상관행렬은 이미 계좌·소유자 경계를 넘어 asset 키(`T:`/`N:`/`C:`) 기준**이라 같은 기초자산은
자동으로 같은 shock을 공유한다 — 후보 B(가구 전체 하나의 MC 안에서 allocation rule만 분리)가
**엔진의 수학적 정의 4가지를 하나도 건드리지 않고** 가능한 이유다.

### ⑦ 테스트 / 상태

`npm test` **205/205** · 전체 e2e **560/560**(단일 실행) · `eslint` **0** · Data Guard **PASS** ·
**non-CDN 외부 응답 0건**. Release Guard는 js/06이 APP_SHELL이고 SW가 v218 그대로라 **FAIL — 정상**
(이번 세션은 릴리스가 아니다).

**사용자 데이터 영향 0** — migration·삭제·자동 보정 없음.

### ⑧ Backlog — 이번에 손대지 않았다

| ID | 상태 | 내용 |
|---|---|---|
| **S-1** | **STOP(PM)** | `legacy` 자산의 SoT. Excel 값이 거래원장으로 되돌아가고 경고조차 없다 |
| **BL-7** | **STOP(PM)** | JSON [추가하기]가 `positionSource`·`updatedAt`을 읽지 않는다. 고치면 동작이 바뀌고 `updatedAt`은 클라우드 병합 승패를 바꾼다 |
| **BL-8** | **STOP(PM)** | `MANUAL_WITH_TX` 자산에 [수정] 버튼이 없다(게이팅이 `isTransactionTracked`). N-7과 같은 뿌리 |
| **B-3** | **보류(PM)** | 목표 항목의 통화 축. 계산은 안전, 나누려면 스키마 변경 |
| **T-1/T-2** | **다음 단계** | Tax MC. 위 ⑥ 분석 완료, 구현 안 함 |
| **BL-1** | 미해결 | 거래 스키마에 `isDomestic` 없음 |
| **BL-2** | 영향 없음 | `findMatchingCashAsset`도 통화 미고려하나 결과가 "차단"으로 동일 |
| **BL-3** | 관찰만 | `pos.currency = tx.currency \|\| pos.currency` 마지막 덮어쓰기(현재 무해) |
| **BL-6** | 미해결 | 공동 자산이 리밸런싱 화면에 안 보임 · 현금 수량 단위 "주" |
| **BL-9** | 관찰 | namedHolding 목표의 `isRiskFree` 판정이 `classifyCategory('', name)`에 의존해 **이름에 따라** 위험/무위험이 갈린다(js/16:63). 이름에 현금/채권 키워드가 없으면 위험자산으로 보고 가격 이력을 요구한다 |
| **BL-10** | 관찰 | dead code: `getGroupReturnRate` · `PROJECTION_GROUP_DEFAULT_RATES` · `state.projection.categoryReturns` |

### ⑨ 다음 단계

**SW는 v218 그대로이며 이번 세션의 `js/06` 변경은 아직 사용자에게 전달되지 않았다.**
다음 릴리스(v219)는 PM 승인 사항이다. 그 전에 **S-1 / BL-7 / BL-8 / B-3의 정책 확정**과
**Tax MC(T-1/T-2) 설계 승인**이 필요하다.

---

## 최근 세션 요약 — V1.1 C-1~C-4 + B-2/B-5/B-8: 통화·지역 Identity 정리 **v217 유지 (v218 릴리스 대기)**

**커밋** `932c915` "fix: preserve currency-region identity across asset and ledger sync" — push 완료.
**인계 갱신** (이 커밋). **SW 버전은 v217 그대로 — 릴리스는 별도 PM 승인 사항.**

### 🔑 이번 세션의 한 문장

**티커가 없는 자산은 이름만으로 같은 자산인지 알 수 없다.** 같은 계좌 안에 이름이 같은 원화 예수금과
달러 예수금이 함께 있을 수 있고, 같은 이름의 달러를 국내 계좌와 해외 계좌에 나눠 들고 있을 수도 있다.
자산을 식별하는 **네 계층이 전부 통화와 국내/해외를 보지 않아** 서로 다른 자산이 하나로 합쳐졌고,
그 결과가 **배열 순서나 엑셀 파일의 행 순서에 따라 달라졌다.**

### 🔒 확정된 Identity 규칙 — 앞으로 자산/거래 매칭을 만들 때 반드시 따를 것

| 대상 | 키 | 통화 | 국내/해외 |
|---|---|---|---|
| **티커가 있는 자산** | `owner \| accountType \| TICKER` | ❌ 넣지 않는다 | ❌ 넣지 않는다 |
| **티커가 없는 자산** (`assetMergeKey`, js/12) | `owner \| accountType \| category \| name \| currency \| isDomestic` | **✅ 필수** | **✅ 필수** |
| **티커가 있는 거래** (`transactionIdentityKey`, js/06) | `owner__accountType__TICKER` | ❌ | ❌ |
| **티커가 없는 거래** | `owner__accountType__name__currency` | **✅ 필수** | ⚠ **거래 스키마에 없음**(BL-1) |

**티커 하나가 종목·통화·시장을 전부 결정하므로 티커 자산의 규칙은 절대 건드리지 않는다.**
**새 스키마를 만들지 않았다** — `currency`/`isDomestic`은 자산에 이미 있고 엑셀에도 이미 컬럼이 있다.

**판정 함수 2개로 모았다(js/06)** — 예전엔 같은 판정이 네 곳에 인라인으로 흩어져 있어 갈라질 수밖에 없었다.
- `transactionIdentityKey(t)` — 거래/포지션 키. 소비처: `computePositionsAndRealizedPnL` ·
  `computeCurrentHoldingQuantity` · `findExcelOversellViolations`
- `assetMatchesLedgerIdentity(asset, ledger)` — 자산 ↔ 거래/포지션. 소비처:
  `syncAssetsFromTransactions` · `isTransactionTracked` · `findLedgerPositionForAsset`

> **앞으로 자산이나 거래를 찾는 코드를 새로 쓸 때 이 두 함수를 쓴다. 인라인으로 다시 만들지 않는다.**

### ① C-1 [P0] 리밸런싱 가이드 버킷이 통화를 무시 — 완료

`computeIndividualRebalanceGuide`(js/04)의 버킷 키가 `ticker || __name__${name}`이라 국내 원화현금
1,000만과 국내 달러현금 $10,000이 **24,500,000원 한 줄**이 됐고, `bucket.isForeign`이 **마지막 자산
값으로 덮어써져** 원화 자산의 예상 매수/매도 수량까지 환율 기준으로 계산됐다.

→ 버킷 키를 `ticker || __name__${currency}__${name}`으로, `isForeign`은 **버킷 생성 시 1회만** 확정.
실측: 1행 24,500,000(isForeign true) → **2행** KRW 10,000,000(false) / USD 14,500,000(true).
**목표 매칭 총액과 리밸런싱 대상 총액은 24,500,000 그대로** — 매칭 규칙은 건드리지 않았다.

### ② C-2 [P1] 드릴다운이 다른 지역의 금액을 보여줌 — 완료

`renderPortfolioTargetSummary`가 `guideRowsByLabel[r.label]`로 조회해 지역이 빠져 있었다.
실측: **"국내 · 달러"를 펼치면 "해외/달러 14,500,000원"이 첫 줄**로 나왔다.
→ `guideDrilldownKey(region, label)` 하나로 묶는 키와 찾는 키를 맞췄다(새 데이터 구조 없음).

### ③ C-3 [P1] 실행 가이드 카드에 지역 표기 없음 — 완료

카드가 `r.region`을 전혀 쓰지 않아 국내 "달러"와 해외 "달러"가 같은 카드 두 장으로 보였다.
→ `rebalanceRegionChipsHtml(region, isForeign)` 하나를 만들어 기존 카드 부제 줄에 **칩만** 얹었다
(`[국내]`/`[해외]` + 외화면 `[USD]`). 드릴다운에도 `USD` 칩만 추가(지역은 C-2로 이미 좁혀졌다).
새 컴포넌트 0개. 칩이 붙으며 좁아진 이름 줄은 `truncate` → `break-keep`(줄바꿈 허용, Readability 8항).
**375px 실측: 가로 overflow 0 · 14px 미만 텍스트 0건 · 색이 아니라 글자로 구분.**

### ④ C-4 [P2] 목표 지역과 실제 보유 지역 불일치 진단 — 완료

자산의 국내/해외 표기가 바뀌어도 목표는 저장된 지역에 남아 "0원 보유 · 전액 신규 매수"로 보였다.
→ `findNamedHoldingRegionMismatch(owner, region, target)` **순수 읽기 함수**를 추가하고,
기존 진단 Row에 한 줄만 덧붙인다: *"⚠ 같은 이름의 보유분이 국내에 있습니다. 이 목표는 해외에
저장돼 있어 여기서는 보유 0원으로 계산됩니다."*
**[자동으로 고치지 않는다]** 목표를 옮기거나 지우거나 자산을 바꾸지 않는다. `e2e/57` D-2가 목표
배열이 저장된 그대로 남아 있음을 함께 고정한다.

### ⑤ B-2 [P0] `assetMergeKey`가 자산을 잃게 만듦 — 완료

`indexByKey`(js/12:153)가 같은 키의 **슬롯 하나만** 남기고, 파일의 두 행이 그 슬롯을 번갈아 덮어썼다.

| 실측 | 수정 전 | 수정 후 |
|---|---|---|
| 파일 행 순서 반전 (KRW/USD 동명) | **20,000,000** (USD 소실·KRW 복제) | **24,500,000** ✅ |
| 파일에 KRW 행만 남음 | **20,000,000** | **24,500,000** ✅ |
| 국내 USD + 해외 USD 반전 | **29,000,000** (해외 소실·국내 복제) | **21,750,000** ✅ |
| 같은 통화·지역·이름(정상 병합) | 12,000,000 | **12,000,000** (그대로) ✅ |

> **살아남는지 여부가 엑셀 정렬 순서에 달려 있었다.** 사용자가 엑셀에서 정렬 한 번만 바꿔도
> 자산이 사라지거나 복제됐다. **JSON [추가하기]도 같은 함수를 쓰므로 함께 해결됐다.**

### ⑥ B-8 [P1] positionSource 교차 전달 — B-2 한 줄로 함께 해결

`buildPositionSourceIndex.byKey`가 `assetMergeKey`를 그대로 쓴다. **별도 코드 변경 없음.**
실측(id 없는 구형 파일): KRW→**ledger**/USD→ledger → **KRW→manual / USD→ledger** ✅
국내/해외 교차도 동일하게 해결(국내→manual / 해외→ledger). **positionSource 정책 자체는 무변경.**

### ⑦ B-5 [P0] 거래원장 동기화가 잘못된 자산을 잡음 — 완료

`syncAssetsFromTransactions`가 이름만 봐서 **배열에서 먼저 나오는 자산**을 잡았고, 그게 원화 현금이면
**원화현금 가드가 걸려 `return`** 해버려 정작 그 포지션의 주인인 달러 자산이 영영 갱신되지 않았다.

| 실측 | 수정 전 | 수정 후 |
|---|---|---|
| 원화가 배열 앞 | 달러 **미동기화**(10,000 / buyRate 없음), 총평가 24,500,000 | **7,000 / buyRate 1,300**, 총평가 **20,150,000** ✅ |
| 달러가 배열 앞 | 7,000 / 1,300, 총평가 20,150,000 | **동일** ✅ |
| **실현손익**(원화 매수 + 달러 매수·매도 동명) | 포지션 1개로 합쳐져 평단가 5,050 · 가중평균환율 650.5 · **−155,551,250원** | 포지션 2개 분리 · **+2,200,000원** ✅ |
| 초과매도 검증 보유수량 | 둘 다 **130** | **KRW 100 / USD 30** ✅ |

> **가드의 의미와 순서(매칭 → 가드 → 반영)는 그대로 두고 매칭만 정확하게 만들었다** — 가드가
> 잘못된 자산 위에서 실행된 것이지 가드가 문제가 아니었다. **원화현금 가드는 그대로 살아 있다**
> (`e2e/58` B-5 B가 고정).

### ⑧ 수정 파일

| 파일 | 내용 | 변경량 |
|---|---|---|
| `js/04-rebalancing.js` | C-1 버킷 키·isForeign / C-2 드릴다운 키 / C-3 지역·통화 칩 / C-4 불일치 진단 | +78 / −16 |
| `js/06-transactions.js` | B-5 — `transactionIdentityKey` + `assetMatchesLedgerIdentity` 도입, 6개 소비처 전환 | +78 / −18 |
| `js/12-import-export-sync.js` | B-2/B-8 — `assetMergeKey` 무티커 분기에 `currency`·`isDomestic` 추가 | +16 / −2 |
| `e2e/57-c1-c4-target-currency-region.spec.js` | 신규 8건 (A~F) | 신규 |
| `e2e/58-b2-b5-b8-currency-identity.spec.js` | 신규 12건 (B-2 4 / B-5 4 / B-8 2 / 회귀 2) | 신규 |

**손대지 않은 것**: `sw.js` · `index.html` · `package.json` · `js/01` · `js/02` · `js/05` · `js/07` ·
`js/08` · `js/09` · `js/15`~`js/22` · `scripts/` · `test/` — **전부 diff 0건.**

### ⑨ 테스트 결과

`npm test` **205/205** · `eslint` **0** · 전체 e2e **555/555**(단일 실행) · Data Guard **PASS** ·
**non-CDN 외부 응답 0건**(Phase 47-G DNS 격리, `e2e/49` 포함 통과).

**P0 재현 테스트가 수정 전 실패 → 수정 후 통과함을 실제로 증명했다.** 신규 `e2e/58`을 HEAD 코드로
임시 교체해 돌리면 **7 failed / 5 passed**(대조군 5건은 수정 전에도 통과), 수정 코드로는 **12 passed**.
교체 후 복원은 `md5sum -c`로 검증했다.

**회귀가 하나도 움직이지 않았다**: 환율 1,300/1,450/1,600에서 매입원가·평가금액·총손익·FX손익·
투자손익 전부 동일(**총손익 = 투자손익 + 환차손익** 성립). Projection 20년 **1,268,261,656원** 불변,
MC 원금·가중치 불변, Risk 대상 불변. **값이 바뀐 것은 identity가 충돌하던 fixture뿐이고, 전부
잘못된 값 → 올바른 값 방향이다.**

### ⑩ 남아 있는 항목 — 이번에 손대지 않았다

| ID | 상태 | 내용 |
|---|---|---|
| **BL-1** | **미해결(스키마 결정 필요)** | **거래 레코드에 `isDomestic`이 없다.** 그래서 B-5는 `currency`까지만 구분한다. 같은 소유자·계좌·이름·USD인데 국내/해외로만 갈리는 무티커 자산이 거래를 가지면 여전히 구분 불가. **임의로 추론하지 않았다** |
| **BL-3** | 관찰만 | `computePositionsAndRealizedPnL`의 `pos.currency = tx.currency \|\| pos.currency`(마지막 거래 덮어쓰기)가 남아 있다. 키가 통화를 포함하게 되어 무티커 포지션은 균일하고 티커는 티커가 통화를 결정하므로 **현재 무해** |
| **B-3** | **보류(PM)** | namedHolding 목표 하나가 두 통화를 claim한다. C-1 이후 금액·차이·수량·환율은 통화별로 독립하므로 **데이터 손상은 없다**. 목표에 통화 축을 두려면 `state.rebalance` 스키마 변경 필요 |
| **S-1** | **별도 단계(PM)** | legacy `positionSource` 자산은 Excel로 고친 수량이 다음 부팅에 거래원장으로 되돌아간다 — "Excel = 현재 자산 구성의 사실상 Master"라는 확정 정책과 코드가 어긋난다. **이번 수정으로 악화되지도 완화되지도 않았다(코드 교차 0)** |
| **T-1 / T-2** | **다음 단계** | MC가 절세계좌 자산을 일반계좌 Target 비중으로 재배분하고 매년 리밸런싱한다(T-1). MC 원금은 공동 자산을 포함하는데 가중치 basis는 제외한다(T-2). `js/05`·`js/16` 영역이라 이번 수정과 **코드가 겹치지 않는다** |
| **BL-2** | 영향 없음 | `findMatchingCashAsset`도 통화를 안 보지만 결과가 "차단"으로 동일해 실피해 없음 |
| **BL-6** | 미해결 | B-6 공동 자산이 리밸런싱 화면(행·제외목록)에 안 보임 · B-7 현금 자산의 예상 수량 단위가 "주" |

### ⑪ 현재 상태와 다음 단계

**`CACHE_NAME` / `appVersionLabel` 모두 `v217` 그대로다. SW bump를 하지 않았다.**

`js/04`·`js/06`·`js/12`는 **전부 APP_SHELL**이므로 **Release Guard가 FAIL한다 — 정상이다.**
릴리스가 아니어서 bump하지 않았고 Guard를 수정하거나 우회하지도 않았다.

> ⚠ **이 세 파일의 수정과 그 이전 M4(`js/12`)의 수정은 아직 사용자에게 전달되지 않은 상태다.**
> **다음 단계는 PM 승인 후 SW v217 → v218 릴리스**이며, 그때 캐시를 지우지 않고 진짜 v217 릴리스
> 파일로 캐시를 만든 뒤 v218을 배포해 실제 전환을 실측한다(v215~v217에서 쓴 방법 그대로).

---

## 최근 세션 요약 — V1.1 M4: Excel 복원에서 positionSource 보존 **v217 유지 (v218 릴리스 대기)**

**커밋** `86c6239` "fix: preserve position source across excel restore" — push 완료.
**인계 갱신** (이 커밋). **SW 버전은 v217 그대로다 — 릴리스는 별도 PM 승인 사항.**

### ① 목적

**엑셀 복원이 `positionSource`(수량의 Source of Truth 표식)를 잃지 않게 한다.**
새 컬럼·새 스키마·새 UI·마이그레이션 없이, 이미 있는 것(`id`, `assetMergeKey`)만으로 해결한다.

### ② 실제로 열려 있던 P0 경로 — 표식 문제가 아니라 데이터 변조 문제였다

```
엑셀 내보내기(positionSource 칸 없음) → 엑셀 가져오기[덮어쓰기]
  → state.assets = imported            ← 전 자산 positionSource = undefined
  → 다음 부팅 syncAssetsFromTransactions
  → manual 자산이 더 이상 Phase 50 가드에 걸리지 않음
  → 수량·매수단가가 거래원장 값으로 조용히 바뀔 수 있음
```

**즉 Phase 50이 막아둔 바로 그 변조 경로가 엑셀 왕복 한 번으로 다시 열렸다.**
"표식이 사라진다"가 아니라 "보호가 풀린다"가 이 문제의 실체다.

### ③ append는 이미 보호되고 있었다

`mergeAssetsForAppend`에는 **Phase 50에서 넣은 인라인 보존 블록이 이미 있었다.** 그래서 실제로
열려 있던 구멍은 **덮어쓰기 하나뿐**이었다. 이번에 그 인라인 블록을 공용 함수
(`buildPositionSourceIndex` / `carryOverPositionSource`)로 대체해 **append와 overwrite가 같은 규칙
하나를 지나게** 했다 — 두 경로가 앞으로 서로 다르게 진화하는 것을 막기 위해서다.

### ④ id 기반 carry-over는 Phase 53에 의존한다

**Phase 53이 엑셀에 `id` 컬럼을 넣고 복원 때 그것을 보존하게 만들지 않았다면 이번 수정은
불가능했다.** 정확한 매칭 대신 identity 추정에만 기대야 했을 것이다. 두 Phase가 사후적으로
맞물렸다. **엑셀의 `id` 컬럼을 없애면 M4의 1순위 매칭이 함께 죽는다 — 지울 때 반드시 같이 볼 것.**

### ⑤ 구형 엑셀은 identity로 fallback

`id` 칸이 없던 시절의 파일은 **append가 원래 쓰던 `assetMergeKey`** (`owner|accountType|TICKER`,
티커가 없으면 `owner|accountType|category|name`)로 찾는다. **새 매칭 규칙을 만들지 않았다** —
identity semantics는 그대로다.

### ⑥ 파일이 값을 담고 있으면 파일이 이긴다

`incoming.positionSource !== undefined`이면 손대지 않는다. **JSON 백업·Cloud는 값을 파일에 직접
담으므로 기존 동작이 그대로 유지된다.** 기존 값이 파일 값을 덮어쓰지 않는다는 것을 `e2e/56`이
별도 테스트로 고정한다(다른 필드와 동일한 규칙).

### ⑦ legacy(`undefined`)는 자동 migration하지 않는다

찾지 못하면 **값 없이 그대로 둔다. 거래내역 유무로 ledger/manual을 새로 판단하지 않는다** —
그건 저장된 사실이 아니라 현재 상태일 뿐이다(아래 상시 정책 "positionSource ≠ isTransactionTracked").
엑셀에만 있는 신규 자산도 마찬가지로 추론하지 않는다.

### ⑧ 소급 복구를 하지 않은 이유

이미 엑셀 덮어쓰기로 값을 잃은 자산이 있다면 **legacy 상태로 남는다.** 복구하려면 결국 거래내역
유무로 추측해야 하고, **그건 ⑦의 규칙을 정면으로 어긴다.** 사용자가 자산 상세에서 직접 확인하고
지정하는 기존 경로 그대로 둔다.

### ⑨ 계산 invariant

엑셀 왕복 전후 **대시보드 총 평가금액 · Monte Carlo 입력(basis·비중) · 결정론적 미래예측 ·
Return Key/override/수익률 설정 · KRW 현금·부동산** 전부 동일. `e2e/56` Case 10이 고정한다.

### ⑩ 사용자 데이터 변경 0

기존 저장 데이터를 바꾸지 않는다. 이번 변경은 **"가져오기 때 값을 잃지 않는다"** 뿐이고 값을 새로
만들거나 바꾸지 않는다. **삭제·0원화·자동 정리 0건.**

### ⑪ 테스트 결과

`npm test` **205/205** · `eslint` **0** · 전체 e2e **535/535**(단일 실행) · Data Guard **PASS** ·
**Production Worker/Cloudflare/KV/KIS/외부 API 0건**(Phase 47-G DNS 격리 유지).

**신규** `e2e/56-v11-m4-position-source-carryover.spec.js` **8건** — PM Case 1~10 전부 커버.

> **`e2e/53`의 한 줄은 기대값을 갱신했다(약화가 아니다).** 그 줄은 원래
> *"덮어쓰기에서는 positionSource가 사라진다"* 는 **당시의 한계를 사실 그대로 고정**하고 있었고,
> 주석에 *"고쳤다가 아니라 지금 이렇다"* 라고 명시되어 있었다. M4가 그 한계를 없앴으므로
> `['UNDEFINED','UNDEFINED','UNDEFINED']` → `['ledger','manual','UNDEFINED']`로 바꿨다.
> **의도한 수정의 결과이지, 테스트를 통과시키려 낮춘 것이 아니다.**

### ⑫ Release Guard FAIL — 정상이다

```
✗ APP_SHELL 파일이 smart-asset-manager-v217 이후 바뀌었는데 CACHE_NAME이 그대로입니다
  바뀐 파일: js/12-import-export-sync.js
```

`js/12`는 APP_SHELL이므로 **v217 캐시로는 기존 사용자에게 전달되지 않는다.** 이번 단계는 릴리스가
아니므로 bump하지 않았고, **Guard를 수정하거나 우회하지 않았다.** v218 bump로 해소된다.

### ⑬ SW 버전 v217 유지

`CACHE_NAME` / `appVersionLabel` 모두 **v217**. `sw.js`·`index.html`·`package.json` **변경 0건**.
제품 코드 변경 파일은 **`js/12-import-export-sync.js` 하나뿐**이다.

### ⑭ 다음 단계 — 별도 SW v217 → v218 릴리스

**PM의 별도 승인이 있어야 진행한다.** 릴리스할 때는 **캐시를 지우지 않고** 진짜 v217 릴리스 파일로
캐시를 만든 뒤 v218을 배포해 실제 전환을 실측한다(v215~v217에서 쓴 방법 그대로).

### 추가 발견사항 — `customScenarioRates.KOSDAQ.label`

엑셀 왕복 후 라벨이 `'KOSDAQ'` → `'KOSDAQ (코스닥 대표지수)'`로 바뀐다.
**Phase 29-B의 두 번째 시트 동작으로 M4 이전부터 존재하던 기존 동작이고, 수익률 값과 계산에는
영향이 없다. 이번 범위 밖이므로 수정하지 않았다** — 관찰 기록으로만 남긴다.

---

## 최근 세션 요약 — V1.1 M3: 원자재/암호화폐 0% 가정 정직화 **🚀 v216 → v217 릴리스 완료**

**커밋** `cf89eb0` "fix: clarify unsupported commodity and crypto return assumptions" — push 완료.

**릴리스 커밋** `bff8218` "release: bump service worker cache to v217" · **인계 갱신** (이 커밋).

### ✅ v216 → v217 캐시 갱신 실측 (릴리스 완료 근거)

**캐시를 삭제하거나 강제로 비우지 않았다.** 진짜 v216 릴리스 파일(`ddddb64`)로 캐시를 만든 뒤,
**캐시를 그대로 둔 채** v217을 배포하고 앱을 다시 여는 것만으로 확인했다.

| | v216 사용자 (갱신 전) | 다시 연 뒤 |
|---|---|---|
| 캐시 | `…-v216` | **`…-v217` 하나만** (v216 제거됨) |
| 화면 버전 | v216 | **v217** |
| `NO_SYSTEM_ASSUMPTION` | `undefined` | **존재** |
| 금 현물 status | `OK` | **`NO_SYSTEM_ASSUMPTION`** |
| 화면 기호 | `✓` | **`⚠`** |
| 화면 문구 | **"적합한 장기 수익률 가정을 사용"**(금지 문구) | "가정이 아직 없습니다 / 0%로 계산 / **기대수익률이 0%라는 뜻은 아닙니다** / 「수익률 관리」에서 지정" |
| **수익률** | **0** | **0** ← 계산은 바뀌지 않았다 |

v217 캐시 안의 `js/05`·`js/08`에 M3 코드가 실제로 들어 있는 것도 캐시를 직접 열어 확인했다.
**첫 방문자도 v217을 받는다.**

**Release Guard**: bump 전 **FAIL**(바뀐 파일 `js/05`·`js/08` 정확히 지목) → bump 후 **PASS(v217)**.
**Production Worker/외부 API 성공 요청 0건** — 외부 시도 714건 전부 DNS 실패(Phase 47-G 격리).

> ⚠️ **다음에 APP_SHELL(index.html · js/01~14)을 고치면 릴리스 때 CACHE_NAME과 appVersionLabel을
> 함께 올려야 한다.** `npm run release-guard`가 잊었을 때 알려주지만, **FAIL을 통과시키려고 버전만
> 올리지 말고 정말 릴리스할 준비가 됐는지 먼저 판단할 것.**

### ① 목적

**"지원되는 장기 수익률 가정이 없음"과 "현재 계산상 0%로 처리됨"을 구분한다.** 숫자를 바꾸는 것이
목적이 아니라, 사용자가 **"앱이 금·비트코인의 장기 기대수익률을 0%라고 판단했다"** 고 오해하지
않게 하는 것이 목적이다.

### ② 감사에서 확인한 실제 원인

원자재·가상자산은 `resolveAssetGroupKeyDetail`의 **category 분기에서 즉시 잡혀** 카테고리 이름이
그대로 Return Key가 된다(`'원자재'`/`'암호화폐'`). `getProjectionGroupKey`는 `주식`/`ETF`만
`'주식형자산'`으로 묶고 나머지는 category를 그대로 돌려주기 때문이다. `resolveProjectionRateForKey`는
그런 키를 모르므로 **마지막에 `return 0`.**

**진짜 원인은 `assessReturnAssumptionStatus`의 마지막 catch-all `return OK`다.**
`RETURN_KEY_CHARACTER`에 `'원자재'`/`'암호화폐'` 항목이 없어 `keyChar`가 `null`이고, 그래서 성격
불일치 검사(`keyChar && keyChar !== char.character`)를 그냥 빠져나가 OK로 떨어졌다.

> 현금·채권도 `keyChar`가 `null`이지만 **그쪽은 실제로 시스템 가정이 있으므로**(현금 0%는 정의,
> 채권 4%) OK가 맞다. **`keyChar === null`만으로 판단하면 안 된다.**

### ③ `NO_SYSTEM_ASSUMPTION`의 의미

**"성격은 알지만 그 성격에 쓸 수 있는 장기 수익률 가정이 시스템에 아직 없다."**
`UNRESOLVED`("무엇인지 모른다")와 다르고 `OK`("맞는 가정을 쓰고 있다")와는 더 다르다.

**판별에 새 목록을 만들지 않았다** — `returnKeyCandidatesForCharacter(character)`가 비어 있는지만
본다. 그 함수의 기존 주석이 이미 *"여기 없는 성격은 쓸 수 있는 Key가 아직 없다는 뜻"* 이라고 말한다.
**원자재/암호화폐를 이름으로 하드코딩하지 않았으므로 다른 성격이 추가돼도 같은 규칙이 적용된다.**

### ④ 원자재/암호화폐의 현재 0%가 뜻하는 것

**"시스템에 가정이 없어서 성장 없이 계산되고 있다"이지, "장기 기대수익률이 0%"가 아니다.**
미래예측 원금에는 포함되고(부동산만 제외), MC도 같은 의미로 처리한다.

화면 문구(한 문장에 네 가지):
> ⚠ **금·원자재에 쓸 장기 수익률 가정이 아직 없습니다. 지금은 성장 없이(0%) 계산되며, 이 자산의
> 기대수익률이 0%라는 뜻은 아닙니다. 「수익률 관리」에서 직접 지정할 수 있습니다.**

**금지 표현**(`적합한 장기 수익률 가정을 사용` · `보수적` · `안전한 가정`)은 `e2e/55`가 차단한다.

### ⑤ 사용자 지정 가정 우선

| 상태 | 동작 |
|---|---|
| `rateMatchOverride` | **최우선 적용.** 성격이 다르면 기존 `NEEDS_REVIEW` 안내(이번에 안 바꿈) |
| `customScenarioRates` | **그 값이 그대로 계산됨.** `USER_DEFINED`로 표시 |

**사용자가 0%를 직접 넣은 것과 시스템 가정이 없는 것은 계산값이 같아도 상태·문구가 다르다**
(`USER_DEFINED` vs `NO_SYSTEM_ASSUMPTION`). `e2e/55` 5-2가 고정한다.

### ⑥ `sourceLabel` 수정

**`isUserSet`을 표시의 단일 기준으로 삼았다.** 예전에는 라벨을 "키를 고른 경로(`source`)"에서 따로
뽑아서, 사용자가 값을 직접 넣은 자산이 **"적용 방식: 자동 판별 / 사용자가 지정한 값 사용 중"** 처럼
앞뒤가 안 맞게 보였다(Phase 47-F가 **반대 방향으로** 겪은 것과 같은 종류의 불일치).

### ⑦ 계산 로직 불변

**수익률 숫자·Return Key 결정·Projection·Monte Carlo 엔진 전부 무변경.** `e2e/55` 7·8이 적용 키·
수익률·결정론 그룹 집계·MC 입력이 모두 그대로임을 고정한다. UI는 **Phase 47-F 영역만 재사용**했고
새 카드/탭/화면 0건. 375px 다크 실측: 14px · `⚠` 기호로도 구분 · 가로스크롤 없음.

### ⑧⑨ Backlog

| # | 항목 | 상태 |
|---|---|---|
| **M3-1** | **원자재/암호화폐의 실제 장기 수익률 숫자를 시스템에 넣을 것인가** | **별도 PM 승인사항.** 경제적 가정 결정이므로 이번 단계에서 결정하지 않았다. 지금은 "가정이 없다"를 정직하게 알리는 상태 |
| **M3-2** | `RETURN_KEY_CHARACTER`에 `'원자재'`/`'암호화폐'` 항목 없음 | **관찰만.** 그 키를 다른 성격 자산에 붙일 경로가 없어 현재 실사용 문제 미확인. 수정하지 않음 |

### ⑩⑪⑫⑬ 테스트 · 릴리스 상태

`npm test` **205/205** · `eslint` **0** · 전체 e2e **527/527** · Data Guard **PASS** ·
**Release Guard FAIL** · **Production Worker/외부 API 0건**.

**릴리스 완료**: `CACHE_NAME`/`appVersionLabel` 모두 **v217**이며 Release Guard **PASS**다.
M3 수정이 실제 사용자에게 전달되는 상태이고, 위 표가 그 갱신을 실측으로 남긴다.

---

## 🔒 상시 정책 — 소유자는 신랑 또는 와이프뿐이다 (V1.1 Phase 1 확정)

**모든 자산·거래는 신랑 또는 와이프 중 한 명이 소유한다. `공동`은 더 이상 유효한 소유자가 아니다.**

**계기**: `공동`은 계산 경로마다 취급이 달랐다. 결정론적 미래예측은 소유자를 가리지 않아 공동 자산을
포함하는데, **Monte Carlo의 자산배분 가중치는 `REBALANCE_OWNERS`(신랑/와이프)만 돌기 때문에 공동
자산의 금액이 basis에서 빠진다.** 실측: 공동 5천만을 더하면 결정론 합계는 2천만 → 7천만이 되는데
**MC basis는 2천만 그대로**. 같은 포트폴리오를 두 엔진이 다르게 본다. 공동을 위한 별도 계산체계를
만드는 대신 **입력 단계에서 막았다.**

### 🔑 막는 곳과 보존하는 곳이 다르다 — 절대 합치지 말 것

| 경로 | 동작 |
|---|---|
| **신규 입력**(자산 폼 · 거래 폼) | **저장 거부 + 다시 입력 요구** |
| **가져오기·복원**(Excel · JSON · Cloud) | **있는 그대로 보존** |

**막아야 할 곳에서 보존하면 정책이 무의미해지고, 보존해야 할 곳에서 막으면 기존 사용자 데이터가
조용히 바뀐다.** `e2e/54` 파일 머리에 이 이유를 남겨 두었다.

### 구현 사양

- **`VALID_ASSET_OWNERS = REBALANCE_OWNERS`** (js/01) — MC/리밸런싱이 도는 소유자와 **같은 배열을
  직접 참조**해 둘이 영원히 어긋날 수 없게 했다. 판정은 `isValidOwner()` 하나뿐.
- **`makeAsset`의 `|| '공동'` 제거** — `공동`이 유효하지 않은 값인데 앱이 스스로 만들어내는 것은
  모순이다. **빈 값은 빈 값으로 남긴다. `'신랑'`으로도 `'공동'`으로도 몰래 채우지 않는다.**
  이미 `'공동'`으로 저장된 값은 그대로 보존된다.
- **자산 폼·거래 폼 제출 시 `isValidOwner` 검증** — select 선택지에서 `공동`을 뺀 것에 더해
  **제출부에서도 검증**한다(select를 우회해 값을 넣어도 막힌다. `e2e/54` A·B가 실제로 주입해 확인).
- **Excel 거래 import(js/06) · JSON/Cloud 복원 3곳(js/12)의 `|| '공동'` 제거** — 보존만 한다.

### ⛔ 기존 공동 데이터는 자동으로 바꾸지 않는다

계좌·거래내역·금액·티커·**role** 어느 것으로도 소유자를 추정하지 않는다 — **누구 것인지는 사용자만
안다.** 50:50 분할·자동 이관·삭제 전부 금지. **Owner와 Role은 다른 개념이며 role을 owner 판단에
쓰지 않는다.**

**식별 방법**: 이미 있던 자산 상세 안내 영역(`#assetDetailPositionNotice`, Phase 50)을 **재사용**해
알린다. 새 카드/탭/화면을 만들지 않았다.

> ⚠ 소유자가 지정되지 않았습니다. 신랑 또는 와이프로 지정해 주세요.
> **지정 전에는 미래 예측과 몬테카를로가 이 자산을 다르게 계산합니다.**

"무엇이 문제인지"까지 말하고, **자동 지정 버튼은 두지 않았다.** 375px 다크 실측: 14px / amber-400 /
가로스크롤 없음 / 버튼 0개 / `⚠` 기호로도 구분.

### 계산 불변

**Projection/Monte Carlo 엔진은 한 줄도 건드리지 않았다.** 신랑/와이프 자산의 자산수·소유자별
평가액·소유자별 수량·적용 Return Key·수익률·결정론 집계·**MC 입력**(`assetOrder`/`weight`/`muAnnual`/
`sigmaAnnual`)이 전부 불변임을 `e2e/54` F가 고정한다.

> **정직하게 남긴다**: 기존 공동 자산이 있으면 **결정론과 MC의 차이는 그대로 남아 있다.** 이번
> Phase는 그 차이를 없앤 것이 아니라 신규 데이터에서 생기지 않게 막고 기존 데이터에 알리는 것까지다.

### 🔴 N-7 (미해결 — 다음 단계에서 read-only audit 후 결정)

**거래내역이 연결된 공동 자산은 현재 자산 수정 경로가 막혀 있으며, 거래 폼에서 owner를 변경할 경우
자산 분열 가능성이 있다.**

`isTransactionTracked(a)`가 자산 상세의 [수정]/[삭제] 버튼을 숨기기 때문에(거래내역이 잔고의 근거라
직접 못 고치게 하는 기존 방어), **경고는 보이는데 고칠 경로가 막힌 조합이 존재한다.** 거래 폼에서
소유자를 바꾸면 `syncAssetsFromTransactions`의 매칭 키가 달라져 다음 부팅에 자산이 둘로 갈라진다
(Phase 52 E에서 실측: 총액 2배). **Phase 1에서 해결하지 않았고, 임의로 손대지 말 것** — 다음 단계에서
코드 경로를 먼저 read-only로 감사한 뒤 최소 수정안을 정한다.

### 테스트

`npm test` **205/205** · `eslint` **0** · `e2e/54` **10/10** · 전체 e2e **520/520** ·
Data Guard **PASS** · **Production Worker/외부 API 0건**.

---

## 🔒 상시 정책 — 실제 사용자 데이터는 저장소에 넣지 않는다 (2026-09-07 확정)

**계기**: 2026-07-28, 실제 자산 데이터가 담긴 엑셀 파일 하나가 이 저장소에 커밋되어 GitHub Pages로
**약 1시간 22분 공개 배포**됐다(추가 `1e53256` → 삭제 `9081b52`). 계좌번호나 API 키가 아니라
**"무엇을 얼마나 들고 있는가"** 였고, 그건 자격증명과 달리 **회전할 수도 무를 수도 없는 정보**다.

### 저장소에 넣지 않는다
실제 자산 수량 · 매수단가 · 현재가 · 거래내역 · 자산 평가금액 · 계좌별 보유내역 ·
사용자 Excel/CSV/JSON 백업 파일.

### 저장소에 넣어도 되는 것
앱 소스코드 · **가상 데이터로 만든** fixture · 비개인적 ticker master · 설정/문서.

### 테스트 데이터 원칙
**실제 사용자 데이터를 복사해 fixture로 쓰지 않는다.** 가상 티커·가상 금액·가상 소유자·가상 계좌로
새로 만든다. 지금의 e2e는 전부 이 원칙을 따르고 있고, 엑셀이 필요한 테스트는 저장소가 아니라
`os.tmpdir()`에 임시 파일을 만든다.

### 두 개의 Guard는 목적이 다르므로 합치지 않는다

| | Release Guard | **Data Guard** |
|---|---|---|
| 스크립트 | `scripts/verify-sw-release.js` | **`scripts/verify-no-user-data.js`** |
| 실행 | `npm run release-guard` | **`npm run data-guard`** |
| 시점 | 릴리스 직전 | **커밋 직전** |
| FAIL의 뜻 | "버전을 올려라" | **"이 커밋을 하지 마라"** |

**합치면 안 되는 이유**: Release Guard는 개발 중 **정상적으로 FAIL한다**(APP_SHELL을 고치고 아직
버전을 안 올린 상태 — Phase 53에서 실제로 그랬다). 거기에 데이터 유출 경고를 섞으면 "어차피 빨간색"이
되어 무시당한다. **무시당하는 경고는 방지 장치가 아니다.**

**Data Guard가 보는 것**: 파일명과 확장자뿐이다. **파일을 열지 않고, 내용을 분석하지 않고, 값을
출력하지 않는다.** DLP를 만드는 것이 목적이 아니라 "실수로 커밋하는 것"만 막는 것이 목적이다.
차단: `.xlsx` `.xls` `.csv` `.zip` + 파일명 `자산관리*` `거래내역*` `포트폴리오구성_*` `*백업*` `*backup*`.
허용 예외: `package.json` `package-lock.json` `manifest.json` `data/ticker-master.json`.

> ⚠️ **`*.json`을 통째로 막지 않는다.** 막으면 `package.json`·`manifest.json`·`data/ticker-master.json`이
> 함께 막혀 개발이 멈춘다. 그래서 JSON 백업은 확장자가 아니라 **파일명 패턴**으로 잡는다.

> 💡 **`git ls-files`는 기본 설정에서 한글 경로를 8진 이스케이프로 감싸서 준다.** 그대로 받으면
> 확장자가 `.xlsx"`가 되어 검사를 통과해 버린다 — **이번 사고 파일이 정확히 한글 이름이었으므로
> 가장 중요한 경로에서만 조용히 뚫리는 형태다.** Data Guard는 `-z`(NUL 구분)로 읽는다.
> `test/data-guard.test.js`가 이 구멍을 실제로 잡아냈다.

### ⚠️ 과거 히스토리에 대한 정직한 기록

**현재 HEAD·작업트리·GitHub Pages 어디에도 그 파일은 없다**(Pages 실측 404, 2026-07-29 `9081b52`로 삭제됨).
**그러나 과거 커밋의 객체는 그대로 남아 있고, 이 저장소는 PUBLIC이다.**
history rewrite는 **PM이 의도적으로 하지 않기로 결정**했다 — 프로젝트 히스토리 보존, Phase별 인계장
커밋 참조 보존, 두 PC clone의 재오염 위험, 이미 공개된 데이터를 완전히 회수할 수 있다는 보장이 없기
때문이다. **"히스토리에서 완전히 제거했다"거나 "과거 노출을 회수했다"고 말하지 않는다.**

---

## 🔒 PM 확정 정책 — Hybrid Source of Truth (Phase 48 기준선)

**이 정책은 특정 Phase의 산물이 아니라 이 프로젝트의 상시 기준이다. 데이터 구조를 건드리기 전에 먼저 읽는다.**

| 데이터 | Source of Truth |
|---|---|
| ticker · name · owner · accountType · currency · isDomestic | **assets** |
| quantity · buyPrice · buyRate | **transactions** — 단 **거래가 없는 수동 자산은 assets** |
| KRW Cash 수량 | **assets** |
| USD Cash 수량 | **transactions** |
| currentPrice | ticker 有 → **외부 시장데이터 캐시** / ticker 無 → **사용자 입력값** |
| role · rateMatchOverride | **사용자 설정** |
| Projection / MC / Risk | **파생 계산 결과** |
| Cloud | SoT 아님 — **동기화/보존 저장소** |
| Excel | SoT 아님 — **사용자 입력/이동/백업 수단** |
| JSON | **전체 상태 백업/복원 수단** |

**구현 원칙**
1. `"transactions가 항상 SoT"`로 바꾸지 않는다. `"assets가 항상 SoT"`로도 바꾸지 않는다.
   현재 Hybrid를 **먼저 명시적으로 안전하게 만드는** 방향이다.
2. **부동산·현금·최초등록 자산을 거래내역이 없다는 이유만으로 삭제하거나 수량을 0으로 만들지 않는다.**
3. **자동 데이터 정리/삭제는 금지한다.**
4. 한 번에 하나의 데이터 정합성 문제만 해결한다.

**5. positionSource와 `isTransactionTracked(a)`는 같은 뜻이 아니다(Phase 49에서 PM 확정).**
   - `positionSource='ledger'` = **이 자산의 position 관리 원천이 거래원장이라는 "저장된 사실"**
   - `positionSource='manual'` = 그 원천이 자산 마스터라는 "저장된 사실"
   - `isTransactionTracked(a)=true` = **지금 이 순간 매칭되는 거래가 존재한다는 "현재 상태"**

   `isTransactionTracked()`를 positionSource의 **영구 대체값으로 취급하지 않는다.**
   legacy 자산은 ① 저장된 positionSource가 있으면 그것을 우선 ② 없으면 현재 거래 존재 여부를
   *참고*만 함 ③ 거래 존재 여부만으로 source를 **영구 저장(migration)하지 않음**
   ④ 불명확하면 기존 데이터를 보존한다.

---

## 🎉 최근 세션 요약 (2026-09-07) — Phase 54: **V1.0 FINAL RELEASE — v214 → v215**

**커밋** `ac6ffea` "release: bump service worker cache to v215" — push 완료.

**V1.0은 여기서 종료되었다.** 이후 발견되는 개선사항은 **V1.1 backlog**로 분리한다(아래 목록 참고).

### 무엇이 사용자에게 전달되었나

Phase 52 감사가 확정한 **V1.0 blocker 3건**(엑셀 `category` 미복원 · `buyRate` 미복원 · `id` 재발급)의
수정이 v215로 전달된다. Phase 53에서 고쳤지만 CACHE_NAME이 v214에 머물러 있어 아직 닿지 않던 상태였고,
**Phase 51의 Release Guard가 이번에는 그 상태를 스스로 잡아냈다**(bump 전 FAIL, `js/01-core-state.js`와
`js/12-import-export-sync.js`를 정확히 지목 → bump 후 PASS).

### v214 → v215 캐시 갱신 실측

**"캐시를 지우면 된다"로 끝내지 않았다.** 진짜 v214 릴리스 파일(`6de5a68`)로 캐시를 만든 뒤,
**캐시를 그대로 둔 채** v215를 배포하고 앱을 다시 여는 것만으로 확인했다.

| 검증 | 결과 |
|---|---|
| v214 캐시 사전 존재 | ✅ `smart-asset-manager-v214` · 화면 v214 · Phase 53 함수 전부 `undefined` · **엑셀 17열** |
| v215 배포 후 재접속 | ✅ SW update → activate |
| **v214 캐시 제거** | ✅ |
| **v215 캐시 존재** | ✅ (캐시 안의 `js/01`에 Phase 53 코드 포함 확인) |
| active SW = v215 | ✅ 화면 v215 |
| **Phase 53 기능 실제 제공** | ✅ **엑셀 19열**(`취득환율(매수시점)` · `id` 추가) · 왕복 후 category(부동산·원자재)·buyRate(1,200)·id·평가손익 **전부 보존** |
| 첫 방문자 | ✅ v215 수신 |
| **Production Worker 요청** | ✅ **0건** — 외부 시도 728건 전부 `ERR_NAME_NOT_RESOLVED`(성공 0) |

### 최종 테스트

`npm test` **193/193** · `eslint` **0** · 전체 e2e **510/510** · `e2e/49` **4/4** ·
Release Guard **PASS(v215)**.

### 📌 V1.1 backlog (V1.0에 넣지 않기로 PM이 확정한 것들 — 임의 착수 금지)

| 항목 | 상태 |
|---|---|
| **legacy positionSource 확정 UX** | 앱이 추정하지 않고 사용자가 상세 모달에서 한 번 선택. 선택 전에는 기존 동작 유지 |
| **0원 자산 엑셀 export 제외** | 🟡 NON-BLOCKER. 최소 수정안은 필터를 `curAmount === 0 && quantity === 0`으로 좁히는 것 |
| **Return Key 수정 UI** | 확인은 상세 모달(47-F), 수정은 거래 모달 `tx_rateMatchOverride` + 엑셀 칸 두 경로 존재 |
| **buyRate JSON validation 통일** | 엑셀은 `sanitizeBuyRate`, JSON은 `typeof === 'number'`. 실제로 갈라지지 않지만 통일이 안전 |
| **엑셀 덮어쓰기가 positionSource를 지움** | id가 보존되므로 이제 컬럼 없이 이어받는 방법이 생겼으나 새 규칙이라 미승인 |
| **identity 이동 semantics** | ticker/owner/계좌 변경 시 자산 분열. UI는 이미 막혀 있음(거래내역 있는 자산은 [수정]/[삭제] 숨김) |
| **Excel P1** | import의 `category` 재계산은 해결됐고 `updatedAt` 재발급은 의도된 동작. 나머지는 미결 |
| **Release Guard CI 자동 실행** | 현재 `npm run release-guard` 수동 실행뿐. 이 저장소에는 lint/test/e2e CI 워크플로 자체가 없다 |
| 보류 | Bond 상세 · Cash 구조 · CORS_PROXIES 6중 호출 · backfill dedupe · Sync 10초 polling · 오프라인 MC Safety BLOCK |

**⚠️ 다음에 APP_SHELL(index.html · js/01~14)을 고치면 릴리스 때 CACHE_NAME과 appVersionLabel을 함께
올려야 한다.** `npm run release-guard`가 잊었을 때 알려준다 — **FAIL을 통과시키려고 버전만 올리지 말고,
정말 릴리스할 준비가 됐는지 먼저 판단할 것.**

`.claude/launch.json`은 이번에도 커밋하지 않았다(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 51~53: Release Guard + 엑셀 복원 경로 정상화 **→ v215로 전달됨**

**커밋** `f222ac0` "ci: add service worker release guard" · `713f460` "fix: restore category,
acquisition fx rate and asset id from excel" — push 완료.

> **⚠️ 지금 상태: `npm run release-guard`는 FAIL이 정상이다.** Phase 53이 APP_SHELL(js/01·js/12)을
> 바꿨는데 PM이 v215 bump를 아직 승인하지 않았다. Guard가 그걸 정확히 감지하고 있는 것이며,
> **통과시키려고 임의로 버전을 올리지 말 것.** 승인이 나면 v214 → v215 bump가 이번 수정을 사용자에게
> 전달하는 마지막 단계다.

### Phase 51 — Release Guard 강화 (`scripts/verify-sw-release.js`)

Phase 50에서 **v213 이후 다섯 Phase가 APP_SHELL을 바꿨는데 CACHE_NAME이 멈춰 있어 아무것도 전달되지
않았던 사건**의 재발 방지. 기존 검사는 두 버전 문자열이 서로 *일치*하는지만 봐서 둘 다 v213으로
멈춘 상태를 통과시켰다.

- **판단은 실제 파일 내용으로 한다.** 지금 CACHE_NAME이 sw.js에 등장하게 된 커밋(git pickaxe `-S`)을
  찾고, 그 이후 APP_SHELL 파일이 바뀌었는지 본다(작업 트리 포함). CACHE_NAME이 이력에 없으면
  "지금 올리는 중"으로 보고 통과.
- **오탐 방지가 이 검사의 수명을 좌우한다.** `.js`는 espree 토큰 스트림 비교(주석은 토큰이 아니라
  자연히 빠지고, 문자열 안의 `//`는 코드로 남는다), `.html`은 script/style 바깥 HTML 주석만 제거.
  espree가 없으면 원본 비교로 **더 많이 잡는 쪽**으로 degrade한다.
- **테스트는 진짜 git 저장소를 만들어 실제 스크립트를 프로세스로 실행한다**(`test/sw-release-guard.test.js`,
  14개). 그러려고 루트만 `SW_RELEASE_GUARD_ROOT`로 주입 가능하게 했다 — 값을 주지 않으면 예전과 동일.
- 실제 이력 검증: `2743c90`(v213 직후) PASS · `23091d7`/`35ff9ff`(변경이 묻혀 있던 시점) **FAIL**,
  파일 목록까지 실제와 일치 · `6de5a68`(v214 직후) PASS.
- **`npm run release-guard`** 로 실행한다. **아직 CI에서 자동으로 돌지 않는다** — 이 저장소에는
  lint/test/e2e를 도는 워크플로 자체가 없다(`update-ticker-master.yml` 하나뿐). `npm test`에 넣지
  않은 이유: APP_SHELL을 고치는 순간부터 릴리스까지 계속 빨갛게 되어 사람이 실패를 무시하게 된다.

### Phase 52 — V1.0 Release Blocker 감사 (제품 코드 0건)

**B·C·D·E는 서로 다른 버그가 아니라 한 뿌리의 4가지 증상**이었다: 엑셀 가져오기가 행마다
`makeAsset()`으로 자산을 **새로 만들어서**, 시트에 있어도 읽지 않는 값은 버리고 없는 값은 다시 추론한다.

| 판정 | 항목 |
|---|---|
| 🔴 **V1.0 BLOCKER** | Excel `category` 미복원 · `buyRate` 미복원 · `id` 재발급 |
| 🟡 NON-BLOCKER | identity split(UI는 이미 막혀 있음 — 거래내역 있는 자산은 [수정]/[삭제] 숨김) · Return Key 수정 UI(확인 가능 + workaround 2개) |
| 🔵 V1.1 | legacy positionSource 확정 UX |

### Phase 53 — 엑셀 복원 경로 정상화 (BLOCKER 3건 해결)

**Excel 자산목록 시트: 17열 → 19열.** 추가는 두 개뿐이고 `자산군(자동분류)`는 이미 있던 칸을 재사용.

| 위치 | 컬럼 | 비고 |
|---|---|---|
| 매수단가 다음 | **`취득환율(매수시점)`** | 외화만 기록, 원화는 빈 칸. 별칭 `취득환율`/`buyRate`도 읽음 |
| 맨 끝 | **`id`** | 사용자가 손댈 값이 아니라 끝에 둠. 별칭 `ID`/`Id` |

**보존 정책 (js/01의 `sanitizeAssetCategory` / `sanitizeAssetId` / `sanitizeBuyRate`)**

- **category** — 앱이 아는 7종(`ASSET_CATEGORIES`: 주식·ETF·채권·현금·부동산·원자재·암호화폐)만 복원.
  그 외는 `undefined` → 예전처럼 자동분류. **검증은 엑셀 경로에서만 한다** — `makeAsset` 안에서
  검증하면 자산 폼의 "직접 입력"으로 사용자가 타이핑한 분류를 앱이 조용히 바꾸게 된다.
- **id** — 빈 칸/100자 초과면 새로 발급. **한 파일 안에서 같은 id가 두 번 나오면 뒤쪽에 새 id**를 준다.
- **buyRate** — 0·음수·비수치는 저장하지 않는다(0이면 매입원가가 0이 되어 수익률이 무한대).

**구형 엑셀 하위호환** — id/취득환율 칸이 없는 파일도 정상 import된다. id는 새로 발급, buyRate는
기존 폴백(오늘 환율), **없던 값을 추정해 만들지 않는다.** `e2e/53`이 컬럼을 지운 파일로 실제 검증한다.

**해결 확인(실측)**: 원자재·암호화폐 포함 8종 category 유지 · 원화 현금 잔고 5,000,000 유지(거래원장
100에 안 끌려감) · [추가하기] 복제 소멸 · buyRate 1,200 유지(오늘 환율 1,450 미사용) · 왕복 후 id 동일 ·
클라우드 최초 페어링 중복 소멸 · 대시보드/소유자별 합계·결정론적 집계·**Monte Carlo 입력** 전부 불변.

**⚠️ Golden Reference는 직접 검증하지 못했다.** `자산관리_2026-09-06_v-1.xlsx`는 저장소에 없다
(사용자 개인 데이터). 대신 Golden 구조를 고정하는 기존 `e2e/46` 테스트 15 통과 + 대표 자산 조합으로
같은 항목을 왕복 검증했다. **실제 파일이 확보되면 그것으로 한 번 더 돌려볼 것.**

**positionSource는 이번 Phase에서 변경하지 않았다.** 엑셀 컬럼을 추가하지 않았으므로 **덮어쓰기에서는
여전히 값이 지워진다**(추가하기는 Phase 50대로 보존). `e2e/53`이 이 상태를 "고쳤다"가 아니라
"지금 이렇다"로 고정해 두었다. id가 보존되므로 이제 컬럼 없이 기존 자산에서 이어받는 방법이 생겼지만
**그건 새 규칙이라 PM 승인 없이 넣지 않았다.**

### 🟡 남은 이슈 — 평가금액 0 자산이 엑셀 내보내기에서 제외된다

`js/12` 내보내기의 `Math.round(calcRow(a).curAmount) !== 0` 필터. **이건 버그가 아니라 의도된 설계다** —
주석이 "전량 매도 종목과 시세 미입력 자산 두 경우를 다 걸러내려고" 평가금액 기준으로 했다고 명시한다.
그런데 Phase 53으로 엑셀이 복원 경로로서 신뢰할 만해진 지금은 그 의도가 **복원과 충돌**한다.

| 0원이 되는 경로 | 실측 |
|---|---|
| 자산 폼 현재가에 **`0`을 직접 입력** | 통과됨(수량 0·매수단가 0은 막힘). 현재가 **빈칸**이면 매수단가로 채워져 안전 |
| **전량 매도**된 종목 | 수량 0으로 남음(삭제하지 않는 기존 정책) |
| 환율 0 | **도달 불가** — 로드·입력·클라우드 전부 `> 0` 가드가 있고 시세 실패는 현재가를 덮어쓰지 않는다 |

**엑셀 덮어쓰기로 복원하면 그 자산들이 앱에서 사라진다**(실측: 자산 5개 → 1개). 수량 0 자산은
매입금액도 0이라 실질 손실이 없지만, **수량 > 0 인데 현재가 0인 자산은 총매입금액이 함께 사라져**
전체 손익·수익률이 달라진다(실측: 총매입 20,000 → 10,000). **[추가하기]와 JSON 백업에서는 보존된다.**

→ **🟡 V1.0 NON-BLOCKER** (트리거가 "현재가에 0을 직접 입력"이고, 그 자산은 이미 화면에 0원으로
보이며, 완전 복원 수단인 JSON이 따로 있다). 최소 수정안은 필터를 `curAmount === 0 && quantity === 0`
으로 좁히는 것 — 전량매도 제외라는 원래 의도는 지키면서 보유 자산은 남는다. **PM 미승인, 구현 금지.**

`.claude/launch.json`은 이번에도 커밋하지 않았다(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 50: Hybrid SoT를 동기화에 연결 + **🚀 v213 → v214 릴리스**

**커밋** `0d89180` "fix: enforce hybrid position source for asset positions" ·
`2dae3b8`(인계장) · **`6de5a68` "release: bump service worker cache to v214"** — 전부 push 완료.

### ✅ v213 → v214 캐시 갱신 실측 (릴리스 완료 근거)

**"캐시를 지우면 된다"로 끝내지 않았다.** 진짜 v213 릴리스 파일(`2743c90`)로 캐시를 만든 뒤,
**캐시를 그대로 둔 채** v214를 배포하고 앱을 다시 여는 것만으로 확인했다.

| 단계 | 캐시 | 화면 | 47-F | 49 | 50 |
|---|---|---|---|---|---|
| ① v213 사용자 | `…-v213` | v213 | 없음 | 없음 | 없음 |
| ② 다시 연 뒤 | **`…-v214` 하나만** | **v214** | ✅ | ✅ | ✅ |
| ③ 첫 방문자 | `…-v214` | v214 | — | — | ✅ |

서빙된 v214 코드에서 동작까지 확인: 48-A 자동판별 키 엑셀 빈칸(계산키는 KOSPI) · 49 거래원장이
만든 자산 `ledger`/허용값 2개 · 50 P0-1 manual 수량 보존(10, 거래원장은 40) · 50 P0-2
`LEDGER_WITHOUT_TX` 탐지 + 자동삭제 없음 + 부동산은 정상.

이 검증은 `playwright.config.js`와 **같은 DNS 차단 인자**로 수행해 **Production Worker/외부 API
요청 0건**이었다(외부 시도 201건 전부 `ERR_NAME_NOT_RESOLVED` — 기기를 떠나지 못함).
스크립트는 scratchpad에 있고 커밋하지 않았다(파일을 디스크에서 교체하는 방식이라 상시 spec으로
두면 다음 버전 bump 때 깨진다).

> **⚠️ 이 릴리스가 중요한 이유**: v213 이후 커밋된 제품 코드(47-E · 47-F · 48-A · 49 · 50)는
> **APP_SHELL이 v213 캐시에 갇혀 실제 사용자에게 전달되지 않고 있었다.** Phase 50 브라우저 검증 중
> 실측으로 확인했다(v213 캐시가 있는 상태에서 새 `index.html`이 서빙되지 않음 → 캐시를 지우자 나타남).
> 각 Phase 지시가 "SW 재bump 금지"였기 때문에 생긴 누적이며, **v214 bump 한 번으로 다섯 Phase 분이
> 함께 전달된다.** 앞으로도 APP_SHELL 파일(index.html · js/01~14)을 고쳤으면 릴리스 시점에
> CACHE_NAME을 올려야 사용자에게 닿는다 — **코드가 정상인 것과 사용자가 그 코드를 받는 것은 별개다.**

### P0-1 — 거래원장이 무엇을 덮어써도 되는가

**원인**: `syncAssetsFromTransactions`([js/06:172](js/06-transactions.js#L172))는 **매 부팅마다**
실행되면서([js/14:181](js/14-settings-boot.js#L181)) 매칭되는 포지션의 수량/취득가/취득환율을 자산에
덮어써 왔다. 같은 소유자·계좌·티커(또는 이름)를 가진 거래가 하나라도 생기는 순간부터, 사용자가 자산
화면에서 직접 입력한 값은 다음 부팅에 조용히 사라졌다.

**수정**: 원화 현금 가드 바로 아래 **한 줄**.

```js
if (asset && asset.positionSource === 'manual') return;
```

| 원천 | 수량·취득가·취득환율 | 이번 변경 |
|---|---|---|
| `ledger` | 거래원장이 원천 | **무변경**(기존 정상 동작 유지) |
| `manual` | 자산 마스터가 원천. 전량매도 시 수량 0 처리도 안 함 | **이번 Phase의 유일한 데이터 동작 변경(PM 승인)** |
| 없음(legacy) | 이 가드에 걸리지 않음 → 예전과 완전히 동일 | **무변경** |

**legacy를 전부 ledger로 강제하는 방식은 쓰지 않았다.** 아무것도 하지 않아 동작이 그대로 유지된다.

### P0-2 — 어긋난 상태는 "탐지"만 한다

`assessPositionConsistency(asset)` — **쓰기가 한 줄도 없는 순수 조회 함수.**

| 상태 | 판정 |
|---|---|
| `ledger`인데 매칭 거래 없음 | `LEDGER_WITHOUT_TX` |
| `manual`인데 매칭 거래가 있고 **값이 어긋남** | `MANUAL_WITH_TX` |
| `manual` + 거래 없음 / 값 일치 · 원화현금 · **legacy** | `OK`(문제 아님) |

**"거래내역이 없다 = 고아"라는 단순 규칙은 절대 만들지 않는다** — 부동산·원화현금·직접등록 자산은
거래가 없는 것이 정상이라, 그 규칙은 멀쩡한 자산 다수를 문제로 표시한다. 매칭 키는
`syncAssetsFromTransactions`와 **똑같은 것**을 쓴다(두 곳이 갈라지면 "동기화는 건드리는데 화면은
문제없다고 말하는" 상태가 된다). 취득가는 상대오차 1e-9 허용치(나눗셈 끝자리 흔들림 방지).

**금지 유지**: 자산 자동 삭제 · quantity/buyPrice/buyRate 자동 0 · positionSource 자동 변경 ·
owner/accountType/ticker 자동 변경.

**UI**: 기존 자산 상세 모달 안 **한 줄**(`#assetDetailPositionNotice`, 수량/매수단가 바로 아래).
새 카드/탭/진단 화면 0개, **자동 해결 버튼 0개** — 어느 쪽 값이 맞는지는 앱이 아니라 사용자만 알기
때문에 문구도 단정하지 않고 확인만 요청한다. 375px 다크 실측: 14px / amber-400 / 가로스크롤 없음.

### Excel merge 보존

`mergeAssetsForAppend`가 `{...incoming, id: 기존id}` 형태라 기존 `positionSource`를 잃던 문제
(Phase 49의 알려진 한계)를 막았다. **엑셀 시트에 이 칸이 없으므로 "파일에 값이 없다"는 "manual이다"가
아니라 "이 파일은 그 사실을 담지 않는다"는 뜻이다.** 값이 없으면 기존 값 보존, 파일이 값을 담고 있으면
다른 필드와 똑같이 파일이 이긴다. **schema 변경 0건.** Phase 48-A 규칙(자동 판별 Key → 엑셀 빈칸,
사용자 override → 기록) 그대로.

### 불변성 (실측)

**데이터**: ticker · owner · accountType · name · currency · category · role · rateMatchOverride ·
customScenarioRates · id, 그리고 **ledger/legacy 자산의 수량·취득가·취득환율 전부 불변.**
유일한 의도된 변경은 manual 자산이 잘못된 overwrite에서 보호되는 것 — 저장된 데이터를 고치는 게
아니라 **다음 부팅부터 되돌아가지 않을 뿐**이다(되돌리려면 그 한 줄을 빼면 된다).

**계산**: 적용 Return Key와 3개 시나리오 수익률이 세 원천 상태에서 동일(숫자를 테스트에 베끼지 않고
`SCENARIO_RATE_PRESETS`에서 읽어 비교). 결정론적 집계(`getProjectionGroupStats`)와 **Monte Carlo 입력**
(`assetOrder`/`weight`/`muAnnual`/`sigmaAnnual`/`errors`)이 동기화 전후 완전 동일.
MC는 시뮬레이션이 아니라 **엔진 입력**을 비교했다 — 입력이 같으면 결과는 구성상 같고, 원인 지점을
정확히 짚는다.

### 테스트

`npm test` **179/179** · `eslint` **0** · Release Guard **PASS(v214)** · `e2e/52` **17/17** ·
전체 e2e **498/498 — 실패 0건, 신규 회귀 0건** · **Production Worker/외부 API 요청 0건**(Phase 47-G 유지).

> 실행 중 1건이 처음 실패했으나 **테스트 픽스처 오류였고 제품 버그가 아니었다** — 거래의 환율 필드명은
> `rate`가 아니라 **`appliedRate`**([js/06:24](js/06-transactions.js#L24)).

### 🔴 다음 Phase 후보 (PM 승인 대기 — 임의 착수 금지)

| 항목 | 내용 |
|---|---|
| **legacy source 확정 UX** | 앱이 추정하지 않고 **사용자가 상세 모달에서 한 번 선택**(ledger/manual). 선택하지 않으면 기존 상태 유지, 선택 전에는 legacy 동작을 바꾸지 않는다. **PM이 좋은 후보로 인정했으나 이번 릴리스에 포함하지 않음** |
| P1 | Excel import의 `category` 재계산 · `id`/`updatedAt` 재발급 · `buyRate` 미포함 · ticker/owner/accountType 변경 시 자산 분열 |
| F-4 | Return Key **수정** UI(현재는 보기만 가능) |
| 보류 | Bond · Cash 구조 · CORS_PROXIES 6중 호출 · backfill dedupe · Sync 10초 polling · 오프라인 MC Safety BLOCK |

**legacy 자산은 여전히 보호받지 못한다**(표식이 없어 예전처럼 덮어써진다). 의도된 선택이다 — 원천을
모르는 자산을 추정해 보호하면 실제로는 거래원장이 맞는 자산의 값을 틀린 채로 굳혀 **새 P0을 만든다.**

`.claude/launch.json`은 이번에도 커밋하지 않았다(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 49: positionSource 도입 **v213 유지**

**커밋** `9f90763` "feat: record whether each asset's position comes from the ledger or manual entry" — push 완료.

### 무엇을, 왜

Phase 48 감사가 확정한 Hybrid SoT가 **코드 어디에도 적혀 있지 않다**는 것이 P0-1/P0-2를 못 고치던
진짜 이유였다. `syncAssetsFromTransactions`는 "지금 매칭되는 거래가 있는가"만 볼 수 있어서
**거래가 있었다가 사라진 자산(고아)** 과 **애초에 거래가 없던 자산(부동산·현금·최초등록)** 을
구분하지 못한다. 자산에 표식 한 필드를 더해 그 구분을 명시적으로 남겼다.
**이번 Phase는 "적어 두는 것"까지이고 실제 sync 동작은 전혀 바꾸지 않았다.**

### positionSource 사양 (PM 승인 완료)

| 항목 | 내용 |
|---|---|
| **저장 위치** | 자산 객체 `state.assets[]`의 필드 하나 |
| **허용값** | **정확히 `'ledger'` \| `'manual'` 둘뿐.** 3번째 값 추가 금지 |
| **값 없음(`undefined`)** | 세 번째 값이 **아니다** — "아직 표시되지 않았다"는 뜻. `rateMatchOverride`("빈 값=자동판별")·`customScenarioRates`("필드 없음=시스템 기본")가 이미 쓰는 **필드-존재 의미 체계**(Phase 29-B) 그대로. 그래서 스키마가 2-value로 유지된다 |
| **영속화** | `persistAssets` 화이트리스트 · `buildSyncBlob` · `normalizeImportedAsset` |

**생성은 "사실이 만들어지는 순간" 딱 두 곳뿐이다.**

| 경로 | 값 |
|---|---|
| `syncAssetsFromTransactions`가 포지션에서 **자산을 새로 만들 때**([js/06:172](js/06-transactions.js#L172)) | `'ledger'` |
| 자산 폼("최초등록")의 **생성 분기**([js/07](js/07-table-render-modals.js)) | `'manual'` |

**일부러 찍지 않은 곳** — sync의 *기존 자산* 갱신 분기 · 자산 폼의 *수정* 분기 · Excel import ·
Cloud merge. 특히 자산 폼 수정 분기는 `payload`에 넣지 않고 `{ ...oldAsset, ...payload }`를 그대로
뒀다. **넣었다면 거래원장에서 태어난 자산을 이 화면에서 열고 저장만 해도 `'manual'`로 뒤집혀
P0-1/P0-2의 판단 근거가 그 자리에서 오염된다.** `e2e/51` B-2가 이 지점을 고정한다.

**추론 금지** — ticker·category·owner·accountType·rateMatchOverride·assetCharacter 중 무엇도 이 값을
결정하는 데 쓰지 않는다. **마이그레이션 0건**(legacy 자산은 값 없이 그대로).

### 데이터 불변성 (실측)

같은 자산을 `ledger`/`manual`/값없음 세 상태로 만들어 **백업·동기화 왕복까지 통과시킨 뒤**
positionSource만 빼고 **JSON 문자열 단위 완전 일치** 확인 — ticker·owner·accountType·quantity·
buyPrice·**buyRate**·currency·category·role·rateMatchOverride·id 전부 불변. 계산도 4개 대표 자산
× 3 시나리오에서 **적용 키·수익률이 세 상태 모두 동일**(숫자를 테스트에 베끼지 않고 프리셋에서
직접 읽어 비교). KOSPI 앵커 상속 · BOND 카테고리 · UNRESOLVED→0 전부 유지.

### 테스트

`npm test` **179/179** · `eslint` **0** · Release Guard **PASS(v213)** · `e2e/51` **11/11** ·
전체 e2e **481/481 — 실패 0건, 신규 회귀 0건**. Phase 47-G 격리 유지 — **Production Worker/외부 API 0건.**

> 테스트 중 3건이 처음 실패했으나 **전부 테스트 픽스처 오류였고 제품 버그가 아니었다.** 기대값을
> 완화하지 않고 사실에 맞게 고쳤다: ⓐ **삼성전자의 적용 키는 `005930.KS`가 아니라 `KOSPI`다**
> (Phase 47-A에서 전용 프리셋 폐지 → 판별 자체가 지수 키로 떨어짐) ⓑ **`buyRate`는 `makeAsset`이
> 만드는 값이 아니라 거래원장 동기화가 채우는 값**이라 왕복 경로로 검증하도록 변경 ⓒ 수정 모달
> 진입 함수는 `openModal('edit', id)`.

### 알려진 한계 (숨기지 않고 기록)

- **Excel import 자산은 값이 없다.** PM §7 "컬럼 추가 금지"를 지킨 결과이며, 값 없음 = 현행 동작
  그대로라 안전하다.
- **`mergeAssetsForAppend`가 `{...incoming, id: 기존id}` 형태라 기존 `positionSource`를 잃는다.**
  Excel 의미 변경 금지에 걸려 Phase 49에서는 손대지 않았다. → **Phase 50 검토 대상.**

### P0-1 / P0-2 착수 조건

- **신규 자산은 이제 스스로 출처를 말한다.** legacy 자산에는 아직 표식이 없다.
- legacy에 추측을 넣을 필요는 없다 — `isTransactionTracked(a)`([js/06:211](js/06-transactions.js#L211))가
  "지금 매칭되는 거래가 있는가"라는 **사실**을 답한다. **단, 위 상시 정책 5항대로 그것을
  positionSource의 영구 대체값으로 삼지 않는다.**
- 저장된 표식의 고유한 가치는 **"거래가 있었다가 사라진 자산"을 "애초에 거래가 없던 자산"과
  구분하는 그 한 경우** — 정확히 P0-2가 막혀 있던 지점이다.
- 진행 순서: **표식 있으면 표식 우선 → 없으면 `isTransactionTracked` 사실 판정 → 그래도 모호하면
  건드리지 않고 보존.** 자동 삭제/0 만들기는 여전히 금지.

`.claude/launch.json`은 이번에도 커밋하지 않았다(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 48 SoT 감사(코드 0건) + Phase 48-A: P0-3 수정 **v213 유지**

**커밋** `23091d7` "fix: stop excel round-trip from promoting auto-resolved return keys to user overrides" — push 완료.

### Phase 48 — F-3 Source of Truth 전면 감사 (제품 코드 변경 0건)

핵심 질문 *"사용자가 입력한 사실 데이터와 설정이 의도하지 않게 변하지 않는가?"* → **NO.**
18개 충돌 시나리오를 실제 state 조작으로 전수 재현했다.

**P0 (실제 데이터 손실 / 의미 변경)**

| | 문제 | 재현 |
|---|---|---|
| **P0-1** | Excel 자산 replace의 quantity/buyPrice가 **다음 부팅에 조용히 되돌아감** (99주 → 10주). `syncAssetsFromTransactions`가 매 부팅 실행([js/14:181](js/14-settings-boot.js#L181)) | S1·S2·S15 |
| **P0-2** | 거래 overwrite / Excel replace / **Cloud pull**에서 거래에 없어진 자산이 옛 수량 그대로 잔존 → 화면·KPI·Projection·MC·Risk 전부 과대. 고아 방어는 **거래 1건 삭제 경로에만** 있다([js/06:822](js/06-transactions.js#L822)) | S14 |
| **P0-3** | Excel 왕복이 자동 판별 Return Key를 사용자 override로 승격 | S7 → **48-A에서 해결** |

**P1**: Excel import가 `category` 재계산(주식→ETF, S4) · `id`/`updatedAt` 재발급(S5·S17) ·
ticker/owner/accountType 한 글자 차이로 자산 분열(S13) · Excel이 `buyRate`를 담지 않음.

**정상 확인된 것**: Cloud Sync 충돌은 **명시적 정책**이다(id + `updatedAt` LWW + `lastSyncedIds` baseline으로
"삭제 vs 신규" 구분, 5가지 조합 실측 전부 의도대로). 거래 모달의 빈칸 보호(Phase 30)와 JSON 복원의
override 보존(Phase 47-E)도 정상. 원화 현금 보호도 정상(S11).

**구조 요약**
- `category`가 **4개 역할을 겸한다**: 화면 분류 / 시세조회 대상(`NON_TRADABLE_CATEGORIES`) /
  Risk Universe(`RISK_ELIGIBLE_CATEGORIES`) / Projection 그룹. **그래서 Excel의 category 재계산이 위험하다.**
- **Risk Universe ≠ Rebalance Universe** — 목적이 달라 통합하지 않는다.
- **완전 복원 수단은 JSON 백업 하나뿐이다.** 거래백업은 원장만, Excel은 자산+수익률만 담는다.
- **"최초등록"은 UI 용어(자산 추가)이고 `origin:'initial'` 거래와 다른 기능이다.** 이름만 같다.
- **field-level split**: `currentPrice`/`role`/Return Key는 분리 안전. **`quantity`+`buyPrice`+`buyRate`는
  반드시 하나로 묶어야 한다**(같은 거래 집합에서 동시에 나오므로 섞이면 손익이 무의미). ticker/owner/
  accountType/name도 **매칭 키**라 반드시 함께.
- **이행 권고(B안)**: 자산에 `positionSource`(`'ledger'`|`'manual'`) 표식 1개를 더해 지금의 Hybrid를
  **명시적으로** 만든 뒤 P0-1/P0-2를 푼다. **표식 없이 고아 자산을 자동 정리하면 부동산·현금·최초등록
  자산을 잘못 0으로 만들어 새 P0을 만든다.** ← 아직 미승인, 구현 금지.

### Phase 48-A — P0-3 수정 (이번 Phase의 유일한 구현)

**원인**: `js/12` 엑셀 export의 대표매칭 칸이 `resolveAssetGroupKeyDetail(a).key`(지금 적용 중인 키)를
찍었다. 그 값에는 사용자 지정과 자동 판별이 섞여 있어, 재업로드하면 `makeAsset`이 그것을
`rateMatchOverride`로 저장해 **자동판별이 사용자 지정으로 굳었다.**

**수정**: `'대표매칭(수익률연동키)': sanitizeRateMatchOverride(a.rateMatchOverride) || ''` — **저장된
오버라이드 원본값만 적고 없으면 빈 칸.** Phase 29-B가 수익률 시트에서 이미 쓰는 규칙 그대로다.

**내보내기만 바꿨다. 가져오기는 그대로 뒀다** — 예전 파일에 찍힌 자동 판별값이 사용자가 적은 것인지
예전 export가 찍은 것인지 **현재 schema로는 구분할 수 없어서**, 임의로 추정해 지우지 않고 보존한다
(**알려진 legacy 모호성**, `e2e/50` 테스트 D가 이 사실 자체를 고정한다).

**부작용 없음 확인**: 자동 판별 자산의 계산 키·수익률은 왕복 전후 동일(KOSPI 7%), 사용자 지정은
그대로 유지, `customScenarioRates`·owner·계좌·수량·매수단가 전부 불변.

**엑셀 칸이 비어 보이는 것에 대해**: 적용 중인 기준은 이제 **자산 상세 모달의 "장기 수익률 가정"
블록**(Phase 47-F)에서 자동/사용자 구분과 함께 볼 수 있다. 그 정보를 엑셀 칸에 다시 섞으면 승격
문제가 되살아나므로 **의도적으로 내보내지 않는다.**

**검증 방식이 중요하다**: `e2e/50`은 규칙을 테스트에 베껴 쓰지 않는다. 실제 `#exportExcelBtn`을 눌러
만들어진 워크북을 읽고(테스트에서만 `XLSX.writeFile`을 가로챔), 그 파일을 base64→임시파일로 만들어
**실제 `#excelFileInput`에 올려** 왕복시킨다. 규칙을 복사한 테스트는 규칙이 바뀌어도 안 깨진다.

### 테스트

`npm test` **179/179** · `eslint` **0** · Release Guard **PASS(v213)** · `e2e/49` **4/4** ·
`e2e/50` **6/6** · 전체 e2e **470/470 — 실패 0건, 신규 회귀 0건**.
Phase 47-G 네트워크 격리 유지 — **Production Worker/외부 API 요청 0건**.

### 🔴 남은 미결 (PM 결정 대기 — 임의로 손대지 말 것)

| 항목 | 상태 |
|---|---|
| **P0-1** quantity/buyPrice가 부팅 때 되돌아감 | 미해결. `positionSource` 표식 승인 필요 |
| **P0-2** 고아 자산 | 미해결. 고아 정의 후보 O-1~O-4 중 미확정(**O-3=baseline 방식 또는 O-4=UI 표시만** 권고) |
| P1 Excel category 재계산 / id·updatedAt 재발급 / buyRate 미포함 | 미해결 |
| P1-3 ticker·owner·accountType 변경 시 자산 분열 | 미해결 |
| F-4 Return Key **수정** UI | 미해결(보기만 가능). `populateRateMatchOverrideOptions`([js/06:541](js/06-transactions.js#L541)) 재사용 가능 |
| Cash 입력경로 통일 | **현행 유지 권고**(USD를 assets로 옮기면 환차손익 계산 능력 상실) |
| Bond | **P0-1 SoT 확정 후 착수**(시간축 이벤트 = 원장 구조) |
| CORS_PROXIES 6중 동시 호출 / backfill ticker dedupe / Sync 10초 polling / 오프라인 MC Safety BLOCK | 보류 |

**다음 구현 순서 권고**: ① `positionSource` 표식(마이그레이션 불필요) → ② P0-1/P0-2 → ③ 고아 정의 →
④ Backup/Restore 명칭 명확화 → ⑤ Excel category/id → ⑥ F-4 수정 UI → ⑦ Cash 설명 → ⑧ Bond.

`.claude/launch.json`은 이번에도 커밋하지 않았다(상시 규칙).

---

## 🔴 상시 개발 정책 — E2E는 Production API/Worker를 호출하지 않는다

**이 정책은 특정 Phase의 산물이 아니라 이 프로젝트의 상시 기준이다. 새 E2E를 쓰기 전에 먼저 읽는다.**

1. **일반 E2E 테스트는 Production API/Worker를 호출하지 않는다.** 테스트 브라우저는 `playwright.config.js`의
   `--host-resolver-rules`로 DNS가 localhost와 앱 셸 CDN 3곳(cdn.tailwindcss.com / unpkg.com /
   cdn.jsdelivr.net)으로 제한돼 있다. 이 허용 목록에 **시세·환율·Worker 호스트를 추가하지 않는다.**
2. **외부 연결 자체를 검증해야 한다면** 일반 E2E에 섞지 말고 **별도의 Integration/Connectivity 테스트로 분리**한다.
   그리고 **그런 테스트는 반복 실행하지 않는다**(1회 수동 실행).
3. **어떤 경우에도 `--repeat-each` / stress 반복 / 동일 spec 수십 회 반복 / 백그라운드·포그라운드 동시
   실행을 하지 않는다.** 마지막 항목은 두 프로세스가 같은 dev server를 공유해 false failure를 만든다(실제로 겪음).
4. 가격 이력이 필요한 테스트는 `fixtures.seedPriceHistory(page, [extraTickers])`로 **결정론적 합성 시계열**을
   앱의 당일 캐시에 넣는다. 실제 시세를 부르지 않는다.
5. **`e2e/49-network-isolation.spec.js`의 기대값을 완화하지 않는다.** 이 테스트가 깨지면 테스트가 낡은 것이
   아니라 **테스트가 다시 실제 인프라를 때리고 있다는 뜻**이다.

---

## 최근 세션 요약 (2026-09-07) — 🔴 Cloudflare 100k/day 소진 사건 + Phase 47-G: E2E 네트워크 격리 **v213 유지**

**커밋** `2b49d05` "test: isolate e2e from production cloudflare workers and price APIs" — push 완료.
**제품 코드·Worker 코드 변경 0건**(테스트 인프라만).

### 사건

Cloudflare Workers Free 계정의 **일일 요청 한도 100,000건(계정 전체, 세 Worker가 공유)을 실제로 소진**해
초과 메일이 반복 발생했다. 긴급 조사(READ-ONLY) 결과 원인은 **내가 실행한 E2E 테스트**였다.

### 원인 — 실측

1. **E2E에 네트워크 mock이 전혀 없었다.** `page.route`/`abort`/`fulfill`/`setOffline` 검색 결과 **0건**.
   `playwright.config.js`의 `baseURL: localhost:8644`는 **정적 파일만** 로컬이고, 앱 코드는 그대로 실행되어
   **production Worker URL을 직접 호출**했다.
2. **깨끗한 앱 부팅 1회 = own-worker(asset-manager-proxy) 요청 26건**(브라우저 network 로그 실측, 전부 200).
   내역: 환율 1 + 보유종목 시세 5 + 리스크 1y 4 + 소급 2y 5 + 지수·매크로 11.
3. **Playwright는 테스트마다 새 컨텍스트(빈 localStorage)를 준다** → 매 테스트가 샘플 자산 시딩 →
   `bootApp()` → `refreshPricesAndRates()` 전체 실행. **테스트 1건 = 페이지 1회 로드 = 26건.**
4. **전체 e2e 1회 ≈ 460 테스트 × 26 ≈ 12,000건.** 이번 세션에 전체 e2e 약 10회 + 부분/변이/스트레스 반복
   → **추정 160,000~172,000건** (한도의 1.6~1.7배).

**증폭 구조**: `CORS_PROXIES`(js/01)의 **첫 번째가 own-worker**이고 6개를 **동시에 발사**한다
(`Promise.any`). 다른 프록시가 이겨도 own-worker 요청은 이미 나간 뒤다. 국내 티커는
`raceFetchNaverKr`와 `raceFetchYahooStooq`를 **동시에** 시작하므로 **티커 1개당 own-worker 2건**이다.

**앱 자체에는 무한 retry / timer 중복 / event listener 중복이 없다**(재진입 가드·1분 가드 정상 확인).
시세 경로에 재시도 없음. Sync 폴링은 테스트에서 `syncState.enabled=false`라 요청을 만들지 않는다.

### Phase 47-G에서 한 일 — DNS-level isolation

`playwright.config.js`의 `use.launchOptions.args`에 한 줄:
```
--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1,
                      EXCLUDE cdn.tailwindcss.com, EXCLUDE unpkg.com, EXCLUDE cdn.jsdelivr.net
```

**`page.route`가 아니라 브라우저 실행 인자를 쓴 이유 두 가지** — ① spec 48개의 import를 하나도 건드리지
않고 config 한 곳으로 끝난다 ② 개별 테스트가 `page.unroute`로 **우회할 수 없다**(구조적 보장).
EXCLUDE 목록은 `index.html`이 `<script>`로 로드하는 앱 셸 CDN 3곳뿐이다 — 이게 없으면 Chart.js/lucide/
xlsx/Tailwind가 로드되지 않아 앱 자체가 뜨지 않는다.

**검증(요청 로그 관측, 주석·문자열 검색 아님)** — `e2e/49-network-isolation.spec.js` 4/4:
`*.workers.dev` / `asset-manager-proxy` / `keymaster` / Sync Worker / Yahoo / Naver / Stooq /
allorigins / corsproxy.io / codetabs / r.jina.ai / exchangerate **12패턴에 대해 응답을 받은 요청 0건**,
시도된 요청은 전부 `ERR_NAME_NOT_RESOLVED`. 응답을 받은 외부 호스트는 허용 목록 3곳 외 **0개**.

> 앱 코드를 그대로 뒀으므로 브라우저 **내부 시도**는 남는다. 중요한 건 DNS가 실패해 **패킷이 이 기기를
> 떠나지 못한다**는 것이다 — Cloudflare에 도달하는 요청은 0건이다. e2e/49 테스트 1이 이 둘을 구분해 검증한다.

### 결정론적 price-history fixture

격리 직후 11건이 실패했는데, 테스트가 틀려서가 아니라 **앱이 원래 그렇게 동작하기 때문**이다:
`buildMonteCarloInputFromState`(js/16)는 **가격 이력 조회를 Safety 판정보다 먼저** 하고, 위험자산 이력이
없으면 σ를 0으로 채우지 않고 `errors`를 반환하면서 **`safety` 객체 자체를 만들지 않는다.** 그래서
"목표비중 합계 90%" 같은 데이터와 무관한 BLOCK 판정조차 화면에 뜨지 못했다.

해결: `fixtures.seedPriceHistory(page, extraTickers)` — 252일 결정론적 합성 시계열(선형합동 의사난수,
연 σ≈18%)을 `state.riskHistoryCache`에 직접 넣는다. `getCachedDailyCloses`(js/09)는 **당일 캐시가 있으면
네트워크를 아예 타지 않으므로** "요청 0건 + 계산 가능"이 동시에 성립한다.

- `seedPortfolio`가 **reload 이후에** 호출한다(riskHistoryCache는 localStorage에 저장되지 않는 메모리 캐시라
  reload하면 사라진다 — 순서를 바꾸면 안 된다)
- 기본 시딩 티커는 `^KS11`, `^GSPC`(js/05 `buildHouseholdInstrumentReturnSeries`가 namedHolding에 쓰는 지역
  대표지수). e2e/34·35는 각자 1줄로 추가 호출(35는 `['QQQM']`)
- **전역 자동 주입이 아니라 opt-in**이다 — "가격 이력이 없는 상태" 자체를 검증하는 테스트
  (e2e/19 케이스 2: "instruments가 비어 검증 오류 발생")를 망가뜨리면 안 되기 때문
- **기대값은 하나도 완화·삭제하지 않았다.** e2e/02는 여전히 "합계 90% → BLOCK + '차단' 문구 + 결과영역 숨김"을 그대로 검증한다

### 결과

| | 격리 전 | 격리 후 |
|---|---:|---:|
| 전체 e2e 통과 | 445 | **464** |
| 실패 | **15** | **0** |
| 테스트 1건당 Worker 요청 | 26 | **0** |
| 전체 e2e 1회당 Worker 요청 | ~12,000 | **0** |

`npm test` **179/179** · `eslint` **0** · Release Guard **PASS(v213)** · `e2e/49` **4/4** ·
전체 e2e **464/464** · **신규 regression 0건**.

**오랫동안 "이 환경의 알려진 실패"로 기록해 온 15건이 전부 해소됐다** — e2e/33 헤더 반응형 14건 +
e2e/36 test 8 시세 레이스 1건. 원인이 설명된다: e2e/33이 재던 4요소 중 하나가 **환율 뱃지**라,
실시간 환율이 도착하면 뱃지 텍스트 폭이 변해 헤더 측정이 흔들리고 있었다. e2e/36은 시드한 QQQM
현재가를 실시간 시세가 덮어쓰던 레이스였다. **둘 다 "테스트가 실제 시장 데이터에 의존하던 것"이
원인이었고 격리가 뿌리를 제거했다.** → 앞으로 이 15건을 "환경 실패"로 보고하지 말 것.

### 🔴 보류 backlog (PM 결정 대기 — 이번에 손대지 않았다)

| 항목 | 내용 |
|---|---|
| **CORS_PROXIES 6중 동시 호출** | own-worker가 항상 배열 [0]이라 조회 1건마다 요청 1건 확정. 정상 사용 요청량을 2~6배로 만든다. 단계 경쟁으로 바꾸면 줄지만, **과거 "20초+ 지연" 사고로 지금 구조가 된 이력**이 js/09 주석에 있다 |
| **backfillDailyPnlHistory ticker dedupe** | fingerprint가 자산 단위라 같은 티커를 2인이 보유하면 2y 조회가 2번 나간다(실측) |
| **Sync 10초 polling** | 동기화 ON인 기기당 8,640건/day 고정 |
| **오프라인 MC Safety BLOCK 미표시** | 위 §fixture 문단의 제품 코드 문제. 네트워크가 없으면 MC 실행 시 BLOCK 카드가 뜨지 않고 "데이터 부족" 오류만 난다. **실사용자가 오프라인일 때도 동일** |

**Cloudflare Paid Plan 업그레이드는 고려 대상이 아니다**(PM 확정).

### 참고 — 정상 사용 시 예상 요청량

Golden 포트폴리오(18 티커) 기준 5분 갱신 1회 ≈ 43건 → 탭을 종일 열어두면 기기당 ≈ 12,400/day,
2기기 ≈ 24,800 + Sync 17,280 = **약 42,000/day(한도의 42%)**. 헤드룸이 얇으므로 위 backlog는
언젠가 다뤄야 한다.

---

## 최근 세션 요약 (2026-09-07) — Phase 47-F: 적용 중인 Return Key 가시화 **v213 유지**

**커밋** `eea7be2` "feat: show which return assumption each asset is actually using" — push 완료.

### 목적

대표매칭키(`rateMatchOverride`)를 확인·지정할 수 있는 곳이 **거래 등록 모달(`tx_rateMatchOverride`)과
엑셀 대표매칭 칸뿐**이라, 거래내역을 쓰지 않는 자산(부동산·실물채권·원화현금·"최초등록"으로만 넣은 종목)은
사용자가 자기 자산에 어떤 수익률 가정이 붙어 있는지 **앱 안에서 확인할 방법이 아예 없었다**(Phase 47-B/C/D
감사 F-4). Phase 47-A로 지역 폴백이 사라진 뒤로는 그런 자산이 **성장 0%로 계산**될 수 있는데 그 사실조차
보이지 않았다. 이번 Phase는 "가시화"만 한다 — **수정 UI는 만들지 않았다**(아래 PM 결정 대기).

### 변경 파일

| 파일 | 내용 |
|---|---|
| `js/05-future-projection.js` | **신규** `describeAppliedReturnAssumption(asset)` + `RATE_KEY_SOURCE_LABELS` + `RATE_ASSUMPTION_DEFAULT_MESSAGES` (+61) |
| `js/08-detail-modal-fx.js` | **신규** `renderAssetDetailReturnAssumption(assets)` + 단일/통합 모달에서 각 1줄 호출 (+43) |
| `index.html` | `#assetDetailReturnAssumption` div 1개 (+8). **새 카드/탭/페이지 없음** |
| `e2e/48-phase47f-return-key-visibility.spec.js` | **신규** 14 테스트 |

### 🔑 화면 Key와 계산 Key의 동일성을 어떻게 보장했나

`describeAppliedReturnAssumption`은 **판정을 하나도 새로 하지 않는다.** 실제 계산이 쓰는
`resolveAssetGroupKeyDetail(asset)`과 `assessReturnAssumptionStatus(asset)`의 결과를 **그대로 옮겨 담기만**
한다. 사람이 읽는 이름도 `getRateMatchKeyDisplayLabel()`("수익률 관리"가 쓰는 같은 표)에서 가져온다.

**화면 전용 판정 로직을 절대 만들지 말 것** — 만드는 순간 "화면에는 KOSPI라고 나오는데 실제 계산은 다른 키"가
언젠가 반드시 생긴다. `e2e/48` 테스트 D가 9종 자산에 대해 `표시Key === getProjectionAssetGroupKey()`를 고정한다.

### 표시 규칙

- **적용 방식**은 `resolveAssetGroupKeyDetail`의 `source`로 정한다(`RATE_KEY_SOURCE_LABELS`):
  `override`/`customKey`/`customKeyword` → **사용자 지정**, 나머지(`category`/`presetTicker`/`tickerAlias`/
  `nameKeyword`/`assetCharacter`) → **자동 판별**.
- **상태 문구**는 `assessReturnAssumptionStatus`의 message가 있으면 그것을 우선 쓰고(UNRESOLVED/NEEDS_REVIEW),
  비어 있을 때만 채운다. **채우는 기준은 `status`가 아니라 `isUserSet`이다** — `status`의 `USER_DEFINED`는
  `customScenarioRates`에 등록된 키만 가리켜서, 사용자가 `KOSDAQ` 같은 **시스템 키**를 직접 지정한 경우를
  놓친다(그때 status는 OK). 구현 중 실측으로 잡은 문제이며, `status`로 되돌리면 "적용 방식: 사용자 지정"과
  "적합한 가정을 사용 중"이 나란히 뜨는 앞뒤가 안 맞는 조합이 다시 나온다.
- **UNRESOLVED**: "이 자산에 적용할 장기 수익률 가정을 찾지 못해 성장 없이(0%) 계산하고 있습니다.
  기준을 지정하면 그 값이 사용됩니다." — 자동 KOSPI/S&P500 적용 없음, 임의 추천 없음,
  **0%를 기대수익률이라고 말하지 않음**, override를 몰래 저장하지 않음(테스트 I가 고정).
- **적용 수익률(%)은 표시하지 않는다(PM 확정).** Bear/Base/Bull 중 하나만 보이면 초보자가 그것을
  "이 자산의 예상수익률"로 오해한다.
- **통합 모달**(같은 종목을 소유자/계좌별로 나눠 든 경우): 대표매칭키가 보유분마다 다를 수 있어
  **전부 같을 때만 값을 보여주고**, 다르면 "보유분마다 적용 중인 기준이 서로 다릅니다"로 알린다 —
  아무 하나를 골라 보여주면 나머지 보유분에 대해 거짓이 된다.

### 모바일 / Dark Mode

375 / 768 / 1440 × Dark·Light **6조합 전부 검증**(e2e/48). 각 조합에서 최소 글꼴 14px 이상 · 블록 가로 넘침 ≤1px ·
페이지 가로 넘침 ≤1px · **라벨 줄바꿈 없음** · 아이콘(✓/📝/⚠) 존재를 측정한다.
색만으로 상태를 구분하지 않는다 — 아이콘+문구가 먼저이고 색(`RETURN_SOURCE_TONE_CLASSES`, 기존 상수 재사용)은 보조.

첫 구현은 라벨을 고정폭 80px 좌측 열에 뒀는데 375px에서 "적용 중인 기준"이 **2줄로 접히는 것을 실측**해,
이 모달의 기존 정보 그리드(`assetDetailInfoGrid`)와 같은 "라벨 위 / 값 아래" 2열 격자로 바꿨다.
테스트가 `maxLabelLines <= 1`로 고정하므로 레이아웃을 바꿀 때 이 제약을 깨지 말 것.

### 테스트

- `npm test` **179/179** · `eslint` **0** · Release Guard **PASS(v213)**
- `e2e/47` **10/10** · `e2e/48` **14/14**
- 전체 e2e **445 통과 / 15 실패 — 신규 회귀 0건**
  - e2e/33 헤더 반응형 13건 = 알려진 환경 실패
  - e2e/28 헤더 반응형 1건 = 같은 계열. 격리 6회 반복에서 **수정본 6/6 통과, 기준선도 6/6 통과** →
    이 환경의 헤더 반응형 플레이크로 확인(추가한 요소는 `hidden` 모달 안에 있어 헤더 레이아웃에 영향 불가)
  - e2e/36 테스트 8 1건 = 실시간 시세 레이스(기준선 동률 입증됨)
- **주의**: 전체 e2e를 백그라운드/포그라운드에서 **동시에 실행하지 말 것.** 두 프로세스가 같은 dev server를
  공유하면 e2e/37·40·48 등이 false failure를 낸다(이번 세션에서 실제로 겪음).

### 이번 Phase에서 변경하지 않은 것

Return Key 숫자 · `SCENARIO_RATE_PRESETS` · `customScenarioRates` · Deterministic/MC/GBM μ/volatility/
correlation/rebalancing/Risk/Safety/Projection 계산식 · Asset Character 판정 · `resolveRateKeyFromAssetCharacter` ·
`resolveAssetGroupKeyDetail`의 정책 · 지역 fallback 정책 · Samsung/KOSPI 정책 · KOSPI/KOSDAQ/BOND/부동산/
CASH 수익률 · **사용자 데이터** · **Excel schema** · **Cloud Sync 구조** · **Transaction 구조** ·
**Source of Truth** · **F-2 고아자산 처리** · **F-3** · **F-8 Excel 대표매칭 semantics** · **Bond 모델** ·
**Cash 입력경로** — 전부 무변경.

### 남은 미결 (PM 결정 대기 — 임의로 손대지 말 것)

- **F-2** 거래 Excel overwrite / Excel 자산 replace / 클라우드 동기화에서 거래에 없어진 자산이 옛 수량 그대로
  남는다. 고아 방어는 **거래 1건 삭제 경로에만** 있다([js/06:822](js/06-transactions.js#L822)).
- **F-3 Source of Truth** — 후보 A(transactions 원천)/B(assets 원천)/C(현행 유형별 분리)/D(최초등록을
  opening transaction으로)/E(Excel을 조정 입력으로). **어느 것도 임의 선택 금지.**
- **F-8** 엑셀 대표매칭 칸이 자동판별 결과와 사용자 지정을 구분 없이 같은 칸에 써서, 한 번 왕복하면
  `source: assetCharacter` → `override`로 굳어 이후 시스템 정책 변경을 따라가지 않는다.
- **Return Key 수정 UI 연결** — `populateRateMatchOverrideOptions(currentValue)`([js/06:541](js/06-transactions.js#L541))가
  재사용 가능한 안전한 구조다(목록은 `getScenarioRateDisplayRows`에서, 미등록 현재값은 `⚠ 현재값 …`으로 보존).
  다만 `<select id="tx_rateMatchOverride">`에 고정 결합돼 있어 ⓐ 자산 모달에 select 추가 ⓑ 함수가 id 대신
  요소를 받도록 일반화 ⓒ 저장 경로 ⓓ 거래 추적 자산도 수정 허용할지 결정이 필요하다.
- Cash 입력경로 통일 · Bond 착수 시점 · Excel 기타(category 재분류/id 재발급/buyRate 유실/updatedAt 변질).

### ▶ 다음 Phase의 선행 작업

**"F-3 Source of Truth 및 자산 입력/동기화 생명주기 전면 감사"가 다음 Phase의 선행 작업이다.**
F-2·Cash 입력경로 통일·Bond 데이터 모델이 전부 이 결정에 걸려 있어, 이것을 확정하기 전에 그 셋을 구현하면
반드시 재작업이 된다. 특히 후보 D(최초등록을 opening transaction으로)는 과거 `origin:'adjust'` 자동 거래
생성을 **폐지한 이력**([js/07:848-855](js/07-table-render-modals.js#L848))이 있으므로 그 폐지 사유의 재발
여부를 먼저 검증해야 한다.

`.claude/launch.json`은 이번에도 커밋하지 않았다(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 47-B/C/D 감사 + 47-E: 자산 데이터 정합성 P0 수정 **v213 유지**

**커밋** `4135895` "fix: preserve user-set return key across backup restore and cloud sync" — push 완료.
Phase 47-B/C/D는 READ-ONLY 감사(코드 변경 0건), 47-E가 그 결과 중 P0 하나만 수정한 것이다.

### 🔴 F-1 — 백업/동기화가 사용자 지정 Return Key를 통째로 잃고 있었다 (수정 완료)

`buildSyncBlob()`([js/12:273](js/12-import-export-sync.js#L273))은 자산 16개 필드를 정상적으로 내보내는데,
되받는 `normalizeImportedAsset()`([js/12:545](js/12-import-export-sync.js#L545))에 **`rateMatchOverride`를
읽는 줄이 없었다.** 15개는 복원하고 이 하나만 빠뜨린 한 줄짜리 누락이다.

영향 경로 3개(전부 이 함수를 거친다): **JSON 백업 복원 / 클라우드 동기화 병합(원격이 updatedAt으로 이길 때) /
최초 페어링(fullAdopt)**.

**Phase 47-A 이후 심각도가 올라갔다**: 예전엔 override를 잃어도 지역 폴백이 받아줘서 "다른 기준이 적용됨"에
그쳤지만(KOSDAQ→KOSPI, 7%→7%), 지역 폴백이 사라진 지금은 **적용 수익률 7% → 0%**가 된다. 사용자 눈에는
자산이 갑자기 성장을 멈춘 것으로 보이고 원인을 알 수 있는 화면이 없다. 실브라우저로 재현했다
(파크시스템스 `rateMatchOverride='KOSDAQ'` → 복원 후 필드 자체가 사라짐).

**수정 방식**: `sanitizeRateMatchOverride(raw)`(js/01, `makeAsset` 바로 위)를 새로 만들어 **`makeAsset`(엑셀 경로)과
`normalizeImportedAsset`(백업/동기화 경로)이 공유**하게 했다. 같은 판단을 두 곳이 각각 하던 것이 이 버그의
원인이었으므로, 한 곳에 모아야 재발하지 않는다. 규칙: 없음/빈문자/공백 → `undefined`(자동판별 유지),
**`'UNRESOLVED'` → `undefined`**(내부 계산 상태를 사용자 지정으로 굳히지 않는다), 그 외 → trim한 문자열.

**기존 사용자 영향**: 이미 잃은 값은 자동 복구되지 않지만, `buildSyncBlob`은 원래도 정상이었으므로
**기존 백업 파일에는 값이 들어 있다** → 복원하면 회복된다.

**회귀 테스트** `e2e/47-phase47e-data-integrity.spec.js` 10개(A~L). 전부 실제 state를 바꾸고 원복하며
"함수 호출 여부"가 아니라 **적용 수익률 값**을 검증한다. Mutation: 수정 줄 제거 → **8/10 실패**,
UNRESOLVED 가드만 제거 → 1 실패.

### Phase 47-B/C/D 감사에서 확정한 사실 (코드 변경 0건)

**이 앱의 원천은 두 개다.** `state.transactions`가 `quantity`/`buyPrice`/`buyRate`의 원천이고,
`state.assets`가 그 외 전부(currentPrice/category/currency/role/rateMatchOverride)의 원천이다.
**원화 현금만 예외**로 `assets`가 수량의 원천이기도 하다([js/06:177](js/06-transactions.js#L177) — 의도적 설계).
이 3중 구조가 아래 위험 대부분의 뿌리다.

**미해결(전부 PM 결정 대기 — 임의로 손대지 말 것)**

- **F-2** 거래 Excel overwrite / Excel 자산 replace / **클라우드 동기화**에서 거래에 없어진 자산이
  옛 수량 그대로 남는다. `syncAssetsFromTransactions`는 "현재 포지션"만 순회해서 사라진 것을 방문조차 못 한다.
  고아 방어 코드는 **거래 1건 삭제 경로에만** 있다([js/06:822](js/06-transactions.js#L822)).
  `filteredAssets()`가 수량 0만 숨기므로 고아는 화면·KPI·Projection·MC·Risk에 전부 포함된다.
  클라우드 pull은 `syncAssetsFromTransactions()`를 **호출조차 하지 않는다**.
- **F-3** Excel 자산 replace로 고친 수량이 **다음 부팅에 조용히 되돌아간다**(실측 99주 → 10주).
  Source of Truth 정책(A~E 후보)을 PM이 결정하기 전에는 고치지 않는다.
- **F-4** 최초등록으로만 만든 자산은 Return Key를 **보지도 고치지도 못한다** — `rateMatchOverride` 입력은
  **거래 모달(`tx_rateMatchOverride`)과 Excel 대표매칭 칸에만** 있다. → Phase 47-F에서 "가시화"만 처리.
- **F-8(신규)** Excel export의 대표매칭 칸이 **자동판별 결과와 사용자 지정을 구분 없이 같은 칸에 쓴다**.
  한 번 왕복하면 `source: assetCharacter` → `override`로 굳어 **이후 시스템 정책 변경을 따라가지 않는다**
  (실측 확인). Phase 29-B가 수익률 시트에서 이미 고친 것과 같은 유형인데 이 칸에는 미적용이다.
- Excel round-trip 기타: `category` 재계산 · `id` 재발급 · `buyRate` 유실 · `updatedAt` 전부 "지금"으로.

**Bond**: 개별채권 지원은 현재 0%다(만기/표면금리/이표 필드 없음 — 채권은 "만기 없이 연 4%로 영원히 복리
성장하는 자산"으로 계산된다). 필요한 데이터는 거의 전부 **시간축 이벤트**라 `transactions` 구조와 맞고
`assets` 스냅샷 구조와 맞지 않는다 → **F-3을 먼저 결정하지 않고 Bond를 만들면 두 번 만들게 된다.**

**KIS API**: PM이 물었던 "호출량 문제"는 추정이 아니라 **실증된 사고**다. `251fc44`에서 채권 기능(ISIN + KIS
채권 라우트 2개)을 실제로 구현했다가 `93b563b`("missing timeout on KIS proxy calls")를 거쳐 `e8a6fed`로
**전체 revert**했고, 같은 날 시세 갱신 성능 커밋이 8개 이어졌다. worker 주석에도 "세 라우트를 동시 요청하면
일부가 **500으로 실패하는 게 재현됐다**"고 기록돼 있다(정확한 제한치는 문서 미확인 = 추정).
확인된 채권 엔드포인트: `/uapi/domestic-bond/v1/quotations/inquire-price`(FHKBJ773400C0),
`search-bond-info`(CTPF1114R). 현재 KIS는 **네이버·Yahoo가 둘 다 실패했을 때만 순차 호출되는 최종 안전망**이다.

**KRW/USD Cash**: Asset Class·Character·Return Key·수익률이 **완전히 동일**하고 `currency`/`isDomestic`만
다르다 — 즉 **Asset Class와 Currency는 이미 독립 축이고 구조 변경이 필요 없다**. 갈라진 것은 입력 경로뿐이며,
USD가 거래 기반인 실질적 이유는 **가중평균 매입환율(`buyRate`)**이다. `calcRow`([js/01:1349](js/01-core-state.js#L1349))는
`buyRate`가 없으면 오늘 환율로 폴백해 **환차손익이 항상 0으로 보인다**.

### 테스트

- `npm test` **179/179** · `eslint` **0** · Release Guard **PASS(v213)**
- 전체 e2e **431 통과 / 15 실패 — 신규 회귀 0건**
  (e2e/33 헤더 반응형 14건 = 알려진 환경 실패, e2e/36 테스트 8 = 실시간 시세 레이스로 기준선 동률 입증됨)
- `e2e/47` **10/10**

### 다음 세션이 손대면 안 되는 것

- **F-3(Source of Truth)은 PM 결정 전 구현 금지.** 후보 A(transactions 원천)/B(assets 원천)/C(현행 유형별
  분리)/D(최초등록을 opening transaction으로)/E(Excel을 조정 입력으로) 중 어느 것도 임의 선택하지 않는다.
  D는 UX를 유지하며 정합성을 얻지만, 과거 `origin:'adjust'` 자동 거래 생성을 **폐지한 이력**
  ([js/07:848-855](js/07-table-render-modals.js#L848))이 있어 그 폐지 사유의 재발 여부를 먼저 검증해야 한다.
- `e2e/45`·`e2e/46`·`e2e/47`의 기대값을 PM 승인 없이 고치지 말 것.
- `.claude/launch.json`은 커밋하지 않는다(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 46 감사 + 47-A: 수익률 계산 경로 완성 **V1.1 v212 → v213**

**커밋 2건, 둘 다 push 완료.**
- `2743c90` "release: bump service worker cache to v213" (Phase 46)
- `ddf475b` "fix: resolve return assumptions from asset character instead of region" (Phase 47-A)

**버전: v212 → v213** (sw.js CACHE_NAME + index.html appVersionLabel 동시 갱신, Release Guard PASS)

### 🔴 Phase 46이 찾아낸 것 — 정책 계층과 계산 계층이 서로 다른 말을 하고 있었다

`resolveAssetCharacter`(Phase 40-C)는 국고채 ETF를 정확히 `BOND`로 판정하고 있었는데, 실제 수익률을
정하는 `getProjectionAssetGroupKey`는 그 판정을 **전혀 보지 않고** `getRegionFallbackRateKey`
("국내면 KOSPI, 해외면 S&P500")를 썼다. 즉 Phase 40-C가 만든 성격 계층이 계산에 연결돼 있지 않았다.

| 자산(override 없음) | 성격 판정 | 실제 적용 | 20년 과대 |
|---|---|---|---|
| KODEX 국고채3년 | BOND | KOSPI 7% | **+81.7%** |
| TLT (미국 국채 ETF) | BOND | S&P500 5.1% | +24.5% |
| TIGER 리츠부동산인프라 | UNRESOLVED | KOSPI 7% | - |

게다가 `assessReturnAssumptionStatus`는 이미 정확한 진단 문구를 만들고 있었는데 **어떤 UI에도 연결돼
있지 않았다**(저장소 전체 grep: 정의부 + 테스트 외 호출 0건). 문제를 아는 코드가 사용자에게 도달하지 않았다.

Phase 46은 감사(코드 변경 = SW bump + 테스트뿐)였고, PM이 7개 결정 항목 중 ①②③⑤⑥과 설명문 수정을
승인해 Phase 47-A에서 구현했다.

### Phase 47-A가 실제로 바꾼 계산 경로

`getRegionFallbackRateKey`를 **삭제**하고 그 자리에 `resolveRateKeyFromAssetCharacter()`(js/05)를 넣었다.

```
사용자 지정(override) → 동일 ticker 사용자 등록 → 카테고리 → 시스템 티커/별칭 → 이름 키워드
→ [신규] 자산 성격 → 그 성격의 Return Key → 지역·통화 검증 → 없으면 UNRESOLVED(성장 0%)
```

- `resolveAssetGroupKeyDetail`의 `source`: `regionFallback` **삭제**, `assetCharacter`/`unresolved` 신설
- 같은 함수를 **경로 B**(`getTargetProjectionRate` - MC adapter가 호출하는 함수)의 세 군데 지역 폴백과
  **표시 경로**(`resolveTickerToRateKey`)에도 적용 → 세 경로가 하나의 규칙을 공유한다
- `resolveProjectionRateForKey` / `getSystemDefaultRate`의 최종 폴백도 지역 대표지수 → **0**
  (이것이 BOND.STOCK 미결 사항을 닫았다 - 예전엔 같은 키가 국내 표기면 KOSPI, 해외 표기면 S&P500이었다)

**`UNRESOLVED`의 0%는 "수익률이 0일 것으로 예상한다"가 아니라 "적용할 근거 있는 가정이 없어 원금을
그대로 둔다"는 뜻이다.** 이 구분을 잃으면 안 된다.

**`CHARACTER_SOURCES_FOR_AUTO_RATE_KEY`**(js/05)가 자동 적용 허용 근거 목록이다:
`category / etfHoldings / nameKeyword / sectorMap / presetTicker / indexNameKeyword / domesticIndexName`.
**`individualStock`은 의도적으로 빠져 있다** - `classifyCategory`(js/01)의 마지막 줄이 아무 규칙에도
안 걸린 자산을 `'주식'`으로 되돌리기 때문에, 그 근거는 "개별 주식임을 확인했다"가 아니라 "정체를 모른다"와
구분되지 않는다(이름이 '블라블라'인 자산까지 KOSPI를 받고 있었다). **`classifyCategory` 자체는 건드리지
않았다** - 거기를 고치면 category가 바뀌어 Risk 대상 자산군이 달라진다.

### 삼성전자 Individual Alpha 폐지 (PM 승인)

세 프리셋의 `tickers['005930.KS']`(8.0/9.0/15.0)를 **삭제**하고 `resolveProjectionRateForKey` /
`getSystemDefaultRate`에 "`005930.KS` → KOSPI 앵커" 분기를 명시했다. 숫자를 복사하지 않고 앵커를
가리키므로 앞으로 두 값이 어긋날 수 없다. 새 Samsung 전용 Key는 만들지 않았고 시스템 Key는 16개 그대로다.

**구현 중 스스로 만든 버그를 발견해 고쳤다**: 처음 작성한 Samsung 분기가 `getCustomRate` 조회보다 앞에
있어, 삼성전자 수익률을 직접 설정해 둔 기존 사용자의 값(Golden 6/8/11)이 조용히 KOSPI로 덮이는 상태였다.
브라우저 실측에서 잡았고 e2e/46 테스트 10이 고정한다. **이 분기를 수정할 일이 생기면 custom 우선을 반드시 유지할 것.**

### 실측 영향 (일반적 시나리오, override 없는 신규 사용자)

| 자산 | 이전 → 이후 | 20년 변화 |
|---|---|---|
| KODEX 국고채3년 | KOSPI 7% → **BOND 4%** | −45.0% |
| TLT | S&P500 5.1% → 가정 없음 0% | −63.9% |
| 리츠/부동산 ETF | 7% / 5.1% → 0% | −75.2% / −63.9% |
| 혼합형·미등록 ETF | 7% → 0% | −75.2% |
| 삼성전자 | 9% → **KOSPI 7%** | −32.8% |

**Golden 사용자 영향 = 0.** 26개 자산 전부 `rateMatchOverride`를 갖고 있고, 13개 대표매칭 키 전부가
`customScenarioRates`에 등록돼 있다(브라우저 실측 불일치 0건).

### 🔴 다음 세션이 반드시 알아야 할 부작용

**`SECTOR_MAP`(js/09)에 없는 실재 개별주식이 이제 0%로 계산된다.** SECTOR_MAP은 국내 16종·해외 21종,
총 **37개**뿐이다. 파크시스템스(140860.KQ), POSCO홀딩스(005490), 대부분의 국내 중소형주가 여기 해당한다.
`블라블라` 같은 가짜 이름과 실재 상장주식을 앱이 구분할 수단이 현재 없기 때문이다(6자리 코드 형식은 존재를
보장하지 않고, `data/ticker-master.json`은 CDN에서 받아오므로 계산 경로에 쓰면 결과가 비결정적이 된다).

기존 사용자는 override가 있어 영향이 없지만, **신규 사용자가 개별주식을 등록하고 아무 설정도 하지 않으면
예측이 조용히 0% 성장으로 계산되며 이를 알려주는 UI가 없다.** `assessReturnAssumptionStatus`는 정확한
문구("성장 없이(0%) 계산하고 있습니다. 기준을 지정하면 그 값이 사용됩니다")를 만들지만 여전히 미연결이다.
**다음 Phase 최우선 후보** - ① 진단 문구 UI 연결 또는 ② SECTOR_MAP/티커 마스터를 성격 근거로 승격.
둘 다 PM 판단 사항이라 47-A에서 구현하지 않았다.

### 테스트

- `npm test` **179/179** · `eslint` **0** · Release Guard **PASS**
- 전체 e2e **421 통과 / 15 실패 — 신규 회귀 0건**
  - e2e/33 헤더 반응형 14건(알려진 환경 실패, 실행마다 6→11→14로 변동)
  - e2e/19 Case A 1건 — 격리 반복 **72회 중 1회**만 실패(직후 40/40 통과). 외부 시세 의존 플레이크
  - e2e/32(가독성)·e2e/36·e2e/40은 이번 실행에서 전부 통과
- 신규 `e2e/46-phase47a-calculation-path.spec.js` **17/17**, `e2e/45-phase46-return-policy.spec.js` **19/19**
- **Mutation test**: 지역 폴백 부활 → **15건 실패**, 삼성 8/9/15 복원 → **4건 실패**,
  `individualStock` 자동 적용 허용 → **5건 실패**. 되돌리면 전부 재통과
- 커밋 1은 그 시점 코드로 82/82 통과하도록 e2e/45를 Phase 46 형태로 커밋했고, 커밋 2가 코드와 함께
  4개 테스트를 새 정책으로 갱신했다(각 커밋이 독립적으로 green)

### 미결 / 손대면 안 되는 것

- **`e2e/45`·`e2e/46`의 기대값을 PM 승인 없이 고치지 말 것.** 이 파일들이 깨진다면 테스트가 낡은 것이
  아니라 누군가 정책을 바꾼 것이다.
- `recommendReturnAssumptionKey` / `assessReturnAssumptionStatus`의 UI 연결은 **PM 승인 사항**이다.
- Phase 46 감사에서 남긴 backlog: 미등록 국내 대표지수 ETF(KODEX 200TR 등) `ETF_HOLDINGS_MAP` 보강 ·
  BOND의 국고채/회사채 분리 · KOSDAQ "전용 가정 없음" 표시 · DEV_EX_US 한국 포함 이중계상 ·
  μ(미래 가정)와 σ(과거 실현변동성)의 성격 차이 UI 설명 · `US_BOND` Key 신설 필요성 · KRW/USD Cash 구조.
- `.claude/launch.json`은 이번에도 로컬 scratchpad 경로라 **커밋하지 않았다**(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 45: 혼합형/현금 분류 하드닝 + 삼성 Alpha 영향분석 **V1.1 v212 유지**

**커밋** `b628554` "fix: stop mixed-asset and cash misclassification in return assumptions" — push 완료.
**수익률 숫자 변경 0건 / 사용자 데이터 변경 0건 / 계산 공식 변경 0건.**
바뀐 파일은 `js/05-future-projection.js`(+28줄)과 신규 `e2e/44-phase45-mixed-and-cash.spec.js`(12 테스트) 둘뿐이다.

### 무엇을 고쳤나 (P0 2건)

**P0-1 혼합형 상품이 채권으로 판정되던 문제** — `resolveAssetCharacter`(js/05) 맨 앞에 혼합형 차단 단계(0단계)를
넣었다. `MIXED_ASSET_NAME_KEYWORDS = ['혼합', '주식+채권', '주식 + 채권', '채권+주식', '채권 + 주식']`에 걸리면
즉시 `UNRESOLVED`(source `'mixedAssetName'`)를 돌려준다. `'혼합'` 한 단어가 채권혼합·채권혼합형·주식혼합·혼합형을
전부 덮으므로 중복 키워드는 넣지 않았다.

**왜 1단계(카테고리)보다도 앞인가** — 혼합형을 단일 자산군으로 미는 경로가 셋이었다.
① 3단계 이름 키워드: `BOND_KEYWORDS`의 `'채권'`이 `'채권혼합'`에 걸린다.
② 1단계 카테고리: 티커 없는 `'채권혼합형 펀드'`는 `classifyCategory`(js/01)가 같은 `BOND_KEYWORDS`로
   category를 `'채권'`으로 자동 확정하므로 3단계에 닿기도 전에 BOND가 된다.
③ 5단계 지수 이름: `'TIGER 미국테크TOP10채권혼합'`의 `'미국'`을 보고 US_EQUITY가 될 수 있다.
세 경로를 한 번에 막으려면 0단계여야 한다. **`classifyCategory` 자체는 건드리지 않았다** — 거기를 고치면
category가 바뀌어 `RISK_ELIGIBLE_CATEGORIES` 대상 자산이 달라지고 위험점수가 움직인다(e2e/44 테스트 D가
"category는 여전히 '채권', character만 UNRESOLVED"를 고정한다).

**P0-2 `getSystemDefaultRate('CASH')`가 미국 주식 값을 돌려주던 문제** — CASH/CASH.USD가 어느 분기에도
걸리지 않아 마지막 지역 폴백까지 흘러내려 4.1/5.1/6.0(S&P500)이 나왔다. `if (key === 'CASH' || key ===
'CASH.USD') return 0;`을 KOSDAQ 분기 바로 뒤에 추가했다. 새 수익률을 만든 게 아니라 앱이 이미 확정해 둔
현금 정의(`resolveProjectionRateForKey` line 280, `getTargetProjectionRate` 모두 0%)를 한 곳 더 적용한 것이다.

### 폭발 반경 — 왜 계산 결과가 하나도 안 바뀌는가 (구조적 보장)

- `resolveAssetCharacter`의 호출자는 **`recommendReturnAssumptionKey`와 `assessReturnAssumptionStatus` 둘뿐**이고,
  **그 둘은 아직 어떤 UI에도 연결돼 있지 않다**(저장소 전체 grep 결과 정의부 + 테스트 외 호출 0건).
  즉 P0-1은 정책 계층만 고친 것이고, 지금 화면에 보이는 동작은 하나도 바뀌지 않는다. 이 계층을 UI에 붙이는 것은
  **별도 Phase의 PM 승인 사항**이다.
- `getSystemDefaultRate` 호출자 5곳 중 CASH가 도달할 수 있는 곳은 없다: 저장 핸들러(js/05:2646)·draft 빌더·
  `getSystemReferenceRates`는 전부 `SCENARIO_RATE_BASE_ROWS` 소속 키만 다루는데 **CASH는 base row가 아니다**
  (16개 base row: BOND, 부동산, KOSPI, KOSDAQ, 005930.KS, S&P500, SCHD, NASDAQ, DEV_EX_US, EMERGING,
  MSFT, GOOGL, AAPL, AMZN, META, NVDA). CMA 자동입력부는 `preset.tickers` 키만 받는다.
- 엑셀 export(js/12)는 **저장된 override 원본값만** 쓰고 `getSystemDefaultRate`를 보지 않는다 → round-trip 무영향.
- Golden 사용자는 `CASH 2/3/4`, `CASH.USD 2/3/4`, `005930.KS 6/8/11`을 **직접 override**해 두었다(엑셀
  "수익률 관리 기준" 시트 18행 직접 확인). custom이 항상 우선하므로 Golden 계산 결과 변화 0.
- Golden의 혼합형 2건(`237370.KS KODEX 코리아배당성장채권혼합`, `472170.KS TIGER 미국테크TOP10채권혼합`)은
  둘 다 `rateMatchOverride = 'BOND.STOCK'`이라 성격 판정과 무관하게 기존 수익률을 그대로 쓴다.

### 🔴 다음 세션이 반드시 알아야 할 것 — Service Worker 캐시가 v212에 묶여 있다

로컬 브라우저로 검증하다 확인했다: `sw.js`의 `CACHE_NAME = 'smart-asset-manager-v212'`이고 `js/05-future-projection.js`는
APP_SHELL에 들어 있는 **cache-first** 대상이다. 실제로 SW가 등록된 상태에서는 수정 전 js/05가 계속 서빙됐고,
SW를 unregister + cache 삭제한 뒤에야 새 코드가 로드됐다. **Phase 43과 Phase 45의 js/05 변경분은 CACHE_NAME을
올리기 전까지 기존 사용자에게 도달하지 않는다.** 이 두 Phase 모두 사용자 화면 동작 변화가 없어서 급하지는 않지만,
정책 계층을 UI에 연결하는 Phase에서는 **반드시 CACHE_NAME + appVersionLabel을 함께 bump**해야 한다.
이번 Phase는 PM 지시에 버전 bump가 없어 **v212 그대로 두었다** — bump 여부는 PM 결정 사항이다.

### P1 삼성전자 Individual Alpha 영향 분석 (측정만 — 구현 안 함)

**Samsung 숫자는 하나도 바꾸지 않았다.** 시스템 기본값은 지금도 `005930.KS = 8 / 9 / 15`다.

| 항목 | 값 |
|---|---|
| Scenario A (현행) 삼성 시스템 기본 | 보수 8.0 / 일반 9.0 / 긍정 15.0 |
| Scenario B (KOSPI 연동 가정) | 보수 5.0 / 일반 7.0 / 긍정 11.0 |
| Alpha (A − B) | **+3.0 / +2.0 / +4.0 %p** |

20년 배수(월복리 `(1+r/12)^240`, 앱 `computeFutureValue`와 동일): 보수 4.93→2.71(−44.9%),
일반 6.01→4.04(−32.8%), 긍정 19.72→8.94(−54.7%). 10년 기준으로도 −25.8% / −18.0% / −32.7%.

- **Golden 사용자 영향 = 0.** `005930.KS`를 6/8/11로 직접 override해 두었기 때문에 시스템 기본값을 무엇으로
  바꾸든 계산이 달라지지 않는다(엑셀에서 직접 확인).
- **영향 받는 대상**: `005930.KS`에 override가 없는 사용자뿐. 신규 사용자가 삼성전자를 등록하고 수익률을
  손대지 않으면 KOSPI보다 높은 가정을 조용히 받는다.
- **정합성 문제**: 미국 개별 종목 키 6종(MSFT/GOOGL/AAPL/AMZN/META/NVDA)은 전부 US_EQUITY Anchor를
  **alpha 0으로** 상속한다(Phase 7-C~7-F 원칙: Expected Growth = Anchor, 종목별 프리미엄 임의 추가 금지).
  **시스템 alpha를 가진 개별 종목은 삼성전자 하나뿐이고, 그 +3/+2/+4 %p의 근거 문서는 없다**(legacy_approximation).
- **Implementation requires separate PM approval.** 이번 Phase는 측정만 했다. 어느 시나리오도 구현하지 않았다.

### 테스트 결과

- `npm test` (node --test): **179/179 통과**
- `npx eslint .`: 경고/오류 0
- `npx playwright test` 전체: **385 통과 / 15 실패** — 신규 회귀 0건. 실패 내역 전부 사전 존재 확인:
  - `e2e/33-phase28-header-single-row` 13건 — 이 환경의 알려진 헤더 반응형 실패(계속 기록돼 온 항목).
  - `e2e/36` 테스트 8 — 시드한 QQQM 자산의 `currentPrice`(55000)를 **실시간 시세 fetch가 295.41로 덮어쓰는
    레이스**. 이 PC는 외부 시세가 열려 있어 재현된다. 동일 조건 6회 반복: **수정본 4/6 실패, HEAD 기준선도
    4/6 실패**(동률) → Phase 45와 무관.
  - `e2e/40` Risk 카드 반응형 1건 — `getComputedStyle`이 `''`를 돌려주는(요소 detach) 레이스. 뷰포트가 실행마다
    바뀐다. 48회 반복: **수정본 1/48 실패, HEAD 기준선 5/48 실패** → 기준선이 오히려 더 자주 깨진다. Phase 45와 무관.
- 신규 `e2e/44-phase45-mixed-and-cash.spec.js` 12개 전부 통과. **변이 테스트**로 실효성 확인: 두 수정을
  동시에 무력화하면 **12개 중 8개가 실패**(A/B/C/D/G/I/J/K), 되돌리면 다시 12/12 통과.
- 실브라우저 검증(localhost:8643, SW 해제 후): 혼합형 2건 `UNRESOLVED(mixedAssetName)`, 순수 채권 ETF `BOND`,
  삼성전자 `KR_EQUITY`, TIGER 코리아배당다우존스 `KR_EQUITY`(Phase 43 회귀 없음), CASH/CASH.USD 시스템
  기본값 `[0,0,0]`이며 계산값과 일치. 삼성 `[8,9,15]` · KOSPI `[5,7,11]` · S&P500 `[4.1,5.1,6.0]` 불변.
  JS 예외 0건(콘솔 오류는 전부 외부 시세 CORS/404 — 알려진 환경 이슈).

### 다음 세션이 손대면 안 되는 것 / 미결

- **삼성 8/9/15는 PM 승인 없이 절대 건드리지 않는다.** 위 분석은 측정 결과일 뿐 결정이 아니다.
- `recommendReturnAssumptionKey` / `assessReturnAssumptionStatus`를 UI에 연결하는 작업은 **PM 승인 사항**이다.
  지금 연결하면 사용자에게 "확인 필요" 문구가 갑자기 쏟아진다.
- `assessReturnAssumptionStatus`는 UNRESOLVED 분기가 `isUserDefined` 검사보다 앞에 있어, 사용자 지정 키 +
  UNRESOLVED 성격 조합에서 `USER_DEFINED` 대신 `OK`를 돌려준다. UI 미연결이라 지금은 무해하지만 연결
  Phase에서 정리 대상이다(이번 Phase 범위 밖이라 손대지 않았다).
- `.claude/launch.json`은 이번에도 로컬 scratchpad 경로라 **커밋하지 않았다**(상시 규칙).

---

## 최근 세션 요약 (2026-09-07) — Phase 42 감사 + 43: 수익률 가정 투명성 + Character 버그 **V1.1 v212 유지**

**커밋** `e03b629` "feat: distinguish user-set and system reference return assumptions" — push 완료.
Phase 42는 감사(코드 0건), 43이 구현이다. **수익률 숫자·사용자 데이터 변경 0건.**

### 🔴 Phase 42 최대 발견 — 검증한 CMA가 실사용자에게 도달하지 않는다
Golden 실측: 사용자가 시스템 기본값을 **거의 전부** `customScenarioRates`로 덮어쓰고 있다.

| Key | 시스템(검증됨) | **사용자 실제값** |
|---|---|---|
| S&P500 | 4.1/5.1/6.0 | **6/9/11** |
| NASDAQ | 4.1/5.1/6.0 | **8/11/14** |
| SCHD | 4.1/5.1/6.0 | **6.5/9.5/11.5** |
| KOSPI | 5/7/11 | **4/6/9** |
| KOSDAQ | 5/7/11 | **4/8/12** (사용자는 이미 KOSPI와 분리해 씀) |
| 005930.KS | 8/9/15 | **6/8/11** (사용자가 더 온건) |
| CASH | 0/0/0 | **2/3/4** |

Vanguard 원문까지 검증한 US 5.1%는 이 사용자 화면에 **한 번도 나타나지 않았다**. 20년 배수로
2.767배 vs 6.009배(S&P500), 8.935배(NASDAQ). → Phase 43이 이 차이를 화면에 드러내도록 고쳤다.

### Phase 43 구현 2건
1. **투명성**: 수익률 관리 행에 `📝 사용자 설정값 적용` + `시스템 참고 가정: 4.1 / 5.1 / 6%`.
   - **사용자 값을 평가하지 않는다** - 위험/잘못/과도/낮추세요 같은 문구 금지(e2e/43이 고정).
   - **시스템 참고 가정이 실제로 있는 키에만** 참고값을 붙인다(`getSystemReferenceRates`).
     사용자 정의 키(BOND.STOCK 등)에 `getSystemDefaultRate`의 지역 폴백 값을 끌어오면
     **없는 근거를 지어내는 것**이라 줄 자체를 만들지 않는다.
   - 프리셋별 판정(`getUserOverriddenPresets`) - Phase 29-B "필드가 있으면 오버라이드" 유지.
2. **Character 버그**: `TIGER 코리아배당다우존스`가 이름 속 '배당다우존스'(SCHD 키워드) 때문에
   US_EQUITY로 판정되던 문제. **지수 브랜드 이름 ≠ 그 지수가 담는 시장.**
   `KR_UNDERLYING_NAME_KEYWORDS`(코리아/한국/KOREA/KRX/국내) vs `US_UNDERLYING_NAME_KEYWORDS`로
   기초지수 시장을 먼저 보고, **미국 표기가 함께 있으면 미국 우선**(TIGER 미국배당다우존스는 US 유지).
   성격 판정만 고쳤고 rateMatchOverride·적용 Return Key는 무변경.

### Phase 42 감사 결과 — 추가 발견 (전부 Finding, 미수정)
- **`BOND.STOCK`(채권혼합 3/6/9)이 구조가 전혀 다른 두 상품을 하나로 묶는다**:
  `KODEX 코리아배당성장채권혼합`(국내 배당주+채권) + `TIGER 미국테크TOP10채권혼합`(미국 테크+채권).
  주식 슬리브가 완전히 다른데 동일 가정. → DEFINITION_REQUIRED / SEPARATE_LATER
- **BOND / 부동산 정의 부재** → DEFINITION_REQUIRED (숫자 평가 이전 문제)
- 사용자 정의 키 실태: `0052D0.KS`(코리아배당다우존스 5/7/11) · `000660.KS`(SK하이닉스 5/10/15) ·
  `GOLD`(금 0/0/0, **사용 자산 0건**) — 개별종목 alpha가 비공식 관행화되어 있다.
- **한국 주식 CMA 3회 조사 실패** 확정(Vanguard/BlackRock/JPM/Amundi/Invesco/Schroders/
  한국투자신탁운용/국민연금). 추가로 **분류 충돌** 확인: FTSE=선진국, MSCI=신흥국.
- Bear/Base/Bull 폭: CMA 3키는 전부 [+1.0, +0.9]로 일관, legacy는 KOSPI [2,4]·삼성전자 [1,6]·
  BOND [0.5,1.5]·부동산 [2.5,2.5]로 제각각.

### 🔒 되돌리지 말 것
- 사용자 override를 "더 합리적인 시스템값"으로 자동 교체하지 않는다.
- 지역 폴백 금지(Phase 40-C)·신규 Key 2개(41-B)·성격 우선 판정 전부 유지.

### 🔴 다음 PM 결정 대기 (Phase 42 §7 우선순위)
P1: BOND/부동산/BOND.STOCK 정의 명문화 · 개별종목 alpha 정책 · Bear/Base/Bull 폭 규칙
P2: legacy APR 재변환 · US_BOND Key 신설 · KOSDAQ 분리
REJECT: Commodity/Crypto/US_SMALL_CAP/US_VALUE/US_GROWTH Key 신설, FX 모델

---

## 최근 세션 요약 (2026-09-07) — Phase 41 감사 + 41-B: 선진국ex-US/신흥국 Return Key 신설 **V1.1 v212 유지**

**커밋** `5a08615` "feat: add developed ex-US and emerging markets return keys" — push 완료.
Phase 41(감사)은 코드 변경 0건, 41-B가 구현이다. **기존 Key 숫자는 하나도 바꾸지 않았다.**

### 신규 Return Key 2개 (근거 확보된 것만)
| Key | 표시명 | Bear/Base/Bull | 원자료(Vanguard VCMM) |
|---|---|---|---|
| `DEV_EX_US` | 선진국(미국 제외) 주식 | **4.4 / 5.4 / 6.3** | 4.5~6.5% |
| `EMERGING` | 신흥국 주식 | **2.0 / 3.0 / 3.9** | 2~4% |

as-of 2026-06-30, 게시 2026-07-22, **nominal / geometric / total return / USD / 10년** (원문 직접 확인).
US_EQUITY와 동일한 VCMM 실행분이다.

### ⚠ 변환은 반드시 `cmaGeometricToAppRate()`를 쓴다
Phase 7-F가 US_EQUITY를 만들 때 손으로 계산한 식 `12×((1+g)^(1/12)−1)`을 함수로 옮긴 것이다.
**4.2/5.2/6.2를 넣으면 현재 코드의 4.1/5.1/6.0이 그대로 재현된다**(e2e/42가 고정).
새 CMA를 추가할 때 이 함수를 안 거치면 정책이 갈라진다. 원자료는 `CMA_RAW_RANGES`에 남긴다.

### 🔴 FTSE 분류 - 반드시 기억할 것
FTSE는 **한국을 선진국으로 분류**한다(2009년~). 따라서
- `EMERGING`(신흥국) 가정을 **국내 주식에 적용하면 안 된다** - 그 바스켓에 한국이 없다.
- Vanguard의 Developed ex-US(4.5~6.5%)에는 **한국이 포함**된다 → KOSPI의 간접 앵커가 된다.

### Phase 41 감사 결론 (숫자 변경은 전부 PM 대기)
- **US_EQUITY 4.1/5.1/6.0 → KEEP.** 원문 재확인 완료, 변환 검산 통과(±0.03%p 반올림 오차뿐).
  단 Morningstar 종합(다수 기관) US equity는 **3.5~5.5%** 로 Vanguard보다 낮다 - 앱 값이
  peer 대비 보수적이지 않다는 점은 정직하게 기록해 둔다.
- **KOSPI 5/7/11 → UNRESOLVED.** 직접 CMA를 끝내 확보하지 못했다(한국투자신탁운용 LTCMA는
  수치 비공개, 국민연금은 방법론만 공개). 다만 한국을 포함하는 유일한 앵커의 **상단이 6.5%** 라
  **Bull 11%는 그 1.7배**다. Bull부터 재검토 대상.
- **삼성전자 8/9/15 → HOLD.** 저장 15%가 실효 **16.08%** 로 적용되어 20년 **19.72배**,
  사용자가 "연 15%"로 이해한 16.37배와 **1억당 3.35억원** 차이. Base→Bull 간격이
  Bear→Base의 **6배**(US는 0.90배). 미국 "개별 종목 프리미엄 금지" 원칙과 정면 모순.
- **legacy 값 미변환 문제**: KOSPI 7.0 저장값이 실제로는 **7.229%** 로 동작한다. PM Q3 결정으로
  현행 APR 의미를 확정했고 숫자는 바꾸지 않았다.
- BOND/부동산 → WEAK_EVIDENCE / UNRESOLVED (정의 불명확이 숫자보다 먼저 문제).

### 🔒 되돌리지 말 것
- Golden 26자산에 신규 Key가 **자동 적용되지 않는다**(실측 0건). 기존 override는 그대로 존중하고
  성격과 어긋나도 NEEDS_REVIEW 표시만 한다.
- 지역 폴백 금지(Phase 40-C)는 그대로다. e2e/41의 VEA/VWO 단언만 NONE→정식 Key로 갱신했다.

### 🔴 다음 PM 결정 대기
1. 삼성전자 프리미엄 정책 / 2. KOSPI Bull 재검토 / 3. KOSDAQ 분리·통합
4. legacy 값 APR 재변환 여부 / 5. BOND 정의 확정(해외 채권 별도 Key 필요)
6. Commodity·Crypto·US Bond Key — **CMA 미확보라 숫자 생성 금지**
7. Benchmark 정비(Phase 39-B 이월) — 채권/원자재 가격지수가 앱에 없음

---

## 최근 세션 요약 (2026-09-07) — Phase 40-A/B/C: 수익률 가정 체계 감사 + 자산 성격 기반 Return Key **V1.1 v212 유지**

**커밋** `0a0dfbe` "feat: pick return assumptions by asset character, not by region" — push 완료.
40-A/B는 조사(코드 변경 0), 40-C가 구현이다. **수익률 숫자는 한 줄도 바꾸지 않았다.**

### ⚠ 무엇이 문제였나 — "모르면 그 지역 주식지수"
성격을 확인하지 못한 자산의 마지막 폴백이 `getRegionFallbackRateKey()`(해외→S&P500, 국내→KOSPI)라
자산 성격과 무관한 장기 수익률이 조용히 붙었다. **실측(수정 전)**: TLT/GLD/LQD/VWO/VEA/BTC → S&P500
5.1%, 국내 국고채 ETF(148070) → KOSPI 7%. 정작 Risk 엔진의 `ETF_HOLDINGS_MAP`은 TLT/IEF를
`{채권:1}`로 **이미 알고 있었는데** 수익률 경로가 그 정보를 전혀 안 봤다.

### 40-C 구현 — 전부 순수 추가(계산 함수 diff 0건)
1. **`resolveAssetCharacter(asset)`** — 새 분류 체계를 만들지 않고 기존 정보 재사용:
   `ETF_HOLDINGS_MAP` → `SECTOR_MAP` → `category` → `BOND_KEYWORDS`/`CASH_KEYWORDS`.
   **`classifyCategory`는 절대 건드리지 않는다** - 거기를 고치면 category가 바뀌어
   `RISK_ELIGIBLE_CATEGORIES`가 달라지고 **위험점수가 움직인다**. 성격은 그 위에 얹는 별도 개념이다.
   원자재/가상자산/신흥국/선진국ex-US 키워드도 `classifyCategory`가 아니라 이 함수에만 넣었다.
2. **`recommendReturnAssumptionKey()`** — `recommendRateMatchKey()`와 **별도 함수**. 매칭은 "어느 행에
   붙일 것인가", 가정은 "어떤 성장률을 적용해도 되는가"라는 다른 질문이다. **두 함수를 합치지 말 것.**
3. **`assessReturnAssumptionStatus(asset)`** — 기존 자산은 계산을 그대로 두고 상태만 판정(유예 정책).
4. **`getReturnAssumptionSourceInfo(key)`** — 기존 수익률 관리 행에 근거 상태 1줄(새 카드 없음).

### 📌 추천 실측 결과 (e2e/41이 고정)
| 자산 | 성격 | 추천 Key | 비고 |
|---|---|---|---|
| TLT / LQD | 채권 | **NONE** | 'BOND' 기준은 한국 국고채 근거라 해외채권에 자동 적용 안 함. 대안으로만 제시 |
| GLD | 금·원자재 | **NONE** | 쓸 수 있는 기준 없음 |
| VWO / VEA | 신흥국 / 선진국ex-US | **NONE** | 기준 없음 |
| BTC-USD | 가상자산 | **NONE** | 기준 없음 |
| 148070 국고채ETF | 채권 | **BOND** | KOSPI 아님 |
| QQQM / SPYM / SCHD / NVDA | 미국 주식 | 각각 전용 키 | 성격 확인 후 기존 매칭 로직으로 정확한 키 선택 |
| TIGER 미국S&P500 | 미국 주식 | S&P500 | **상장 시장이 아니라 기초지수를 따른다** |
| POSCO홀딩스 등 개별 국내주식 | 국내 주식 | KOSPI | 개별 지분증권이라는 **구조**를 본 것(지역 폴백 아님). ETF는 해당 안 됨 |

### 🔒 절대 되돌리지 말 것
- **지역만 보고 주식 Key를 붙이지 않는다.** `resolveAssetCharacter`가 UNRESOLVED면 추천은 NONE이다.
- **"적합한 Key 없음"은 정상 결과다.** 억지로 기존 Key에 끼워 맞추지 않는다.
- Portfolio Position(코어/수비수/미드필더/공격수)과 Risk Benchmark는 Return Key 선택에 쓰지 않는다.

### 40-A/B 감사에서 확인된 사실 (숫자 변경은 전부 보류)
- **MC median ≡ Deterministic 성장률** — 모든 r/σ에서 정확히 일치함을 실측 증명.
  `returnRate` 의미 = **연 명목 APR(월복리), total return, GBM median 연성장률과 동치**.
- **US_EQUITY 4.1/5.1/6.0은 유지 권장** — Vanguard 원문(geometric/nominal/total/USD) 확인,
  Case A 변환식 검산 통과(원자료 대비 ±0.03%p, 반올림 오차뿐).
- **14개 Return Key 중 9개가 완전 동일값**(US_EQUITY 4.1/5.1/6.0). KOSPI=KOSDAQ도 동일값.
  실질적으로 서로 다른 가정은 6개뿐이다.
- **legacy 값은 APR 변환이 안 됨** — KOSPI 7.0 저장값이 실제로는 연 **7.229%** 로 동작한다
  (삼성전자 긍정 15% → **16.08%**). PM Q3 결정: **현행 APR 의미로 확정, 숫자 변경 없음.**
- **삼성전자 8/9/15가 KOSPI보다 높다** — 미국은 "개별 종목 프리미엄 금지" 원칙인데 한국만 반대.
  PM Q2 결정: **변경하지 않고 NEEDS_REVIEW로 유지.**

### 🔴 다음 Phase PM 결정 대기
1. 채권/원자재/EM/선진국ex-US의 **실제 CMA 출처** — 확보 전까지 임의 숫자 생성 금지(Key만 정의됨)
2. 삼성전자 프리미엄 정책
3. legacy rate value 재검토
4. **Benchmark 정비(Phase 39-B 이월)** — 채권/원자재 가격지수가 앱에 없다(`^TNX`는 금리이지 가격지수 아님)
5. 신규 자산의 계산 경로 폴백 차단 여부 — 이번엔 추천 계층에서만 막았고 계산은 유예 중

---

## 최근 세션 요약 (2026-09-07) — Phase 39-B: Risk 결측 데이터 안전성 + beta 날짜 정렬 **V1.1 v212 유지**

**커밋** `fa54c27` "fix: treat missing risk data as unknown and align beta by date" — push 완료.
working tree에는 `.claude/launch.json`만 남는다(**항상 제외**). 정상 데이터 위험점수가 전혀 바뀌지
않아(아래 Golden 무변경) PM이 SW/버전 bump 없이 승인했다.

### 무엇이 문제였나 — "데이터 없음"이 "위험 없음"으로 읽히고 있었다
결측이 산술에 섞여 조용히 0이 되면 유한값처럼 보여서, `scoreFromBands`가 **가장 안전한 구간**을
돌려줬다. 코드에는 이미 `?? 50`(모르면 중립) 폴백이 있었는데 **도달조차 못 하는 구조**였다.

| 경로 | 이전 | 이후 |
|---|---|---|
| 손실위험 결측 | `Math.abs(mdd ?? 0)` → **20점(최저)** | `absOrNull()` → **50(중립)** |
| VaR/CVaR 결측 | 소스에서 **리터럴 0** | **null** (금액도 null → 화면 "데이터 부족") |
| hhi 결측 | `null * 100 = 0` → 20점 | `finiteOrNull()` → 중립 |
| 집중도 결측 | `?? 0` (이론 경로) | `?? 50` |
| portfolioBeta | 결측 종목을 **1.0으로 채움** → 35점 | **관측된 beta만 재정규화**, 없으면 null → 50 |
| correlation 결측 | `?? 40`("어느 정도 분산됨") | `?? 50` |
| `hasData` | `!!returns` (**종가 1개도 true**) | `returns.length >= 10` |

**⚠ 두 가지를 절대 다시 합치지 말 것**: 일반 Risk의 "관측 beta 결측"과 스트레스 시나리오의
`STRESS_ASSUMED_BETA = 1.0`은 의미가 다르다. 후자는 "시장이 그때처럼 급락하면 베타를 모르는 자산도
시장만큼 움직인다"는 **가정**이라 그대로 둔다(빼면 그 자산이 손실 0으로 빠져 과소평가된다).

### ⚠ 날짜 정렬 — 결측보다 위험했던 문제
`fetchDailyCloses()`는 **이미 `dates`를 돌려주고** 있었고 `js/15`에 `dateAlignedReturns()`도 있었는데,
**리스크 엔진만 그 날짜를 0번 쓰고** `slice(-n)`으로 "최근 N개를 그냥 나란히" 비교했다. 거래일이 다른
시장을 섞거나 한쪽 이력이 짧으면 **전혀 다른 날의 수익률이 짝지어져 그럴듯한 오답**이 나왔다.
- 실측: 종목 2025년 / 지수 2026년(겹침 0)인데 예전엔 **beta 1.1579**가 나왔다 → 이제 **null**.
- 새 데이터 공급도 새 프레임워크도 만들지 않았다 - `js/16`이 이미 쓰는 변환 패턴 + `js/15` 유틸 재사용.
- **날짜가 없는 시계열은 기존 방식으로 폴백**한다(구 캐시/테스트 fixture). 정확도가 올라갈 수 있을
  때만 올린다는 뜻이며, 덕분에 기존 Golden이 그대로 유지된다.
- `h.betaAligned` / `h.betaObservationCount`로 "몇 개의 공통 거래일로 계산됐는지" 확인할 수 있다.

### dataConfidence 감점 2종 추가 (계산 구조는 유지)
기존 3종(가격이력 35 / 섹터 20 / 수급 8) + **벤치마크 비교 불가 비중 최대 15** + **상관관계 계산 불가 10**.
**자산이 1개면 상관관계는 계산 실패가 아니라 성립하지 않는 개념이라 감점하지 않는다**(PM 확정 -
종목 1개의 문제는 집중도 위험이 이미 100점으로 잡는다). 최대 92 구조는 그대로다.

### 📌 Risk Golden — 정상 데이터 무변경 (재확인)
composite **66** · subScores **100/40/20/55/100/30** · **danger** · confidence **92** ·
beta 1.101037 · stress −37.905057 / −32.673129. **결측 경로만 바뀌었다.**

### 결측 경로 새 기준값 (테스트로 고정됨)
| 상황 | subScores | score | conf |
|---|---|---:|---:|
| 가격이력 전무 | 100/50/**50**/**50**/**50**/50 | **71**(이전 64) | **57** |
| benchmark만 없음 | market **50**(이전 35) | 62 | **77**(이전 92) |
| 단일종목 정상 | correlation **50**(이전 40) | 60 | **92**(감점 없음) |
| 2종목 상관 불가 | correlation 50 | 41 | **82** |
| 이력 10일 이하 | hasData **false** | — | **57** |

`hasData` 경계는 **수익률 10개 = 종가 11개**다.

### 테스트
- `test/risk-engine.test.js` **47건**(+10), `test/risk-rules.test.js` 23건 → Risk unit **70/70**
- `test/risk-sandbox.js`: `js/15` 로드 추가(`dateAlignedReturns` 때문), `datesFrom()` fixture 추가
- `e2e/40` 24건(+1) — 신뢰도 결측 라벨까지 고정
- Unit 전체 **179/179** · ESLint 0 · 전체 Playwright **315 passed / 22 failed**(전부 기존 환경)
- Mutation 검증: VaR 0 복원 → 2건 실패 / hasData 복원 → 2건 / 날짜 정렬 끄기 → 4건, 원복 후 전부 통과

### 🔴 이번에 하지 않은 것 (PM 확인 필요 - Phase 40)
**채권/원자재 benchmark로 쓸 가격지수가 앱에 아예 없다.** `INDEX_TICKERS`는 주식 지수 6개뿐이고
`^TNX`는 금리(수익률)이지 가격지수가 아니다. 새 티커를 정하는 것은 추측이 되므로 남겨 뒀다.
- **현재 mismatch**: `TLT` → SP500, `IEF` → SP500, `GLD` → SP500, `148070.KS` → KOSPI
- **다만 앱은 이미 성격을 알고 있다**: `ETF_HOLDINGS_MAP`의 `TLT`/`IEF`가 `sectorWeights {채권: 1}`로
  등록돼 있다. 즉 **Asset Character용 새 분류 체계를 만들 필요가 없고**, benchmark 지수만 정하면 된다.
  `GLD`/`148070.KS`는 아예 미등록(미분류 + 주식 지수).
- **시장 vs 개별자산 상대성과(Phase 41)는 구현하지 않았다** - benchmark가 정비되기 전에 만들면
  채권·금에서 "시장보다 크게 하락"이라는 틀린 진단이 나온다. PM 조건("benchmark와 날짜 정렬 기반이
  정상이라면")의 절반만 충족된 상태다.
- RSI/MA/52주 정책은 Phase 42 그대로 유지.

---

## 최근 세션 요약 (2026-09-06) — Phase 33~39-C: Risk/매크로 안전성 + Risk 회귀 테스트 기반 **V1.1 v212 유지**

**커밋 4개 (전부 push 완료, HEAD == origin/main == `ebba70c`)**
| hash | message | 내용 |
|---|---|---|
| `f06ccc0` | `fix: remove investment action directives from risk and macro briefing` | Phase 35 |
| `bfb01e8` | `test: add risk regression foundation` | Phase 38 |
| `65270e4` | `feat: clarify risk scope and separate plan check from risk score` | Phase 39 |
| `ebba70c` | `fix: enforce risk detail readability` | Phase 39-C |

working tree에는 `.claude/launch.json`만 남아 있다(**항상 커밋에서 제외**). SW/버전은 v212 그대로 -
계산 결과와 데이터 구조가 전혀 바뀌지 않아 PM이 bump 없이 종료 승인했다.

### 이 구간의 전체 흐름
Phase 33+34(감사) → 35(행동지시 제거) → 36(설계 조사) → 37(PM 정책 결정) → 38(테스트 기반) →
39(표시 개선) → 39-C(가독성). **조사 → 정책 → 테스트 → 구현** 순서를 PM이 고정했고, 그대로 지켰다.

### ⚠ Phase 35 — 앱은 투자 행동을 지시하지 않는다 (상시 정책)
`js/10`의 Risk/매크로 문구에서 매수·매도·손절·이익실현·비중조절·관망·분할매수 지시를 전부 제거하고
**"지금 어떤 상태인가 + 무엇을 함께 확인하면 되는가"**까지만 말하도록 바꿨다. 특정 종목/ETF 추천도
금지다(예전엔 QQQM/SPYM/TLT를 직접 권했다). 부정형("매도하지 마세요")도 결국 행동 지시라 함께 막는다.
- 사용자의 실제 목표비중을 모르는 상태에서 **"목표 비중 15% 이하"** 같은 숫자를 제시하지 않는다(2곳 제거).
- 매크로 3번째 칸: `guide`("대응 가이드") → `note`("참고"). 9개 규칙 전부 중립 서술로.
- **결측을 정상으로 표시하지 않는다**: 핵심 지표(VIX/원달러/미10년물/코스피)의 ①전부 결측 ②일부 결측
  (어떤 지표인지 명시) ③정상을 구분한다. 환율 결측 시 `0%(보합)`이 아니라 `조회 전`.
- 회귀 장치: **`e2e/39-phase35-no-action-directives.spec.js` (23건)** - 금지어 목록 + 특정 티커 +
  8개 시장 국면 전수 + 375/390/412/768 × Light/Dark. **이 목록을 약화시키지 말 것.**

### ⚠ Phase 38 — Risk 회귀 테스트 기반 (계산 변경 전 반드시 통과시켜야 하는 안전망)
`js/09`(Risk 엔진)와 `js/10`(Rule)의 **현재 동작을 Golden으로 고정**했다. 제품 코드는 0줄 변경.

- **`test/risk-sandbox.js`** — js/09/10에는 `module.exports`가 없다(브라우저 `<script>` 로드).
  소스에 export 블록을 덧붙이는 대신 **Node 내장 `vm`으로 원본을 그대로 실행**한다(새 의존성 0).
  로드 순서는 브라우저와 동일하게 **`01 → 07 → 09 → 10`** (js/07은 `ownerRank()` 때문에 필요).
  `fetch`를 차단하고 가격 이력은 `setDailyCloses()` fixture로만 주입한다 - 네트워크/현재 시세/환율/
  날짜에 의존하지 않는다. **주의 2가지**: ① vm에서 `const` 선언은 sandbox 프로퍼티가 안 되므로
  `state` 등은 BRIDGED 목록으로 globalThis에 얹는다 ② vm 객체는 realm이 달라 `deepStrictEqual`이
  값이 같아도 실패한다 → 테스트에서 `plain()`(JSON 왕복)으로 감싼다.
- **`test/risk-engine.test.js` (37건)** — 모집단/benchmark 현재 매핑/6대 subScore 구간/Composite
  가중치/Risk Level/dataConfidence/가구 합산/Edge/Golden.
- **`test/risk-rules.test.js` (23건)** — RSI14·MA·52주 −30%·거래량 2.0배 경계, 감지 목록 분류,
  Rule이 종합 점수에 미치는 영향.
- **여기 고정한 값은 "이래야 옳다"가 아니라 "지금 이렇다"**이다. 정책 변경 Phase에서 테스트가 실패하면
  그것이 영향 범위이며, **PM 승인 후에만** Golden을 갱신한다. 새 정책에 맞추려고 임의 수정 금지.

### 📌 Risk Golden (정상 데이터 - 임의 변경 금지)
표준 2종목 fixture: 삼성전자 가구 500만(신랑 300만 `005930` + 와이프 200만 `005930.KS`) + QQQM 연금저축 130만

| 항목 | 값 |
|---|---:|
| totalCur | 6,300,000 (현금 제외, 절세계좌 포함) |
| subScores | 집중 **100** · 변동성 **40** · 손실 **20** · 시장 **55** · 상관 **100** · 기술 **30** |
| **composite / level** | **66 / 위험(danger)** |
| dataConfidence | **92** (구조적 최대) |
| beta / 변동성 / MDD | 1.101037 / 16.315345% / −0.938095% |
| 스트레스 2020 / 2022 | −37.905057% / −32.673129% |

가중치 **25/20/20/15/10/10** · 극단가산 **90→+5, 95→+8** · Risk Level **0–40 양호 / 41–60 주의 / 61–100 위험**

### Phase 39 — Risk "표시"만 개선 (계산 0 변경)
1. **데이터 신뢰도**: `분석 신뢰도 86%` → **`데이터 충분`/`일부 데이터 부족`/`분석 제한`**.
   퍼센트가 "이 진단이 86% 맞다"는 정확도로 오해되던 문제. 구간(80/50)은 **새로 만든 게 아니라**
   원래 이 화면이 색을 고르던 기준을 `DATA_CONFIDENCE_BANDS` 한 곳으로 모은 것이다.
   숫자·사유·"최대 92" 한계는 `[i]` 툴팁에 남긴다. **`computeDataConfidence` 계산식 무변경.**
2. **가구 기준 명시**: `riskEligibleAssets()`에 owner 필터가 없어 처음부터 가구 전체를 합산해왔는데
   그 사실이 코드 주석에만 있었다. 기존 `riskScopeNote`(js/03) 한 줄에 "소유자 구분 없이 가구 전체
   합산"을 덧붙였다. **"신랑"/"와이프"/"부부" 표현은 쓰지 않는다**(e2e가 금지어로 고정).
3. **가격 위험 ↔ 계획 위험 분리**: 위험점수가 가격 변동만 본다는 점을 밝히고 목표 자산배분 차이는
   기존 [포트폴리오 구성] 탭으로 안내만 연결(`#riskPlanCheckBtn`, 기존 `switchTab` 경로 재사용).
   **목표비중 이탈을 Risk Score에 편입하지 않는다**(PM Q1 확정) - 모집단이 다르고(리스크 1,000만 vs
   리밸런싱 300만) 부호가 소실되며 목표를 하나 빠뜨린 것만으로 점수가 오른다.
4. **거래량 급증을 위험 감지 태그에서 제외**(PM Q3 확정): 방향이 없는 신호이고, 앱 스스로
   dataConfidence에서 "추정치"라며 8점을 깎는 지표다. **계산값(`volumeSpike`/`volMA20`/`lastVolume`/
   `flowSignal`)은 참고용으로 보존**한다 - 제거한 것은 태그뿐이다. 위험점수 영향 0
   (`computeTechnicalFlowRiskScore`는 태그가 아니라 `rsi14`/`trendLabel`/`flowSignal`만 읽는다).
- 회귀 장치: **`e2e/40-phase39-risk-display.spec.js` (23건)**.

### Phase 39-C — `.detail-btn` 가독성
Risk 카드의 [🔍 세부내용]이 공용 `.detail-btn`(10px)을 받아 14px 정책을 어기고 있었다. 이 카드는
`state.advancedRiskMetrics` 없이는 `hidden`이라 **외부 시세가 없는 테스트 환경에서 `e2e/32`가 한 번도
측정하지 못한 사각지대**였다. `index.html`에 **`#riskDetailBtn { font-size: 14px; }` 한 줄만** 추가.
**전역 `.detail-btn`은 건드리지 않는다** - KPI 카드 3개 + 리밸런싱 [비중조절] 2개가 함께 쓰며 실측으로
그 5개가 10px 그대로임을 확인했다.

### 다음 PM Roadmap (순서 고정 - 임의로 앞당기지 말 것)
1. **Phase 39-B** ← 다음 순서. 결측 데이터 처리 안전성. **분석 → 정책 제안 → 테스트 → PM 승인 → 구현**
   순서이며 승인 전 `js/` 수정 금지.
2. **Phase 40** benchmark 정비(채권/원자재). `beta`가 바뀌므로 **Golden 재확정 필수**.
3. **Phase 41** 시장 vs 개별자산 20일 상대성과(52주 −30% Rule을 여기에 흡수).
4. **Phase 42** RSI/거래량 정책 반영(RSI는 점수에서 제거 - PM Q2 확정).
5. 이후 backlog: 사용자 매도 기준 비교 / 투자 역할 자동 추천 / MC 결과 표현 정책.

### 🔴 미해결 - Phase 38에서 발견, Phase 39-B 대상 (수정 안 함)
1. **손실위험 결측이 "가장 안전"(20점)으로 계산된다** - `Math.abs(null) === 0`이라 MDD/VaR/CVaR가
   전부 없어도 최저 위험 구간을 받는다. 다른 요인의 결측 폴백(변동성 50 / 시장 50 / 상관 40)과 어긋난다.
2. **benchmark 결측이 신뢰도에 미반영** - beta가 조용히 `1.0`으로 대체되는데 confidence는 92 만점.
3. **correlation 계산 불가도 미반영** - 종목 1개면 `weightedAvgCorrelation = null`인데 confidence 92.
4. **가격 이력 10일도 `hasData = true`** - 1년치 전제 지표를 10일로 계산하며 "데이터 충분"으로 표시.

### 🟡 기타 backlog (Phase 36 조사 결과)
- 목표 미지정 종목의 **분모 오염**(실측 32.0% → 31.7%) - 이탈률을 Risk로 승격 전 선행 해결 필요
- benchmark mismatch 실측: **TLT/IEF/GLD → SP500, 148070.KS → KOSPI** (Phase 40)
- 환율 초기 기본값 1450 / 375px 매크로 라벨 잘림 4건 / COVID·2022 하드코딩 낙폭 출처 문서화
- `js/04` 리밸런싱 실행 가이드의 "매도"/"비중 축소 검토" 문구는 **의도적으로 유지**(PM Q4 확정) -
  앱의 시장 판단이 아니라 사용자가 세운 목표와의 산술 차이라 성격이 다르다.

### 알려진 환경 실패 (제품 버그 아님 - 매번 같은 24건)
- **외부 시세 이력 조회 실패 12건**: e2e/02·03·04·05×2·06·07×2·17·19·34·35
  (`가격 이력을 가져오지 못해` / `mcResultArea` 미표시). 샌드박스가 외부 네트워크를 막는다.
- **`e2e/33` 헤더 반응형 12건**: 환율 값 길이 의존. Phase 31에서 원본 코드로도 재현 확인.
- `e2e/18`은 간헐 flake(`browser.newContext ... closed`) - 격리 재실행하면 통과한다.
- **이 숫자들을 "제품 버그"로 보고하지 말 것.** 단, 새로운 실패가 생기면 반드시 구분해서 보고한다.

---

## 최근 세션 요약 (2026-09-06) — Phase 31(조사) + Phase 32: 포트폴리오 4개 포지션 복원 **V1.1 v212 유지**

**커밋**: `3bdc0fd` "feat: restore four portfolio positions" — **push 완료**(origin/main과 동일).
working tree에는 `.claude/launch.json`만 의도적으로 남아 있다(이 파일은 항상 커밋에서 제외한다).
SW/버전은 v212 그대로다(계산·자산 데이터 구조가 아니라 role 값 도메인만 바뀌어 PM이 bump 없이 종료 승인).

### 무엇이 문제였나
사용자의 실제 포트폴리오 전략은 **코어자산/미드필더/공격수/수비수 4개**인데, 앱은 '코어자산'과
'미드필더'를 `core_mid` 하나로 합쳐 저장하고 있었다. 그래서 위험자산 안에서 코어/미드/공격을 나눠
잡는 사용자의 목표비중 계획(예: 코어 50% / 미드 25% / 공격 25%)을 앱이 표현할 수 없었고, 사용자가
자기 엑셀을 올릴 때마다 **26건 중 12건의 포지션 구분이 매번 사라졌다**.

### 정식 포지션(복원 완료)
| 내부값 | 표시 | 비고 |
|---|---|---|
| `attacker` | 공격수 | 위험자산 |
| `core` | 코어자산 | 위험자산 |
| `midfielder` | 미드필더 | 위험자산 |
| `defender` | 수비수 | 안전자산 |
| `core_mid` | 코어미드필더 | **legacy 전용** - 신규 선택지 아님 |

`ASSET_ROLE_OPTIONS`(js/01)는 정식 4개만 담고, legacy는 `LEGACY_ROLE_CORE_MID`로 따로 둔다.
집계 키는 `emptyRoleWeights()`, 선택 <option> 목록은 `assetRoleSelectOptionsHtml()` **하나만** 쓴다
(js/04·05·06·07이 전부 이 두 함수를 공유한다 - 키 집합을 각자 하드코딩하지 말 것).

### ⚠ legacy `core_mid` 보존 원칙 (다음 세션이 반드시 지킬 것)
1. **`core_mid`를 코어자산/미드필더 중 하나로 자동 추정·분할하지 않는다.** 합쳐질 때 원래 정보가
   사라졌으므로 코드가 복원할 수 없다 - 추측하면 사용자의 투자 전략을 왜곡한다.
2. 복원 경로는 **① 사용자가 직접 선택 ② Golden Excel 재업로드** 두 가지뿐이다.
3. legacy 값은 읽기/표시/저장/Excel roundtrip 전 구간에서 **그대로 보존**한다.
4. 신규 입력의 정상 선택지로 `core_mid`를 다시 노출하지 않는다. 이미 그 값이 저장돼 있을 때만
   "코어미드필더(구분 필요)" 항목이 덧붙는다 - 목록에 없으면 select가 조용히 빈칸이 되어 저장 시
   기존 포지션이 날아간다(그래서 정적 <option>을 쓰지 않고 동적 생성으로 바꿨다).

### ⚠ 다시 도입하면 안 되는 파괴적 migration
`migrateCoreMidfielderRoleMergeOnce()`를 **제거했다**. 이 함수는 `state.assets[].role`,
`state.tickerRoles`, `rebalance targets`/`selectedStocks`, `monthlyContributionAllocation`,
`monthlyContributionByOwner[].allocation`, `taxAdvantagedPlan.allocationByOwner` **6곳을 한꺼번에**
`core_mid`로 덮어쓰는 1회성 마이그레이션이었고, 기기마다 플래그(`sam_role_core_mid_merged_v1`)로 돌았다.
남겨두면 **새 기기에서 백업을 복원할 때 복원된 4개 포지션을 다시 합쳐 없앤다.**
이런 형태의 일괄 role 재작성 migration을 어떤 이유로도 다시 만들지 말 것. (기기에 남은 플래그 값은
참조하는 코드가 없어 그대로 둔다.)

### Golden Reference 실측 검증 (실제 엑셀 재Import)
| 항목 | 결과 |
|---|---|
| 자산 수 | 26 |
| 공격수 / 미드필더 / 코어자산 / 수비수 | **10 / 6 / 6 / 4** |
| 대표매칭키 | 13종, 누락 0 |
| 수익률 관리 기준 | 18건 |
| 소유자 | 신랑 21 / 와이프 5 |
| 수량 0 · 매입단가 0 | 0건 · 0건(데이터 손상 없음) |

### 계산 로직은 건드리지 않았다 (Phase 31 조사 결론 유지)
role은 **표시·집계 전용**이며 계산 입력이 아니다. 코드 전수 확인 결과 `js/15~22`(MC 엔진/어댑터/
워커/컨트롤러/UI, inflation, Safety)에 `role` 참조 **0건**이고, `rateMatchOverride ↔ role` 결합도 **0건**이다.
`role`을 읽는 곳은 표시용 집계 2곳(`computeOwnerTargetRoleWeights`, `getTaxAdvantagedRoleBreakdown`)뿐.
**앞으로도 role을 μ/σ/correlation/target weight/future value 계산에 연결하지 말 것.**
부동산 legacy도 이번에 손대지 않았다(Phase 31 판정: 금융자산 계산에 영향 없음 → 유지).

MC Golden 완전 일치(허용 오차가 아니라 표시값 동일):
가구 12.95억 / 7.90억 · 신랑 7.77억 / 4.74억 · 와이프 5.18억 / 3.16억

### ⚠ False-green 교훈 — import/export·confirm 기반 테스트 공통 주의사항
Excel [덮어쓰기]는 `confirm('기존 데이터가 모두 삭제됩니다...')`로 한 번 더 확인받는데(js/12),
**Playwright는 dialog를 기본적으로 자동 취소(dismiss)** 한다. confirm이 취소되면 선택 모달의 Promise가
해결되지 않아 **import가 아예 실행되지 않는다.** 그런데 테스트는 "round-trip 후 값이 그대로"를
검증했기 때문에 **아무 일도 일어나지 않은 상태가 그대로 통과**했다(Phase 29-B `e2e/36` 9건과
Phase 32 `e2e/38` G/G-2가 여기 해당). `page.on('dialog', d => d.accept())`를 추가해 고쳤고, 실제
import가 실행되는 상태에서 25/25 통과를 다시 확인했다(제품 동작 자체는 원래 정상이었다).

**앞으로 지킬 것**:
- 파일 import/export, 데이터 초기화, 삭제처럼 `confirm/alert/prompt`가 끼는 흐름을 테스트할 때는
  **반드시 dialog 핸들러를 명시**한다(`on('dialog')` 또는 `once('dialog')` + `accept()`).
- "버튼을 클릭했다"가 아니라 **실제 state/localStorage가 바뀌었는지**를 단언한다. 클릭만 검증하는
  테스트는 조용히 거짓 통과한다.
- 참고로 기존 `e2e/20·21·24·25`는 이미 `accept()` + 실제 state 검증을 하고 있어 문제 없었다
  (`once('dialog')` 형태도 있으니 점검할 때 `on(` 만 grep하지 말 것).

### 테스트 결과(릴리스 시점)
- ESLint 0 / Unit **109·109** / 신규 `e2e/38` **16·16** / 실제 Excel roundtrip **25·25**
- 전체 Playwright(workers=1) **268 passed / 22 failed** - **"전체 통과"가 아니다.**
- 실패 22건은 전부 기존 환경 의존이며 **Phase 32 신규 regression 0건**:
  외부 시세(가격 이력) 접근 차단 11건 + 기존 환율 입력칸 클리핑(`e2e/33`) 11건.

### 다음 PM Roadmap (Phase 32 이후 - 기능 추가 먼저 하지 말 것)
1. **Phase 33+34 통합 객관 감사** ← 다음 순서
   - 시장현황 & 매크로 브리핑 감사
   - 보유종목 RISK 관리 감사
   - 두 기능의 관계 분석
   - 이후 사용자의 개인 매도 기준/리스크 관리 기준과 비교
2. 투자 역할(포지션) 자동 추천 - **위 감사 이후 별도 판단**. Phase 31 조사 결론상 근거는
   "같은 종목을 사용자가 이미 지정한 적 있음"(tickerRoles) 하나뿐이고, 대표매칭키·자산군·수익률·
   변동성 기반 추론은 Golden 데이터에서 반증됐다(KOSPI가 코어자산·미드필더 둘 다, BOND.STOCK이
   미드필더·수비수 둘 다에 대응) - 채택 불가.
3. Monte Carlo UX/정책 변경 논의는 별도 과제로 유지하며 33+34와 섞지 않는다.

---
## 최근 세션 요약 (2026-09-06) — Phase 30: 거래 입력 대표매칭키 추천 **V1.1 v212 유지**

**커밋**: `66b7eaa` "feat: add transaction rate match recommendation" — **push 완료**(origin/main).
SW/버전은 v212 그대로다(PM이 이번엔 bump 없이 종료 승인 - 필요해지면 sw.js CACHE_NAME과
index.html appVersionLabel을 함께 올린다).

### 무엇을 만들었나
거래를 입력할 때 앱이 대표매칭키 후보를 **제안**하고, 사용자가 [이대로 사용]을 누르거나 직접 고른
경우에만 자산의 override로 저장한다. **자동 확정은 하지 않는다** - 추천을 무시하고 저장하면 지금까지와
100% 동일하게(빈칸=계산 시점 자동판별) 동작한다.

### 핵심 설계 - 추천 엔진을 새로 만들지 않았다 (다음 세션이 반드시 지킬 것)
`getProjectionAssetGroupKey`의 8단계 판별 체인을 `resolveAssetGroupKeyDetail(asset)`로 추출해
`{key, source}`를 함께 돌려주게 했고, 기존 함수는 `.key`만 반환하는 얇은 래퍼가 됐다(순서·조건·반환값
전부 동일 - 순수 리팩터링). 추천은 **그 결과를 그대로 보여줄 뿐**이라 "추천값 == 자동판별값"이 항상
성립한다(`e2e/37` 8번이 이 동일성을 상시 고정한다). 판별 로직을 복사해 두 벌로 관리하면 언젠가
반드시 어긋나므로, **판별은 이 함수 한 곳에만 둔다.**

추천 입력은 `makeAsset()`으로 만든 probe를 쓴다 - 실제 저장될 자산과 완전히 같은 방식(카테고리/
국내해외 자동판별 포함)이라 추천값과 저장 후 실제 계산값이 어긋날 수 없다.

### 추천 가능/불가 정책 (`RATE_MATCH_RECOMMENDABLE_SOURCES`, js/05)
| source | 추천 | 이유 |
|---|---|---|
| customKey / customKeyword | O | 사용자가 "수익률 관리"에 직접 등록한 종목·키워드에 걸림 |
| presetTicker / tickerAlias | O | 시스템 기본 상품표 티커에 정확히 걸림 |
| nameKeyword | O | 국내상장 해외지수 ETF 이름 규칙(NAME_KEYWORD_RATE_MAP) |
| category | X | '채권'/'현금' 캐치올 - 종목 단위 근거가 아니고, 비워둬도 자동판별이 같은 값을 씀 |
| regionFallback | X | 근거가 하나도 없어 지역 대표지수로 대체된 것 - 추천하면 확실한 것처럼 오해된다 |

**"추천 없음"은 실패가 아니라 안전한 정상 상태다.** 종목명/브랜드/가격/수익률/역할을 보고 임의로
분류·추정하는 로직은 일절 넣지 않았다. 추측성 fallback을 만들지 않는다.

### ⚠ 함께 고친 기존 데이터 손실 버그 (PM이 "필수 데이터 보호 수정"으로 승인)
조사 중 실측 재현한 문제: **신규 거래를 저장하면 그 자산의 기존 대표매칭키/역할이 조용히 삭제됐다.**
```
저장 전: { override: "KOSPI", role: "attacker" }
→ 같은 자산에 매수 1건 추가(대표매칭 칸은 건드리지 않음)
저장 후: { }   ← 사라짐
```
원인: 신규 거래는 이 두 칸이 항상 빈칸인데 저장 핸들러가 빈칸을 "지워라"로 해석했다.
수정: 빈칸을 **"이번 입력에서 건드리지 않았다"**로 해석한다(js/06 `isEditingExistingTx` 가드).
수정 모드에서 비우는 기존 해제 경로는 그대로 유지된다(모달이 기존 값을 미리 보여주므로 "보고 비운"
의도가 분명하다). `e2e/37` 16·17번이 두 의미를 각각 고정한다.

### 구현 중 발견한 함정 (같은 실수 반복 금지)
안내 문구를 갱신하는 `refreshTxRateMatchRecommendation()`이 빈 선택칸에 기존 값을 자동으로 되채우게
했더니, 사용자가 값을 비우는 즉시 다시 채워져 **"해제"가 불가능**해졌다. → `opts.allowPrefill`를 도입해
**종목/소유자/계좌가 정해지는 순간에만** 채우고, 사용자가 select를 직접 조작했을 때(change)는 절대
채우지 않는다.

### UI (기존 거래 입력 모달 안에 통합 - 새 탭/화면 없음)
대표매칭 선택칸 **바로 아래** 안내 블록. 선택칸이 항상 실제 값이고 블록은 그걸 정하는 걸 도울 뿐이다
(핵심 선택값을 팝업에 숨기지 않았다).
- 추천 있음: `앱 추천: NASDAQ 100 (QQQM) 기준으로 계산합니다.` + [이대로 사용] 버튼
- 추천 없음: `자동으로 추천할 기준을 찾지 못했어요. 비워두면 계산할 때 시스템이 정하고, 원하면 위에서 직접 고를 수 있어요.`
- 기존 지정 있음: `이미 지정해 둔 기준이 있어 그대로 유지됩니다: …`

※ `.touch-target`은 `@media (max-width:639px)` 안에만 있어 768px에서는 적용되지 않는다 - 신규 버튼은
Phase 25 M-1 선례대로 폭 무관 `min-h-[44px]`를 썼다. 기존 전역 정책은 건드리지 않았다(backlog).

### 바꾸지 않은 것
deterministic/MC 계산 경로, MC engine/adapter, Safety, asset valuation, 거래 계산, Excel schema,
Cloud Sync schema, state schema(신규 필드 0개 - 추천값은 화면 전용 변수로 저장되지 않는다),
Phase 28-F A/B 동일성, Phase 29-A/29-B 계약.

### 테스트 (릴리스 시점 실측)
- ESLint 0 / Unit **109·109** / 신규 `e2e/37` **26·26**
- 전체 Playwright(workers=1) **251 passed / 23 failed** - **"전체 통과"가 아니다.**
- 실패 23건은 전부 기존 환경 의존 실패이며 **Phase 30 신규 실패는 0건**이다:
  12건 `e2e/33` 환율 입력칸 클리핑(값 길이 의존, 원본 코드에서도 재현됨),
  11건 외부 가격 이력 조회 불가(`가격 이력을 가져오지 못해 변동성을 계산할 수 없습니다`).
- MC Golden 동일: 가구 12.95억/7.90억, 신랑 7.77억/4.74억, 와이프 5.18억/3.16억.

### Phase 30 backlog
- `.touch-target` 전역 정책(639px 전용)과 768px 터치 타겟 기준의 정합성 정리
- `e2e/34`#8·`e2e/35`#10 시드를 외부 시세 비의존(이름에 "채권"이 들어가는 자산)으로 교체
- `e2e/33` 환율 입력칸 클리핑
- 투자 역할(포지션) 자동 제안 - **이번 범위 밖**, 분류 규칙을 새로 설계해야 하므로 별도 Phase 필요
- "대표매칭키" 용어 자체가 초보자에게 낯설 수 있음(이번엔 라벨 미변경, PM 판단 대기)

---

## 최근 세션 요약 (2026-09-06) — Phase 28 + 28-E/F + 29-A/B 릴리스 **V1.1 v211 → v212**

**커밋**: `abce28f` "release: V1.1 phase28-29 cma and data integrity" — **push 완료**(origin/main).
PM 판단으로 Phase 28 Header + 28-E/F + 29-A + 29-B를 **하나의 릴리스 커밋**으로 묶었다(마지막 커밋이
Phase 27이었고, index.html/js/05/js/12에 여러 Phase hunk가 섞여 있어 분리가 더 위험하다고 판단).

### ✅ 해결됨 — sw.js CACHE_NAME v211 → v212 (커밋 `26b95b9`)
Phase 28~29 릴리스가 index.html과 js 6개를 바꿨는데 `CACHE_NAME`이 v211 그대로여서, cache-first 정책상
**기존 사용자가 서비스워커 캐시의 구버전 화면에 갇히는 것을 이 세션에서 실제로 재현했다**(브라우저가 수정된
js를 계속 무시했고, SW 등록 해제 + `caches.delete('smart-asset-manager-v211')` 후에야 새 코드가 로드됨).
PM이 이를 backlog가 아닌 **Release blocker**로 판단해 별도 커밋 `26b95b9` "release: V1.1 v212 service worker
cache bump"로 처리했다 — **허용된 변경은 정확히 2곳뿐**이다: `sw.js`의 CACHE_NAME(v211→v212)과
`index.html`의 `appVersionLabel`(v211→v212). 캐시 정책/APP_SHELL/install/activate/fetch 로직과 Phase 28~29
코드는 일절 건드리지 않았다.

**검증 방법(다음에 버전 올릴 때 그대로 재사용할 것)**: 브라우저에서 SW 전부 해제 + 캐시 전부 삭제 후,
`caches.open('smart-asset-manager-v211')`에 stale 응답을 인위적으로 심어 "구버전 사용자" 상태를 만든 뒤
재로드 → ① v212 SW 등록·활성화 ② v212 캐시 생성 ③ **v211 캐시 자동 삭제**(activate 핸들러) ④ 캐시된
index.html이 stale이 아니고 v212 표기 ⑤ 신규 JS 로드(`getPendingCmaFields`/`findRateMatchOverrideForTarget`
존재) ⑥ 핵심 화면 렌더 ⑦ Phase 29-A 추천 UI·29-B Excel 진입점 존재를 순서대로 확인했다.

**버전을 올릴 때는 `sw.js` CACHE_NAME과 `index.html` appVersionLabel을 항상 같은 값으로 맞춘다**
(index.html 해당 줄 주석에도 명시돼 있다).

### Phase 28 — Header Utility 한 줄
환율 뱃지/다크모드/동기화/설정 4요소가 320~1440px 전 구간에서 한 줄을 유지한다. 동기화 버튼은 텍스트
대신 상태별 아이콘(`cloud-off`/`alert-triangle`/`refresh-cw`) + `aria-label`로 바꿔 색상 단독 전달을 없앴다
(`SYNC_BTN_PRESENTATION`, js/12). 회귀: `e2e/33-phase28-header-single-row.spec.js`.

### Phase 28-E — BOND/CASH 표준 키 연결
엑셀 "대표매칭(수익률연동키)"에 앱 표준 키(BOND/CASH/CASH.USD)를 적었는데 "수익률 관리 기준" 시트가
함께 올라오지 않으면, 예전엔 지역 대표지수 폴백까지 흘러내려 현금이 7%(KOSPI)로 계산됐다.
`resolveProjectionRateForKey`에서 기존 정책(BOND→채권 프리셋, CASH/CASH.USD→미등록 시 0%)을 그대로
따르도록 고쳤다. **새 수익률을 만들지 않았다.**

### Phase 28-F — 대표매칭키 경로 A/B 통합 (핵심)
수익률 해석에는 두 경로가 있다:
- **경로 A(자산 기반)**: `getProjectionAssetGroupKey` → `resolveProjectionRateForKey` — `asset.rateMatchOverride`를 본다.
- **경로 B(목표비중 기반)**: `getTargetProjectionRate` — 입력이 `state.rebalance` target이라 override를 **몰랐다**. 결정론 일반계좌 예측과 Monte Carlo 어댑터(js/16)가 둘 다 이 경로다.

`findRateMatchOverrideForTarget(target)`(js/05)을 신설해, target에 대응하는 **보유 자산을 지금 state에서
동적으로 찾아** 그 override를 경로 B에도 0순위로 태운다. ticker형은 정규화 티커, namedHolding형은 정규화
이름으로 매칭하고 `target.owner`가 있으면 그 소유자 자산을 우선한다(js/04 `expandRebalanceTargetsForComputation`와
js/16 pseudoTarget에 owner를 실어 보낸다).
**특정 키 이름을 코드에 하드코딩하지 않는다** — 사용자가 "수익률 관리 기준"에 어떤 키를 추가/수정/삭제하든
코드 수정 없이 따라간다. 회귀: `e2e/34-phase28f-rate-key-override.spec.js`(테스트 전용 키만 사용).

### Phase 29-A — 검증된 장기 전망(CMA) 추천
**핵심 계약: recommended ≠ active rate.** 사용자가 [적용]을 눌러야만 계산 기준이 바뀐다.
- `CMA_SOURCE_METADATA[anchor]`에 `recommended`(현재 5개 앵커 전부 **null**)와 `appliesToKeys` 추가.
  **출하 코드에 임의 수치를 넣지 않았다** — 사람이 원문을 검증해 승인 기준 9항목(출처/투자기간/자산군 정의/
  nominal-real/arithmetic-geometric/price-total/통화/장기 타당성/앱 성장률 정의 호환)을 통과시킨 값만 채운다.
- `getPendingCmaFields(key)`가 **필드 단위**로 후보를 고른다: 사용자가 이미 `customScenarioRates[key][preset]`을
  확정한 필드는 후보에서 제외 → **override는 절대 덮이지 않는다**. 판단은 draft가 아니라 커밋된 state 기준.
- UI는 기존 "수익률 관리" 모달 행에 배지 + 소형 팝업(`cmaRecommendationModal`)만 추가. 새 탭/화면 없음.
  [나중에]는 `state.projection.cmaRecommendationStatus[anchor].seenVersion`만 기록(계산 불변), [적용]만 커밋.
- 신규 state 필드는 `cmaRecommendationStatus` 하나뿐(하위호환 백필, 계산에 영향 없음). 클라우드 sync의
  `adoptRemoteRebalanceAndProjection`에도 추가했다(빠지면 기기 간 확인 이력이 사라진다).
- 회귀: `e2e/35-phase29a-cma-recommendation.spec.js`(추천 값은 테스트 중 런타임 주입, 출하 데이터 오염 없음).

### Phase 29-B — Excel round-trip override 의미 보존
**원인은 Export 한 곳이었다.** Import는 원래부터 정상(빈 칸=override 없음).
Export가 `getReferenceRate()`(오버라이드+시스템 기본값 합성 최종값)를 3칸에 **항상** 채워 넣어서,
자기 파일을 그대로 재업로드하기만 해도 시스템 기본값이 영구 override로 동결됐다(이후 기본값/추천 갱신이
반영되지 않는 원인).
→ **실제 저장된 원본 override만 기록하고, 없으면 빈 칸**으로 남긴다(`overrideOnly`, js/12). 명시적 `0`은
`undefined`와 구분되어 그대로 `0`으로 나간다. **Excel 컬럼 추가/변경 없음, Import 무변경.**
실측 예: NASDAQ에 `normal=5.8`만 override → `보수적(%)=""`, `일반적(%)=5.8`, `긍정적(%)=""`.
- **구형 파일 호환**: Import를 안 바꿨으므로 예전에 내려받은 파일(3칸 전부 채워진 형식)은 이전과 100%
  동일하게 동작한다(그 한계도 그대로). 개선은 **이번 수정 이후 새로 내보낸 파일부터** 적용된다.
- 회귀: `e2e/36-phase29b-excel-roundtrip.spec.js` — 실제 [엑셀 내보내기] 다운로드 → 실제 [엑셀 업로드]
  재주입으로 default-only / partial / full / 추천적용 / 추천미적용 / 타 커스텀키 / deterministic·MC 불변 /
  자산·거래 불변 / sync 구조를 검증한다.

### 테스트 상태 (릴리스 시점 실측)
- Unit **109/109 pass**
- Phase 29-B `e2e/36` **9/9 pass**, Phase 29-A `e2e/35` **12/13**(#10만 아래 환경 이슈)
- 전체 Playwright(workers=1) **226 passed / 22 failed** — **"전체 통과"가 아니다.**

### ⚠ 환경 의존 실패 2종 (제품 회귀 아님 — 고치지 말고 원인부터 확인할 것)
1. **외부 시세(가격 이력) 조회 불가 11건** (`e2e/02·03·04·05×2·06·07×2·19·34#8·35#10`).
   오류 문구: `instrument "..."(weight 100.0%)의 가격 이력을 가져오지 못해 변동성을 계산할 수 없습니다.`
   위험자산(주식/ETF, 그리고 **이름으로 채권 판정이 안 되는 namedHolding**)은 σ 계산에 가격 이력이 필요한데
   이 샌드박스는 외부 API가 막혀 있다(Phase 23-R 기확인). 세션 초반엔 통과했다가 후반에 실패했다 —
   네트워크 가용성에 따라 달라진다.
   ※ js/16은 namedHolding의 자산군을 **저장된 category가 아니라 이름**(`classifyCategory('', name)`)으로
   판정한다. 그래서 이름에 "채권"이 없는 채권 자산(`E2E34_MC자산`)은 위험자산으로 분류돼 가격 이력을 찾는다.
   → 백로그: MC 검증 테스트 시드를 이름에 "채권"이 들어가는 자산으로 바꾸면 외부 의존이 사라진다
   (`e2e/36`의 `E2E36_채권`이 그 방식이라 항상 통과한다).
2. **환율 입력칸 클리핑 11건** (`e2e/33`). 표시되는 환율 값의 길이에 따라 `scrollWidth > clientWidth`가 된다.
   **작업 트리 전체를 `git stash`로 되돌린 원본 코드에서도 재현**했다(오히려 19/20 실패) — Phase 28/29와 무관.

### MC Golden (Phase 28-F/29-A/29-B 전부 동일 — 변하면 안 되는 값)
가구 12.95억(실질 7.90억) / 신랑 7.77억(4.74억) / 와이프 5.18억(3.16억) — 채권 시드 기준.

### Phase 29 설계 문서(구현 안 한 것 포함)
- **외부 데이터 자동화 3단계**: ①자동 탐색/감지(앱 밖 스크립트로 "출처 페이지가 바뀐 것 같다"는 신호만 —
  숫자 추출·해석은 하지 않는다) ②전문가/PM 검증(사람, 자동화 불가) ③사용자 승인 후 적용(앱 내, 29-A).
  조사 결과 Vanguard/BlackRock/JPM/RA/국민연금 등 **신뢰 가능한 출처 전부 공식 API가 없고 PDF/웹페이지**다.
  자동 스크레이핑은 ToS·파싱 취약성·정의 오해석 위험으로 채택하지 않는다.
- **국내 자산군(KR_EQUITY/KR_BOND/REAL_ESTATE/CASH)** 은 `legacy_approximation`(source=null) 유지.
  임의 숫자를 넣지 않는다. "출처 미검증" 라벨 노출은 별도 승인 대상(미구현).
- **미구현 백로그**: 투자 역할 자동 제안(카테고리→역할 분류기 신규 설계 필요), 거래입력 화면의 대표매칭
  자동판별 미리보기(순수 표시, 기존 로직 재사용), 위 테스트 취약점 2종.

---

## 최근 세션 요약 (2026-09-06) — Phase 26(Monte Carlo Performance Audit) **V1.1 v211 유지**

**커밋**: `85a1e01` "perf: optimize monte carlo annual rebalance" — **push 완료**. **SW 버전은 v211 그대로다**(엔진 JS만 바뀌었고 APP_SHELL 밖 런타임 캐싱 대상이라 PM이 bump 없이 종료 승인).

### 결론 먼저
**사용자 체감 성능 문제는 없었다.** 기본 10K 엔진 0.5초, 50K 2.5초, 첫 진행률 표시 31~84ms, 취소 98~148ms. 다만 **측정으로 확인된 낭비 1건**이 있어 그것만 최소 수정했다.

### 무엇을 고쳤나 (2줄)
`runMonthlyPrecisionMC()`의 연 1회 리밸런싱이 호출마다 배열 3개를 새로 만들었다(`Array.from(balances)`, `Array.from(weight)`, 내부 `map`). 50,000회 실행이면 리밸런싱만 1,000,000번 → 배열 3,000,000개.
```js
// before
const rebalanced = rebalanceToWeights(Array.from(balances), Array.from(weight));
for (let i = 0; i < n; i++) balances[i] = rebalanced[i];
// after
let total = 0; for (let i = 0; i < n; i++) total += balances[i];
for (let i = 0; i < n; i++) balances[i] = total * weight[i];
```
**결과: 5K 358→270ms, 10K 654→513ms, 50K 3,198→2,552ms (-20~25%). 계산 결과는 288개 값 전부 정확 일치(tolerance 0).**
`rebalanceToWeights` 함수 자체는 preview 경로(`runAnnualPreviewMC`)와 export에서 계속 쓰이므로 **삭제하지 않았다.**

### 골든값 회귀 테스트 (앞으로 반드시 유지할 것)
`test/monte-carlo-engine.test.js`에 고정 seed(20260906) 골든값 테스트를 추가했다 — milestone 4개 × mean/P10/P25/P50/P75/P90 + goal probability를 `deepStrictEqual`로 고정한다.
- **tolerance를 넣어 통과시키는 것은 금지다.** 근사 비교를 허용하면 이 테스트의 존재 이유가 사라진다.
- 모델을 의도적으로 바꾸는 Phase에서만 기대값을 함께 갱신한다. 그런 의도 없이 깨지면 성능/리팩터링 변경이 계산을 훼손한 것이다.
- 실효성 확인 완료: 원본 엔진에서도 통과(최적화가 결과 중립임을 증명), `×1.0000001` 변조 시 5건 실패(무의미한 통과가 아님을 증명).

### 측정에서 확인된 것 (다음에 또 재지 않아도 되는 값)
| 항목 | 실측 |
|---|---|
| 전처리(adapter+correlation+PSD+Cholesky) | **0.5~2.1ms** — 캐싱 불필요 |
| Worker 전송 | input 850B / result 1.3KB / postMessage **0ms** — 병목 아님 |
| Progress | 40회(5K·10K) / 61회(50K), 첫 표시 31~84ms — 조정 불필요 |
| 결과 렌더링 | 4ms(정상) ~ 41ms(6x throttle) — 병목 아님 |
| Cancel | **98~148ms**, stale 없음, 재실행 정상 |

### 다음 세션이 알아야 할 측정 함정
- **CDP `Emulation.setCPUThrottlingRate`는 메인 스레드만 제한하고 Web Worker는 제한하지 않는다.** MC 엔진은 Worker에서 도니 이 방법으로는 저사양 기기를 흉내낼 수 없다(1x/4x/6x에서 엔진 3,198/3,312/3,307ms로 거의 동일, 렌더만 4.2/20.6/41.5ms로 스케일). **저사양 실기기 성능은 측정 불가로 남아 있다 — 추정하지 말 것.**
- **MC 동일성 하네스는 환율을 고정해야 한다.** USD 자산 평가액이 비동기 환율 갱신으로 흔들리면 목표비중 weight가 바뀌어 결과가 달라진다(첫 비교에서 실제로 겪음 — 제품 문제 아니라 하네스 결함). `state.exchangeRate` 고정 + 워밍업 adapter 호출 후 측정할 것.
- **Worker의 `shouldCancel` 훅은 mid-run에 발화할 수 없다.** Worker는 단일 스레드이고 시뮬레이션이 동기 루프라 실행 중 `CANCEL` 메시지를 처리하지 못한다. 실제 취소는 `js/18`의 `worker.terminate()`가 즉시 수행한다(실측 98ms). **정상 설계이며 고칠 필요 없다** — 코드만 보면 오해하기 쉬워 기록한다.

---

## 이전 세션 요약 (2026-09-06) — Phase 25(전체 입력 UI UX 표준화 + 미래예측 IA 정리) **V1.1 v210 → v211**

**커밋**: `5d11eef` "release: V1.1 v211 phase25 input ux investment plan" — **push 완료**(직전 `c71ed2d` 위에 이어짐). **V1.1은 이제 v211이다.**

### 이번 Phase의 한 줄 요약
사용자의 자산·투자계획·미래예측에 영향을 주는 **모든 입력을 draft 계약으로 통일**하고, 미래예측 화면의 "투자계획 / 가정 / 결과" 경계를 정리했다. 계산 모델·Safety 정책·state schema는 일절 건드리지 않았다.

### 확정된 입력 UI 표준 (앞으로 새 입력을 만들 때 반드시 따를 것)
```
기존값 → draft → 입력 → [취소] 폐기 / [확인] validation → state → persist → render
```
- **취소는 state와 localStorage를 절대 건드리지 않는다.** 화면 결과도 그대로다.
- **확인만이** validation을 통과한 뒤 state를 바꾼다. 값을 조용히 보정하지 않고 저장 자체를 막는다.
- 참조 구현: `monthlyContributionByOwnerDraft`, `rebalanceModalDraft`, `taxAdvantagedPlanDraft`(신규), `projectionAssumptionsDraft`(신규), `mcFeeRatesDraft`(신규).
- **즉시 적용 예외**(그대로 유지): 검색·필터·탐색용 select, MC 관점 세그먼트, 자동 갱신되는 환율/일간증감률, form submit + cancel 구조인 자산/거래 입력, 부모 draft가 전체를 지배하는 중첩 모달.

### 무엇이 바뀌었나
**P0 절세계좌 적립** — 예전엔 타이핑마다 state 변경 + `persistProjection()`이라 [닫기]로 되돌릴 수 없었다(같은 화면의 [적립금 설정] 팝업은 정확히 반대로 동작해 일관성도 깨져 있었다). `taxAdvantagedPlanDraft` + [취소]/[확인] + validation(배분합계 100% 초과 / 음수 금액·기간 / 납입주기)으로 전환했다. **팝업을 열기만 해도 계좌 기본값이 저장되던 것**도 함께 없앴다. 팝업 안 결과표는 draft로 계산해 **실시간 미리보기는 그대로 유지**된다(`simulateTaxAdvantagedOwnerGrowth(owner, preset, years, planOverride)` — Phase 24-B `ownerFilter`와 같은 "optional 인자, 생략 시 기존 동작" 패턴).

**P1 MC 운용보수** — dropdown → 팝업. **"미확인"과 "명시적 0%"를 글자로 구분**한다(색만으로 전달하지 않는다). `customFeeRates[key] === undefined` = 미확인이라는 데이터 모델과 Safety의 미확인 경고 semantics는 무변경.

**P1 인플레이션율** — 계좌와 무관한 전역 가정이라 "나의 투자계획"에서 분리해 미래예측 가정 팝업으로 이동.

**P2 IA** — `💰 일반계좌 설정` → **`💰 나의 투자계획`**. 매년 투자금 증가율을 [적립금 설정] 팝업으로 옮겨 "매달 얼마 / 몇 년 / 매년 얼마나 늘릴지"가 하나의 투자계획으로 읽히게 했다. **목표비중은 Portfolio에 그대로 둔다**(현재비중 비교·리밸런싱 실행 맥락이 거기 있다) — 미래예측에는 이동 링크만 뒀다.

**M-1 접근성** — 목표비중 모달의 role select(10px/25px), 비중 % 입력(34px), [종목 추가](34px), 국내/해외 split 입력, 취소/확인, 목표금액 미리보기(11px)를 44px / 12px 기준으로 맞췄다.

### 다음 세션이 반드시 알아야 할 함정 (Phase 24-B 항목에 추가)
- **`updateProjection()`은 이제 DOM이 아니라 state를 읽는다.** 예전엔 `inflationRateInput`/`contributionGrowthRateInput`의 DOM 값을 읽어 state에 되썼는데, 두 입력이 draft 팝업 안으로 들어가면서 **"취소해도 draft 값이 state로 새어 들어가는"** 경로가 됐다. 입력을 팝업으로 옮길 때는 이런 역방향 동기화가 남아있지 않은지 반드시 확인할 것.
- **새 모달은 `SWIPE_MODAL_IDS`와 `MODAL_CLOSE_FNS`(js/03) 양쪽에 등록해야 한다.** 한쪽만 등록하면 Android 물리 뒤로가기가 팝업을 못 닫고 "앱 종료" 경로로 빠진다(Phase 24-B에서 실제로 겪은 결함).
- **`.touch-target`은 `@media (max-width: 639px)` 한정이다.** 태블릿(768px)에서는 적용되지 않아 32px로 떨어진다 — 44px가 필요하면 `min-h-[44px]`를 명시할 것.
- **텍스트 크기는 컨테이너가 아니라 실제 innerHTML을 만드는 쪽에 있을 수 있다.** 목표비중 미리보기가 그랬다(컨테이너 클래스를 고쳐도 11px 그대로였음).
- Browser pane `document.hidden` 이슈와 cache-first SW 이슈는 아래 Phase 24-B 항목 참고(그대로 유효).

### 검증 결과 (v211)
ESLint 0 · Unit 108/108 · **Playwright 184/184** · SW Release Guard PASS(v211) · 375/390/412/768 × Light/Dark 16/16 · 가로 overflow 0 · 목표비중 모달 12px 미만 텍스트 0건(수정 전 6건).
**MC baseline 유지**: 가구 전체 P50 12.95억 / 실질 7.90억 / 목표확률 95% 초과 / milestone 6.44·8.19·10.34·12.95억, owner MC 신랑 7.77억 + 와이프 5.18억 = 12.95억 가산성 유지.

### backlog (PM이 "착수 금지"로 지정 — 임의 착수 금지)
1. Range Bar 제거 권장(milestone 표 마지막 행을 문자 그대로 중복, MC 결과 영역의 16.5% 점유)
2. Hero owner별 분해(계산 기반은 `simulateRebalancedPreset(preset, maxYears, ownerFilter)`로 이미 마련됨)
3. MC 안내 카드 7개 통합
4. MC 결과 자동 소거 개선(`js/05` `updateProjection`의 `resetMonteCarloUiToReady()` — 시세 자동 갱신이 10초 기다린 MC 결과를 지운다. **Phase 19-P1부터 있던 기존 동작이지 회귀가 아니다**)
5. `openExchangeRateModal()` 호출자 0개 확정 — PM 지시로 삭제하지 않고 유지 중
6. MC 목표금액 영속화(새로고침하면 사라짐)
7. 인플레이션 팝업 + MC fee 팝업 통합(PM이 이번엔 하지 말라고 명시)
8. **전역 `.touch-target`이 640px 이상에서 미적용** — 이번엔 목표비중 모달만 명시 보강했고, 앱 전체의 다른 touch-target 버튼은 태블릿/데스크탑에서 32px로 남아 있다
9. **`runAnnualPreviewMC`에 동일한 배열 할당 패턴** — UI가 쓰지 않는 preview 경로라 Phase 26에서 건드리지 않았다(병목 미확인 코드는 최적화하지 않는다는 원칙)
10. **저사양 Android 실기기 MC 성능 실측** — 위 "측정 함정" 참고, 현재 환경에서는 측정 불가
11. **Dashboard 상단 Utility 배치** — 환율 숫자/주야간 전환/서버 동기화/설정이 모바일에서 의도한 한 줄 그룹으로 보이지 않는다(PM 지적, 미착수)
12. **전역 가독성 정책** — 「절세계좌 현황」 타이틀을 모바일 최소 가독성 기준으로 삼고, 일반 UI 텍스트가 그보다 작아지지 않게 한다. 중요도는 작은 글자가 아니라 색상/명도/weight로 구분하고 핵심 숫자는 더 크게(PM 방향 제시, 미착수)
13. **금액 천 단위 구분자** — 표시 계층에서만 `1000000원 → 1,000,000원`. 계산/state 값은 변경하지 않는다(PM 지적, 미착수)

### 알려진 환경 이슈
`e2e/17`이 간헐적으로 `browser.newContext: Target page, context or browser has been closed`로 실패한다. `git stash` A/B 각 10회 측정 결과 **baseline 1/10 · Phase 25 2/10**으로 동일 오류 유형이고 표본 오차 범위다 — assertion 실패가 아니며 제품 회귀가 아니다. 단독 실행하면 11/11 통과한다.

---

## 이전 세션 요약 (2026-09-06) — Phase 23(Header 모바일 UX) + Phase 24(Owner별 Monte Carlo) **V1.1 v209 → v210**

**커밋**: `05e701a` "release: V1.1 v210 phase24b owner monte carlo" — **push 완료**(직전 `0bdda76`(v209 phase22) 위에 이어짐). **V1.1은 이제 v210이다.**

### 무엇이 바뀌었나

**Phase 23 (Header 모바일 UX)** — 설정 기어 wrapping + 1024~1099px overflow 해결.
근본 원인은 flexbox `min-width:auto`(자식이 콘텐츠 크기 아래로 안 줄어듦)와 **환율 뱃지가 데스크탑 폭에서 `sm:` 클래스 때문에 359px까지 커진다**는 점이었다. 1행에 억지로 밀어넣으면 Server Sync가 잘려서, PM이 명시 허용한 **의도적인 2행 구조**로 갔다 — 환율 뱃지가 단독 1행, 다크모드/서버동기화/설정이 2행, `min-[1200px]`부터 1행으로 합쳐진다. 모든 유틸 버튼 `w-11 h-11`(44px). Header의 "환율보기" 버튼은 제거하되 환율 숫자와 `#exchangeRateModal` 자체는 PM 지시대로 유지.

**Phase 24-B (Owner별 Monte Carlo)** — MC를 신랑/와이프/가구 전체 3관점으로 제공. 기본은 "가구 전체".
- **핵심 설계**: MC 코어 엔진 `js/15`는 **일절 수정하지 않았다**. 입력 생성 레이어에만 optional `ownerFilter`를 스레딩했다(js/19 → js/18 → js/16 → js/05). 인자를 생략하면 기존 동작과 **비트 동일**이 되도록 설계했고, `git stash`로 이전 코드를 복원해 실제로 A/B 실행 대조해 검증했다.
- **가구 전체 pooled 비중을 owner MC에 재사용하지 않는다** — `computeHouseholdTargetInstrumentWeights(ownerFilter)`가 ownerFilter가 있으면 `computeOwnerTargetInstrumentWeights(owner)`로 분기한다.
- Scenario 섹션: 기본 접힘 아코디언 + 절세계좌 유무에 따른 일반계좌/전체 자산 토글(`hasDistinctTotalAssetScenario()`)로 중복 표시 제거.
- 긴 MC 서두 설명은 **내용을 한 글자도 지우지 않고** 재사용 가능한 `#mcInfoModal` 팝업으로 이동.

### 최종 검증에서 발견해 함께 고친 결함 3건(전부 Phase 24-B가 만든 것)
1. 관점 세그먼트 비활성 버튼에 `aria-pressed` 누락 → 스크린리더가 3지선다로 인식 못 함.
2. 팝업 열기/닫기 컨트롤 44px 미달(ⓘ 32px, X 20×20px, 닫기 40px).
3. **`mcInfoModal`이 `SWIPE_MODAL_IDS`(js/03)에 미등록** → Android 물리 뒤로가기가 팝업을 못 닫고 "한 번 더 누르면 종료" 경로로 빠짐. `MODAL_CLOSE_FNS`에만 등록하고 이 배열을 빠뜨린 게 원인. **새 모달을 추가할 때는 두 곳 모두 등록해야 한다.**

셋 다 `e2e/29`의 test 11·12·13으로 고정했고, **test 13은 수정을 되돌리면 실제로 FAIL함을 확인**해 무의미한 통과가 아님을 입증했다.

### 검증 결과 (v210)
ESLint 0 · Unit 108/108 · **Playwright 152/152** · SW Release Guard PASS(v210) · 8개 뷰포트(375/390/412/768 × Light/Dark) 가로 overflow 0 / 터치 44px · 가구 전체 P50 12.95억·실질 7.90억·목표확률·milestone 4행이 이전 baseline과 동일 · **신랑 7.77억 + 와이프 5.18억 = 가구 전체 12.95억** 가산성 확인 · σ>0(합성 이력 주입, 삼성전자 σ=0.2118/VOO σ=0.1424)에서도 owner 격리 비트 동일 확인.

### 다음 세션이 반드시 알아야 할 함정 2가지
- **Browser pane이 `document.hidden=true`면 CSS transition이 t=0에 멈춘다.** 아코디언 높이가 0으로, 차트가 평평하게 측정되는데 **제품 버그가 아니다**. `*{transition:none!important}`를 임시 주입하고 측정하거나 Playwright(실제 가시 브라우저)로 확인할 것. `requestAnimationFrame`도 안 돌아서 rAF 루프를 쓰면 타임아웃난다.
- **Service Worker가 cache-first라 편집이 화면에 안 나타난다.** 브라우저 검증 전 매번 SW unregister + `caches.delete()` 후 reload할 것.

### backlog (PM이 명시적으로 "이번엔 건드리지 말 것"으로 지정 — 임의 착수 금지)
1. **Range Bar 제거 권장** — `mcRangeBarsArea`/`mcRangeBarsRealArea`(명목 99px + 실질 99px = 198px)가 milestone 표 마지막 행을 **문자 그대로 중복**하며 MC 결과 영역의 16.5%를 차지한다. 표는 같은 228px에 4시점 × 명목/실질을 담아 정보량이 4배다.
2. **Hero owner별 분해** — 계산 기반은 이미 마련됨(`simulateRebalancedPreset(preset, maxYears, ownerFilter)`).
3. MC 안내 카드 7개 통합.
4. **MC 결과 자동 소거 개선** — 시세/환율 자동 갱신 타이머가 `updateProjection()`을 부르고 그게 `resetMonteCarloUiToReady()`를 호출해, 사용자가 10초 기다린 MC 결과가 말없이 사라진다. `js/05:2178`. **Phase 19-P1부터 있던 기존 동작이지 Phase 24-B 회귀가 아니다**(git diff로 확인함).
5. **`openExchangeRateModal()` 호출자 0개 확정** — Phase 23-C Final의 Header 버튼 제거 결과. PM 지시로 삭제하지 않고 유지 중.

---

## 이전 세션 요약 (2026-09-06) — Phase 21(Full-System Deep Audit, 읽기전용) + Phase 22(V1.1 Hardening & Quality Sprint)

**커밋**: `release: V1.1 phase22 hardening` - PM 최종 승인 후 이 파일을 포함해 커밋·push됨(실제 해시는 `git log -1`로 확인). Phase 21은 읽기 전용 audit이라 별도 커밋 없이 Phase 22에 통합.

### Phase 21 - V1.0 v209 Full-System Deep Audit(읽기 전용, 코드 변경 없음)
Parts A~W 전체 audit 수행(UI 인벤토리/중복/용어/데드코드/State 정합성/Import-Export/Safety/모바일·다크모드/성능/테스트커버리지/보안 등). 코드 변경 0건, 임시 분석 스크립트(dead-code/DOM-orphan cross-reference)는 사용 후 삭제. Master Backlog(T-01~T-18)로 정리되어 Phase 22 작업 지시의 근거가 됨.

### Phase 22 - V1.1 Hardening & Quality Sprint(실제 구현, STEP 0~18)
Phase 21에서 찾은 항목 중 PM이 선별한 것만 구현. **계산모델/State 의미/Safety 임계값 변경 없음**(전부 bit-identical 재확인됨), 신규 기능 없음, 오직 dead-code 제거·표시 정합성·검증 강화·용어 통일만 수행.

1. **STEP 1 - Legacy Monte Carlo 완전 제거**: `js/05-future-projection.js`에서 미사용 레거시 MC 블록(~156줄: `createSeededRandom`/`runMonteCarloSimulation`/`renderMonteCarloSection`/`renderMonteCarloChart` 등, 현재 MC 엔진은 js/15~19가 전담)을 삭제. `computeTargetPortfolioVolatilityPct()`가 부수적으로 orphan화됐지만 PM 지시 범위 밖이라 보존.
2. **STEP 2 - 개별 dead code 6건 제거**: `getProjectionGroupLabel`+`PROJECTION_GROUP_LABELS`(js/05), `getAssetProjectionFeeRate`(js/05), `parseInputValue`(js/01), `getTotalLineColor`/`getTotalLineHaloColor`(js/11). `getGroupReturnRate`/`categoryReturns`/마이그레이션 함수는 PM 지시대로 보존.
3. **STEP 3 - targetLabel fallback 정합성 수정**: `js/04-rebalancing.js`의 `computeIndividualRebalanceGuide()`가 `t.label`만 쓰던 것을 `t.label || t.name || t.ticker || '(이름 없음)'`로 수정(`computePortfolioTargetSummaryRows()`의 기존 공식과 동일하게 통일) - name만 있고 label이 없는 타겟의 드릴다운 연결이 끊기던 버그 수정. 신규 e2e `e2e/23-phase22-step3-label-fallback.spec.js`(3개).
4. **STEP 4 - JSON append 오버셀 검증 추가**: `js/12-import-export-sync.js`의 JSON "추가하기" 모드에 Phase 13 Excel 업로드와 동일한 `findExcelOversellViolations()` 기반 원자적 거부를 적용(신규 `buildJsonImportOversellAlertMessage()`, js/06). 기존 append 정책(assets 병합/거래id 중복 스킵)은 무변경. 신규 e2e `e2e/24-phase22-step4-json-oversell.spec.js`(6개).
5. **STEP 5 - JSON 백업 라운드트립 회귀 테스트 추가**(코드 변경 없음, 테스트만): `e2e/25-phase22-step5-json-roundtrip.spec.js`(2개).
6. **STEP 6 - Assets 관점전환 세그먼트 컨트롤(Phase 18) 전용 회귀 테스트 추가**(코드 변경 없음): `e2e/26-phase22-step6-assets-segmented-control.spec.js`(3개).
7. **STEP 7 - Portfolio 드릴다운(Phase 17) 전용 회귀 테스트 추가**(코드 변경 없음, STEP 3 수정 검증 포함): `e2e/27-phase22-step7-portfolio-drilldown.spec.js`(3개).
8. **STEP 8 - MC 목표금액 입력에 `min="0"` 추가**(index.html `#mcGoalAmountInput`) - 음수 입력은 기존에도 `if (goalAmount > 0)` 게이트로 안전하게 무시되고 있었음을 먼저 실측 확인 후 진행한 순수 UI 어포던스 추가.
9. **STEP 9 - 용어 통일("기대수익률" → "기준 연간 성장률")**: `js/21-safety-layer.js`의 사용자 노출 문구(제목/메시지) 전부 통일, `js/05-future-projection.js`의 가정 리스트에 "현재 자산(일반계좌)" 라벨 명확화(범위 표기). **내부 함수명/변수명(`SAFETY_EXTREME_RETURN` 등)은 PM 지시대로 무변경**. `test/safety-layer.test.js`, `e2e/07-semantic-safety.spec.js` 어서션 동기화.
10. **STEP 10 - `#mcGoalArea` 위치 조정**: P50/실질가치 박스 직후·`#mcSafetyCritical` 이전으로 이동(기존 위치는 disclaimer 문단 뒤라 목표달성확률을 보기 전에 다른 텍스트를 먼저 지나야 했음).
11. **STEP 11 - Safety 그룹 카드 recommendation 중복 제거**: `js/22-safety-ui.js`의 `renderSafetyIssueGroupCard()`가 그룹 내 자산 수만큼 반복 출력하던 recommendation 문구를 카드당 1회만 표시하도록 수정(그룹 멤버 전체가 동일한 정적 문자열임을 확인 후 진행).
12. **STEP 12 - 고인플레이션 Safety 정책**: 근거 있는 임계값 기준이 없어 **구현하지 않음** - PM 정책 결정 필요 항목으로 backlog에 남김.
13. **STEP 13 - 모바일/다크모드 회귀 확장 검증**(코드 변경 없음, 검증만): 375/390/768/1024/1440px × Light/Dark 전수 확인. **신규 발견(미수정, backlog)**: 헤더의 환율뱃지/다크모드/서버동기화 버튼 그룹이 **약 1024px~1099px 구간**(Tailwind `lg:` 브레이크포인트 활성 직후, 1023/1100/1200/1440px는 전부 정상 - 직접 측정으로 경계 확인)에서 body 기준 최대 약 76px 가로 오버플로 발생. 원인: 이 구간 미만에서는 `w-full overflow-x-auto`가 컨테인하지만 `lg:`부터 `lg:w-auto lg:overflow-visible`로 전환되며 컨테인먼트가 풀리고, 이 flex item에 `min-width` 제약이 없어(전형적 flexbox `min-width:auto` 이슈) intrinsic content width(약 527px)를 그대로 요구해 부모 폭을 초과함. Phase 22 변경과 무관(해당 index.html 편집은 미래예측/MC 섹션에만 있었음). 헤더 전체에 영향을 주는 수정이라 STEP 13 범위를 벗어난다고 판단해 수정하지 않고 finding으로만 기록 - **P2, 예상 최소 수정 범위: 해당 div에 `lg:min-w-0` 한 줄(단, 헤더 전체 회귀 재확인 필요)**.
14. **STEP 14 - 신규 테스트 실효성 검증**: STEP 3/4의 신규 e2e는 `git stash`로 수정 전 코드를 복원해 실패함을 직접 확인 후 재적용(load-bearing 확인 완료).
15. **STEP 15 - Release/SW Guard 스크립트 추가**: `scripts/verify-sw-release.js`(신규, package.json 미연결) - CACHE_NAME/appVersionLabel 버전 일치 + APP_SHELL 파일 존재 여부를 기계적으로 검사. **주의**: 이 스크립트 검증 중 `git checkout -- index.html`을 실수로 실행해 STEP 8/10의 uncommitted 변경을 잠깐 날렸으나 즉시 감지하고 동일 내용으로 재작업 + 전체 회귀 재실행으로 복구 완료(사용자 개입 없이 자체 복구).
16. **STEP 16~18**: 이 섹션(문서화) + 최종 회귀(npm test 108/108, ESLint 0, Playwright는 아래 "E2E 인프라 이슈" 참고) + Before/After 비교(P50="12.95억"/실질 P50="7.90억"류 단일자산 결정론적·MC 시나리오 값이 STEP 1/2/10 전후 bit-identical, 실제 브라우저로 Dashboard→Assets→Transactions→Portfolio→Projection→MC 전체 여정 및 Safety 경고 렌더링 확인 완료).

### E2E 인프라 이슈(Phase 22 최종검증에서 근본원인 확인, backlog)
전체 Playwright 스위트(6 workers 병렬)를 연속 7회 재실행한 결과 6회는 123/123 PASS, 1회는 122/123(그 1회 실패한 파일은 `e2e/19-f1-mc-zero-asset.spec.js` - 애초 보고했던 `e2e/07`과는 **다른 파일**). 실패 지점은 항상 테스트 코드 실행 이전(`browser.newContext: Target page, context or browser has been closed`). 원인: `js/14-settings-boot.js:226`의 `refreshPricesAndRates()`가 모든 페이지 로드마다 Yahoo Finance/allorigins.win 등 실제 외부 API로 네트워크 요청을 보내는데(테스트 환경에서 CORS로 막히지만 요청 자체는 실제로 나감), 6개 워커가 동시에 이를 반복하면서 드물게 Chromium 프로세스가 죽는 인프라 레벨 이슈 - 특정 테스트의 assertion/로직 결함이 아니며 Phase 22 변경과 무관함(무작위로 다른 파일에서 발생하는 것이 그 증거). **완전한 결정론적 해결은 e2e 전역에 걸쳐 외부 API를 `page.route()`로 차단하는 테스트 인프라 변경이 필요하나, 이는 123개 테스트 전체의 실행 경로에 영향을 주는 광범위한 변경이라 Phase 22 범위(unrelated refactoring 금지) 밖으로 판단해 시도하지 않음.** retry 증가/skip/assertion 완화도 하지 않았음(PM 지시).

### Git 상태 - Phase 22 커밋 완료
수정: `index.html`, `js/01-core-state.js`, `js/04-rebalancing.js`, `js/05-future-projection.js`, `js/06-transactions.js`, `js/11-refresh-history.js`, `js/12-import-export-sync.js`, `js/21-safety-layer.js`, `js/22-safety-ui.js`, `test/safety-layer.test.js`, `e2e/07-semantic-safety.spec.js`, `CLAUDE_HANDOVER.md`(이 파일).
신규: `e2e/23~27-phase22-*.spec.js`(5개), `scripts/verify-sw-release.js`.
**`​.claude/launch.json`은 이번에도 로컬 전용(브라우저 프리뷰 툴이 자동 관리하는 dev-server 경로/포트 설정) - Phase 22 작업과 무관하게 세션 내내 변경돼 있었고 커밋에서 제외했다.**

### 다음 세션이 알아야 할 것
**V1.0 v209는 그대로 유지**(이번 Phase는 버전 bump 없음 - SW CACHE_NAME/appVersionLabel 무변경, `scripts/verify-sw-release.js` PASS 확인됨). STEP 12(고인플레이션 Safety 정책), STEP 13의 1024~1099px 헤더 오버플로(P2), 위 "E2E 인프라 이슈"는 **PM 승인 전까지 임의로 구현/수정하지 않는다** - 이 인계장을 읽었다고 시작하지 말 것.

---

## 최근 세션 요약 (2026-09-05, 계속 18) — Phase 20: Release Cache/Version Finalization (v208 → v209)

**커밋**: `0b60566` "release: V1.0 v209 cache version bump" - **push 완료**(직전 `d756f64` 위에 이어짐).
**V1.0은 이제 v209다.**

### 이번 세션에서 완료된 작업

Phase 19-Final(`d756f64`)까지의 변경(Excel oversell/IA P1·P2/다크모드 MC 보존 수정 등)이 **실제 기존 사용자에게 전달되는지**를 Service Worker/cache 관점에서 검증했다.

1. **핵심 발견(실제 브라우저 재현)**: `sw.js`의 fetch 핸들러는 동일 출처 앱 셸 파일에 대해 완전한 cache-first 전략을 쓴다(`caches.match(req)`가 있으면 네트워크를 아예 확인하지 않음). `CACHE_NAME`이 `v208`에서 전혀 바뀌지 않았으므로 브라우저의 기본 SW 업데이트 감지(스크립트 바이트 비교)가 새 install/activate 주기를 트리거하지 않는다 - 캐시에 `js/05-future-projection.js`의 옛(스텁) 내용을 직접 주입한 뒤 **일반 새로고침**(수동 unregister/캐시삭제 없이)만으로 재현: 최신 코드가 아니라 주입해둔 옛 콘텐츠가 계속 실행됨을 확인했다. 즉 **기존 v208 사용자는 Phase 13~19-Final의 모든 수정(Dark Mode MC 보존 수정 포함)을 영원히 받지 못하는 상태였다.**
2. **최소 수정**: `sw.js`의 `CACHE_NAME`을 `smart-asset-manager-v208` → `smart-asset-manager-v209`로 변경(+사유 주석), `index.html`의 `appVersionLabel`을 `v208`→`v209`로 갱신. **그 외 아무것도 건드리지 않음** - `APP_SHELL`(여전히 js/01~14만 포함, js/15~22는 미포함 - 기존 R-2 한계 그대로 유지), install/activate/fetch 로직, skipWaiting/clients.claim 전부 무변경(이미 올바르게 구성돼 있었음 - activate가 CACHE_NAME과 다른 이름의 캐시를 자동으로 지우는 로직을 직접 재현해 정상 동작 확인).
3. **검증**: 신규 사용자(빈 캐시) 정상 동작, localStorage(assets/rebalance/projection 등)는 SW 캐시와 완전히 별개 저장소라 이번 변경과 무관하게 보존됨을 확인. Phase 19-P1 P1 기능(다크모드 토글 시 MC 결과 보존) v209 환경에서 재확인 PASS.
4. **테스트**: npm test 108/108, ESLint 0 problems, Playwright 106/106(무변경 - 새 테스트 추가 없음, 코드 로직 변경이 없으므로).

### 다음 세션이 알아야 할 것

**V1.0은 이제 v209다** - `sw.js`/`index.html`을 다시 볼 때 이 버전 기준으로 판단할 것. `APP_SHELL`이 `js/15-monte-carlo-engine.js`~`js/22-safety-ui.js`를 포함하지 않는 것은 **의도적으로 그대로 둔 기존 한계**(이번 Phase는 cache/version 문제만 해결, APP_SHELL 재설계 아님) - 이 파일들은 fetch 핸들러의 런타임 캐싱(첫 요청 시 네트워크 후 캐시 저장)으로 결국 캐시되지만 install 시점에 미리 채워지지는 않는다. **앞으로 코드가 바뀔 때마다 CACHE_NAME을 함께 올리는 이 프로젝트의 기존 관행을 반드시 지킬 것** - 이번 Phase 20이 그 관행이 누락됐을 때 실사용자에게 실제로 어떤 영향이 생기는지 실측으로 확인한 사례다. `.claude/launch.json`은 이번에도 로컬 전용(scratchpad) - 커밋 대상 아님. `git pull`로 이 커밋을 받았는지 먼저 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-05, 계속 17) — Phase 13~19-Final: Excel oversell, V1.0 IA P1/P2, 통합 UX 검증, Dark Mode MC 보존 수정 (v208 유지, post-release stabilization)

**커밋**: 이 섹션 작성 직후 `release: V1.0 v208 post-release stabilization`으로 커밋·push 예정(아래 "다음 세션이 알아야 할 것"의 실제 커밋 해시로 갱신될 것). **버전은 v208 그대로 유지** - 이번 커밋은 신규 기능이 아니라 v208 위에 쌓인 버그 수정/IA 정리이므로 CACHE_NAME/appVersionLabel을 올리지 않았다. **주의**: 실사용자 브라우저에 이미 v208 Service Worker가 캐시돼 있다면 이번 변경(특히 Phase 13 Excel oversell 검증, Phase 19-P1 Dark Mode 수정)이 즉시 반영되지 않을 수 있다 - 필요 시 PM이 별도로 버전 bump 여부를 결정할 것.

### 이번 세션에서 완료된 작업(Phase 13~19-Final 누적, 하나의 커밋으로 정리)

1. **Phase 13 - Excel 대량 거래입력 초과매도 검증**(V1.1-M01 구현): `findExcelOversellViolations()`/`buildExcelOversellAlertMessage()`(js/06-transactions.js) 추가 - 엑셀 업로드 시 보유수량을 초과하는 매도가 하나라도 있으면 파일 전체를 원자적으로 거부(부분 반영 없음). 기존 `computePositionsAndRealizedPnL()`의 `Math.min()` clamp는 무변경. 신규 e2e `e2e/20-phase13-excel-oversell.spec.js`(4개).
2. **Phase 14/14-A/14-B - Legacy 감사 + N-1 수정**: "데이터 초기화" 핸들러(js/14-settings-boot.js)가 `monthlyContributionByOwner`를 `years:15`로 하드코딩하던 것을 신규 설치 기본값(`years:null`)과 일치하도록 `normalizeMonthlyContributionByOwner()` 재사용으로 수정. 신규 e2e `e2e/21-n1-reset-default.spec.js`(3개).
3. **Phase 15/16/16-B/16-C - V1.0 IA 설계**(코드 변경 없음): Dashboard/Assets/Portfolio/Future Projection/Monte Carlo 전면 재검토 후 P1(우선 구현)/P2(후속) 항목 확정.
4. **Phase 17 - IA P1 구현**: Dashboard(관리버튼 6개 → ⚙ 모달 통합, KPI 카드에 금융자산평가금액 보조줄+캡션 추가, 매크로 브리핑 아코디언화), Portfolio(목표비중 진단 카드에 실행 상세 드릴다운 추가 - 기존 계산 함수만 재사용), Future Projection(Hero "지금 계획대로면" 재구성, 미래예상자산 폰트 확대, Scenario/MC 구분 문구·구분선 추가), Monte Carlo(Safety를 critical/일반/INFO 3단으로 분리 - critical은 결과 바로 아래 상시 노출, 나머지는 상세보기 아코디언). 계산/State/Safety 판정 로직 전부 무변경(호출 위치와 표시 위치만 변경). 회귀 확인을 위해 기존 e2e 3개 파일(04/07/09)의 selector 진입 경로만 수정(assertion 의미는 무변경 - Phase 17 최종 검증에서 1:1 대조 완료).
5. **Phase 18 - IA P2 구현**: Assets(4개 독립 아코디언[전체/소유자별/국내해외별/자산군별]을 단일 목록 + 관점 전환 세그먼트 컨트롤로 통합 - `assetListViewMode`가 현재 관점만 기억하고 `renderTable()`이 그 하나만 계산·렌더링, 그룹핑 규칙 자체는 무변경), Dashboard(⚙ 모달 내부를 "데이터 관리"/"주의 - 되돌릴 수 없음"으로 시각 구분), Transactions(Excel 관련 3버튼을 헤더에서 하단 "Excel로 거래 관리" 아코디언[기본 접힘]으로 이동, 헤더에는 "거래 추가"만 남김). Excel oversell 검증(Phase 13) 로직은 완전히 보존, e2e 20의 진입 경로만 아코디언 오픈 클릭 추가.
6. **Phase 19 - 통합 UX 검증**(읽기 전용, 코드 변경 없음): Dashboard→Assets→Portfolio→Transactions→Future Projection→Monte Carlo 전체 흐름을 실제 브라우저(375/1440px, Light/Dark)로 검증. 데이터 연결(거래→자산→포트폴리오→예측→MC) 전부 정상. **P1 1건 발견**: 미래예측 화면에서 Monte Carlo 결과 확인 중 다크모드를 토글하면 결과가 리셋됨. 그 외 P2 5건/P3 3건은 아래 Backlog 참고.
7. **Phase 19-P1 - P1 수정**: 원인은 `darkModeBtn` 핸들러(js/14)가 차트 재도색을 위해 호출하는 `updateProjection()`(js/05)이 마지막에 항상 `resetMonteCarloUiToReady()`를 실행해 MC 결과를 리셋시키는 것. `updateProjection(preserveMcResult)` 매개변수를 추가(무인자 호출은 전부 기존과 100% 동일)하고 `darkModeBtn` 핸들러만 `updateProjection(true)`로 호출해 리셋을 건너뛰도록 수정. MC 결과 표시는 전부 Tailwind `dark:` 클래스 기반(캔버스/JS 색상 계산 없음)이라 DOM을 그대로 둬도 테마만 자동 재도색됨 - Light→Dark→Light 반복 시 `mcResultArea.innerHTML`이 바이트 단위로 완전히 동일함을 실측 확인. 신규 e2e `e2e/22-phase19-p1-dark-mode-mc-preservation.spec.js`(1개) 추가.
8. **최종 테스트**: npm test 108/108, ESLint 0 problems, Playwright 106/106(신규 e2e 3개 파일: 20/21/22).

### Backlog로 신규 기록된 항목(Phase 19 통합 검증에서 발견, 이번 세션에서 구현하지 않음)

**P2**:
- "기대수익률"(js/21 Safety 메시지) ↔ "기준 연간 성장률"(js/05 시나리오 카드) 용어 혼재 - Phase 6-C에서 시나리오 카드 라벨만 좁게 수정하고 Safety 메시지는 범위 밖으로 남은 결과.
- Monte Carlo 결과 화면에서 "목표 도달 가능성"이 P50 직후가 아니라 범위표(milestone table) 이후에 위치.
- Assets 상단 필터바("전체 소유자" 등, 차트 필터)와 자산 관리 카드 세그먼트 컨트롤("소유자" 등, 목록 그룹 전환)의 유사 명칭 중복 - 서로 다른 메커니즘인데 혼동 가능.
- Safety WARNING/INFO 카드 본문이 11px(배지 10px)로 앱의 핵심 숫자보다 작음.
- "미래 예측" 서브탭을 벗어났다가 되돌아오면(다크모드와 무관하게) MC 결과가 리셋됨 - `renderProjection()`이 `updateProjection()`을 무인자로 호출하는 기존 설계(의도된 동작으로 코드에 이미 주석돼 있음, Phase 19-P1에서는 다크모드 토글 경로만 수정하고 이 경로는 그대로 둠).

**P3**:
- Portfolio 진단 카드("비중 축소 검토")와 실행 가이드("-40,000,000원 매도")의 어조 혼재.
- 무티커(채권/현금) 자산의 "예상 매수/매도 수량"이 항상 "0주"로 표시되어 금액 조정과 모순돼 보일 수 있음.
- Safety "운용보수 미확인" 그룹 카드 내부에 동일 안내문이 자산 수만큼 반복 표시.

### 다음 세션이 알아야 할 것

**V1.0은 여전히 v208**(버전 bump 없음, 위 참고). 위 P2/P3 Backlog는 **PM이 우선순위를 결정하기 전까지 임의로 구현하지 않는다** - 이 인계장을 읽었다고 시작하지 않을 것. `.claude/launch.json`은 이번에도 로컬 전용 경로(scratchpad)라 커밋 대상 아님. `git pull`로 이 커밋을 받았는지 먼저 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-05) — Phase 9~12: 적립기간 기능, F-1 MC 자산0 수정, V1.0 Release(v208)

**커밋**: `1bf48a7` "release: V1.0 v208" - **push 완료**(직전 `5f292b6` 위에 이어짐).
**V1.0 Release Candidate = v208로 PM 최종 승인 및 Freeze 완료.**

### 이번 세션에서 완료된 작업(Phase 9~12 누적, 하나의 커밋으로 정리됨)

1. **적립기간(신규 납입 기간) 기능** - `monthlyContributionByOwner[owner].years`(null=제한없음/0=신규납입없음/N=N년)를 Deterministic(js/05)과 Monte Carlo(js/15~19, `contributionStreams`) 양쪽에 동일 의미로 반영. 옛 버전이 저장해 둔 기본값(`years:15`)은 최초 1회 null로 마이그레이션(기존 사용자 결과 보존).
2. **F-1 수정** - `computeHouseholdTargetInstrumentWeights()`(js/05)가 가구 전체 현재원금(grandTotal)이 0일 때 owner별 현재원금 대신 owner별 월적립금 총액을 가중치 기준으로 fallback(임의 instrument/50:50/현금 추가 없음, 기존 목표비중 구조만 재사용). Owner 조합(Case A/B/C/D) 전부 검증, `totalValue>0` 기존 경로는 완전히 동일(bit-identical) 유지.
3. **P1 수정** - `totalValue===0` 신규 사용자도 신규 적립금이 정상적으로 미래예측에 반영(회귀 없음).
4. **초보자 UX 개선** - 미래예측 탭 상단 히어로 요약 카드(현재자산/매달투자/N년후 예상자산), 가정 아코디언, "투자 기간"과 "적립 기간" 라벨 구분, Monte Carlo percentile을 "낮은 편/중간 수준/높은 편"으로 재표현, "월 적립금"→"매달 투자할 금액" 등 문구 순화.
5. **Service Worker cache/version bump(v207→v208)** - `sw.js`의 `CACHE_NAME`과 `index.html`의 `appVersionLabel`을 함께 올림(이 프로젝트 확립된 컨벤션). Release Preparation 단계(Phase 12)에서 이 프로젝트의 "코드 바뀌면 버전도 함께 올린다" 관행이 v207에서 누락된 것을 발견해 PM 승인 후 최소 수정으로 해결 - 실브라우저로 activate 시 구 캐시(v207) 삭제 + 신규 캐시(v208) 생성 + 최신 index.html/js 제공을 직접 재현·확인함.
6. **테스트**: npm test 108/108, ESLint 0 problems, Playwright 98/98(신규 e2e 8개 spec 파일: 11,13,14,15,16,17,18,19).

### Phase 프로세스(다음 세션이 알아둘 만한 특이 패턴)

이번 세션은 Phase 9(구현) → Phase 10(코드 수정 금지 최종 통합테스트) → Phase 10 Follow-up(F-1만 좁게 수정) → Phase 11(V1.0 Release Candidate 최종 검증, 코드 변경 없는 읽기 전용 감사) → Phase 12(Release Preparation, R-1 버전불일치 발견) → Phase 12 Follow-up(R-1만 최소 수정) → 최종 Commit/Push 순서로 진행됐다 - "발견한 문제를 그 자리에서 임의로 고치지 않고, PM 승인을 받은 뒤 범위를 좁혀 별도 단계로 처리"하는 패턴이 여러 번 반복됨.

### Backlog로 신규 기록된 항목(V1.1 이후 검토, 이번 세션에서 구현하지 않음)

- **UX-001 — 금액 입력 천 단위 콤마 적용 범위 통일**(2026-09-05 Phase 12 Legacy Audit에서 문구 정정됨 - 예전엔 "미구현"이라고 잘못 기록돼 있었음): `attachThousandsInputFormatting()`(js/01-core-state.js:647)가 실제로 이미 3곳에 적용돼 있다 - 절세계좌 적립설정 금액(js/05:1299), 월 적립금 총액(신랑/와이프, js/05:2581), 매수 검토 금액(js/10:1639). **누락된 곳은 `mcGoalAmountInput`(Monte Carlo 목표 금액) 1곳뿐**이다. 결과 표시 영역의 `toLocaleString()`은 계산 결과를 "보여줄 때"만 쓰이고 입력 UX와는 별개 함수. **V1.1 검토 시 필수 확인사항(사용자 명시, 여전히 유효)**: 단순히 `type="number"`→`text` 치환으로 바로 구현하지 말 것 - 금액/수량/비율/기간/소수점허용/음수허용/모바일입력/붙여넣기/커서이동삭제/validation/state저장값/계산엔진전달값/Import-Export영향을 각각 구분해서 먼저 설계 검토할 것. 화면 표시값과 내부 계산값을 분리하되 기존 계산 로직의 숫자 semantics는 변경하지 않는 것이 기본 원칙. 이번에도 구현하지 않음.
- **V1.1-M01 — F-3: Excel 대량 거래 업로드 초과매도 검증 누락**(우선순위 High, 2026-09-05 Phase 12 Legacy Audit에서 신규 발견, PM 승인 완료, 상태: Backlog/구현 전): 단일 거래 입력 모달(js/06-transactions.js:553, `computeCurrentHoldingQuantity` 호출)은 저장 직전 초과매도를 차단하지만, 엑셀 대량 업로드(js/06-transactions.js:245-339, `txExcelFileInput` 핸들러)는 이 검증을 거치지 않는다. `computePositionsAndRealizedPnL()`(js/06:18)이 `Math.min(tx.quantity, pos.quantity)`로 조용히 clamp하기 때문에, 거래내역 목록에 표시되는 금액(입력한 수량 그대로)과 실제 계산되는 실현손익(clamp된 수량 기준)이 어긋날 수 있다 - Node 스크립트로 재현 확인됨(보유100주에 1000주 매도 업로드 시 화면엔 ₩75,000,000 매도로 보이지만 실현손익은 100주 기준 ₩500,000만 반영, 경고 없음). **PM이 확정한 V1.1 기본 정책**: 초과매도 발견 시 (a) 자동으로 수량을 줄이거나 (b) 조용히 값을 바꾸거나 (c) clamp로 숨기는 방식이 아니라, **해당 거래 입력 자체를 거부하고 사용자에게 명확한 오류/경고를 제공**하는 방향으로 구현할 것. 계산 함수의 `Math.min()`은 이번에도 건드리지 않았음(V1.1 구현 시점에 다룰 것). 실제 구현 시 엑셀 행 순서에 따른 running balance(매수→매도→매수처럼 뒤섞인 순서)까지 반드시 고려해서 설계할 것.
- (기존 Known Limitation 유지, 재나열 안 함) F-2/F-5/I-5/I-6/R-2(SW APP_SHELL이 js/15~22 미포함)/`updateRebalanceResults()`가 `updateProjection()`을 직접 호출하는 테스트환경 전용 stale-DOM 타이밍 이슈.

### Phase 12 — Legacy Logic & Calculation Health Check (2026-09-05, CLOSED)

Release Preparation 단계였던 위 "Phase 12"(R-1 버전불일치)와는 별개로, V1.0 v208 Freeze 이후 V1.1 착수 전 별도로 진행된 **읽기 전용 감사**(코드 수정 없음, Commit/Push 없음). 자산관리/거래/리밸런싱/Price·FX/State·Persistence/Deterministic Projection legacy 전반을 추적해 F-3(위 참고)을 발견, PM이 🟢 Audit 완료 승인 + F-3을 P2/V1.1-M01(High)로 확정. **V1.0 v208 코드는 이 Audit 때문에 전혀 수정되지 않았고 Hotfix도 만들지 않음 - 그대로 유지.** 이 Audit 자체는 여기서 CLOSED.

### 다음 세션이 알아야 할 것

**V1.0 v208은 PM이 최종 Freeze한 Release Candidate다** - 새로운 개발 과제(V1.1-M01/UX-001 포함)는 이 인계장을 읽었다고 임의로 시작하지 않는다. **V1.1의 범위와 우선순위는 PM이 별도로 결정할 예정** - 그 결정이 있기 전까지 위 backlog 항목을 임의로 구현하지 않는다. `.claude/launch.json`은 이번에도 커밋 대상 아님. `git pull`로 이 커밋(`1bf48a7`)을 받았는지 먼저 확인. **참고**: 이 섹션(Phase 12 Legacy Audit 관련 내용)은 커밋되지 않은 로컬 수정일 수 있다 - `git status`로 CLAUDE_HANDOVER.md가 modified로 남아있다면, 사용자 승인 없이 임의로 커밋하지 말 것.

---

## 최근 세션 요약 (2026-09-04, 계속 16) — Phase 8: 포트폴리오·리밸런싱 UX 개선 (V207)

**커밋**: `b4294ed` "feat: improve portfolio target allocation UX (Phase 8)" - **push 완료**(직전 `711c4ea` 위에 이어짐).

### 완료된 작업

"포트폴리오 구성" 탭의 "신랑/와이프 목표 비중" 섹션 맨 위에 **클릭 없이 바로 보이는** "현재 vs 목표 한눈에 보기" 요약 카드를 신규 추가(`renderPortfolioTargetSummary`, js/04). 사용자가 실제로 설정한 목표 항목마다:

1. **현재 비중 / 목표 비중 표시** - "현재 10% · 목표 30%"
2. **부족/적정/초과 상태 표시** - 색상 배지(부족=파랑, 적정=초록, 초과=빨강), 판정 기준은 ±1%p(UI 표시 전용 상수 `PORTFOLIO_SUMMARY_PARITY_TOLERANCE_PCT`, Safety threshold와 무관)
3. **금액 차이 표시** - "약 2,000만원 부족/초과"
4. **목표 비중 합계 안내** - 지역별 "목표 합계 100% ✓" 또는 "90% - 100%가 되도록 조정해주세요"(기존 합계 검증 로직 재사용, 새 validation 체계 아님)
5. **초보자용 행동 안내** - "새로 투자할 때 이 자산을 조금 더 늘리는 방법을 생각해볼 수 있어요" 등 매매를 직접 지시하지 않는 부드러운 문구

### 기존 계산 재사용 / 변경 없음

`computeRegionTargetAmounts()`/`getRebalanceTotals()`/`computeIndividualRebalanceGuide()` 등 기존 리밸런싱 계산 함수는 전혀 수정하지 않고 그대로 호출만 함(새 계산식 없음). state/transaction schema 변경 없음. projection/Monte Carlo 영향 없음. 상태 판정은 반올림 전 원본값 기준, 반올림은 표시 문자열 조립 시점에서만 적용(`fmtNum(...,1)`).

### 모바일 UX 확인

375px 모바일 뷰포트에서 실제 스크린샷으로 확인 - 가로 스크롤 없이 카드가 정상 표시됨.

### 신규 E2E

`e2e/10-portfolio-target-summary.spec.js`(2개) - 부족/초과/적정 3상태 동시 검증(하나의 시나리오에서), 목표합계≠100% 안내 검증. state를 직접 세팅해 실제 보유자산 이름과 목표 항목 이름을 정확히 일치시키는 방식 사용(seedPortfolio 픽스처는 이름이 달라 이 카드 검증에 부적합해 별도 세팅 함수 작성).

### 테스트 결과

npm test 97/97 PASS · ESLint 0 problems · Playwright **25/25 PASS**(기존 23 + 신규 2).

### 향후 후보(이번 Phase에서 구현하지 않음, 별도 지시 필요)

- 역할(포지션)/가구 합산 기준의 유사 "현재 vs 목표" 요약(기존 "전체 포지션별 목표비중 분석" 카드와 중복 우려로 보류)
- KR_EQUITY/KR_BOND/REAL_ESTATE/CASH CMA 조사(Phase 7 계열에서 이미 보류 확정된 사항, 계속 유효)

### 다음 세션이 알아야 할 것

새로운 개발 과제는 이 인계장을 읽었다고 임의로 시작하지 않는다 - 사용자의 명시적 지시를 받은 뒤에만 진행. `.claude/launch.json`은 이번에도 커밋 대상 아님. `git pull`로 이 커밋(`b4294ed`)을 받았는지 먼저 확인.

---

## 최근 세션 요약 (2026-09-04, 계속 15) — Phase 7-G: 자산·거래 입력 UX 개선 (V207)

**커밋**: `def9c82` "feat: improve asset and transaction input validation UX (Phase 7-G)" - **push 완료**(직전 `c8adb21` 위에 이어짐).

### 완료된 작업

1. **자산 등록 입력 검증**(js/07) - 수량/매수단가가 0 이하일 때 조용히 저장되던 것을 `showToast`로 즉시 안내하고 저장을 막도록 함. HTML `min="0"`은 보조 힌트일 뿐이고, 실제 차단은 JS `quantityVal > 0` / `buyPriceVal > 0` 비교로 이뤄짐(직접 재확인 완료).
2. **초과매도 사전 차단**(js/06) - 신규 함수 `computeCurrentHoldingQuantity(owner, accountType, ticker, name, excludeTxId)`를 추가해, 매도 저장 직전 "지금 보유수량"을 계산하고 초과하면 차단. `computePositionsAndRealizedPnL()`은 전혀 수정하지 않음(완전히 별개의 경량 함수). 의미적 정합성을 Node로 직접 검증: 매수10→매도3→매수5(뒤섞인 배열 순서로 넣어도) = 12, 같은 날짜 tie-break(createdAt 순), excludeTxId로 "수정 중인 거래 자신 제외" 전부 정상 확인.
3. **금융 용어 초보자 설명 추가**(index.html) - "수량/좌수"→"지금 가지고 있는 개수", "매매단가"→"1개(주)당 가격", "총 실현손익"에 hover 툴팁("팔아서 확정된 손익").
4. **신규 E2E**(`e2e/09-asset-transaction-input-validation.spec.js`, 3개) - 실제 자산 등록/거래 입력 모달 UI를 직접 조작해 위 검증들을 확인. (참고: 기존 E2E는 전부 `seedPortfolio` 픽스처로 `state`를 직접 세팅해 이 두 모달 자체를 한 번도 실제로 거치지 않았음 - 이번이 이 두 폼에 대한 최초의 실제 E2E 커버리지.)

### 기존 계산 엔진 변경 없음

`computePositionsAndRealizedPnL()`/`syncAssetsFromTransactions()`/`makeAsset()`/`calcRow()`/transaction schema/state schema/projection/Monte Carlo - 전부 무변경. 이번 변경은 전부 "저장하기 전에 막는" UI 단계 검증 추가일 뿐.

### 테스트 결과

npm test 97/97 PASS · ESLint 0 problems · Playwright **23/23 PASS**(기존 20 + 신규 3).

### 다음 세션이 알아야 할 것

새로운 개발 과제(추가 UX 개선, 새 자산 분류 체계, AI 기능 등)는 이 인계장을 읽었다고 임의로 시작하지 않는다 - 사용자의 명시적 지시를 받은 뒤에만 진행. `.claude/launch.json`은 이번에도 커밋 대상 아님. `git pull`로 이 커밋(`def9c82`)을 받았는지 먼저 확인.

---

## 최근 세션 요약 (2026-09-04, 계속 14) — Phase 7~7-F: CMA Research/Design/Validation, US_EQUITY 실제 적용 (V207)

**Current Version**: V207
**Phase Status**: Phase 7-F Final Validation — **COMPLETE / APPROVED**
**커밋**: `90c9316` "fix: update US_EQUITY CMA to latest Vanguard VCMM 2026-06-30 figures (Phase 7-F Final Validation)" - **push 완료**(직전 `b99e974`(v213) 위에 이어짐).

### 개요

Phase 6 시리즈(투자모델 감사)에 이어, Phase 7(Research)→7-B(Architecture Design)→7-C(Anchor Spec 검증)→7-D(CMA Source 조사)→7-E(제품 방향 재정렬+실제 적용)→7-F(V207 Baseline 전수조사+CMA 원문 최종검증)까지 순차 진행. 핵심 산출물은 **"Region×Asset-Class Anchor→Security Default(무조정 상속)→User Override" 아키텍처**를 설계하고, 그중 **신뢰할 수 있는 원문을 실제로 확보한 US_EQUITY Anchor 하나만** 코드에 반영한 것.

### US_EQUITY CMA

- **Source**: Vanguard Capital Markets Model(VCMM), "Setting realistic expectations" 공식 페이지(https://corporate.vanguard.com/content/corporatesite/us/en/corp/vemo/vemo-return-forecasts.html) — WebFetch로 원문 직접 확인(2회 재현).
- **As-of**: 2026-06-30(모델 실행), 페이지 게시/갱신 2026-07-22
- **Forecast horizon**: 10년 / **Currency**: USD / **Return type**: Total Return(원문 확인) / **통계적 정의**: Geometric returns, 10,000회 시뮬레이션(원문 확인)
- **Official range**: 4.2% ~ 6.2%
- **App 적용값**(Case A 변환식 `12×((1+R)^(1/12)-1)`, Node로 직접 계산 검증): **Conservative 4.1% / Normal 5.1%(range 중간값 5.2%의 변환) / Optimistic 6.0%**
- 반영 위치: `js/05-future-projection.js`의 `SCENARIO_RATE_PRESETS.*.indexRates.foreign` + 9개 tickers, `CMA_SOURCE_METADATA.US_EQUITY`(version:2)

### US_EQUITY Inheritance

S&P500 / NASDAQ / SCHD / MSFT / GOOGL / AAPL / AMZN / META / NVDA — **9개 전부 동일 Anchor 값을 무조정 상속**(개별 Alpha·NASDAQ premium·SCHD premium 없음, 코드로 확인됨). Volatility는 기존 설계 그대로 종목별 실측값(Yahoo Finance 종가) 사용 — Expected Growth와 Volatility는 계속 분리된 입력.

### Legacy Approximation(변경 안 함)

**KOSPI, 삼성전자(KR_EQUITY) / 채권(KR_BOND) / 부동산(REAL_ESTATE) / 현금(CASH)** — 신뢰할 수 있는 forward-looking CMA를 확보하지 못해(Phase 7-D/7-E/7-F 조사 결과) 기존 하드코딩 근사치를 그대로 유지. `CMA_SOURCE_METADATA`에 `status:'legacy_approximation'`으로 명시적으로 구분 기록됨.

### Important Architecture (V207 Baseline 재확인)

```
기존 개인 자산관리 대시보드
    ↓
자산 / 거래 / 적립 / 포트폴리오 / 리밸런싱
    ↓
Deterministic 미래가치
    ↓
Monte Carlo / Inflation / Safety
```

Monte Carlo/CMA는 기존 자산관리 구조 **위에 얹힌 후속 기능**이며, 이 세션에서 처음 작성한 `V207 CURRENT STATE & BASELINE REPORT`(Phase 7-G)를 현재 구조의 **공식 기준선(Baseline)**으로 간주한다. 향후 세션은 이 보고서를 먼저 참고할 것(대화 로그에만 존재, 별도 파일로 저장되지 않았음 — 필요 시 사용자에게 재요청 필요).

### 다른 변경사항(같은 커밋에 포함)

- `[수익률 관리]` 버튼을 일반 사용자 1차 동선에서 제거하고, "수익률 직접 조정(고급)" 저시인성 텍스트 링크로 재배치(index.html) — 내부 메커니즘(`customScenarioRates`, `getTargetProjectionRate`, 키워드 매칭)은 완전히 유지.
- `test/safety-layer.test.js`에 기대수익률 임계값(20%/50%/100%, 음수 비대칭) 경계값 테스트 5개 추가.
- `e2e/08-custom-rate-override.spec.js` 신규 — Override가 Deterministic+MC 양쪽에 동일 반영되는지 확인.
- 회귀: npm test 97/97, ESLint 0, Playwright 20/20 — 전부 유지.

### 다음 세션이 반드시 지킬 것

**다음 개발 방향(KR_EQUITY/KR_BOND/REAL_ESTATE/CASH CMA 조사, Local AI, 추가 금융모델 등)은 이 인계장을 읽었다고 임의로 시작하지 않는다** — 사용자의 명시적 지시를 받은 뒤에만 진행. `.claude/launch.json`은 이번에도 커밋 대상 아님. `git pull`로 이 커밋(`90c9316`)을 받았는지 먼저 확인 — 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-04, 계속 13) — Phase 6/6-B/6-C: 투자모델 검증 감사 + Semantic Safety Fix (v213)

**커밋**: `2abb0a9` "docs: clarify expected return/goal probability/FX/data-period semantics in UI
(Phase 6-C)" - **push 완료**(직전 `9f64864`(v212) 위에 이어짐). 이번 세션은 크게 세 단계로 진행됐다:
Phase 6(읽기 전용 감사) → Phase 6-B(더 깊은 semantic/cross-engine 재감사, 역시 읽기 전용) →
Phase 6-C(감사에서 확정된 semantic 문제만 UI 텍스트로 고치는 구현 단계, 실제 커밋 발생).

### Phase 6 — Investment Model Validation Audit (읽기 전용, 코드 변경 없음)
js/05/15~22 전체를 코드 기준으로 재구성해 23개 항목을 감사했다. 핵심 발견(전부 CODE DEFECT 아님,
MODEL LIMITATION/데이터 품질/문서화 공백):
- 해외자산 환율(FX) 변동이 프로젝션 경로 전체에 전혀 모델링되지 않음(오늘 스팟 환율만 현재 평가액에
  반영, 미래 경로는 환율 고정 가정) - grep으로 js/05/15/16/17/18/19 전체에서 `exchangeRate` 참조가
  없음을 직접 확인.
- 변동성/상관계수가 `fetchDailyCloses(ticker, range='1y')`의 **기본값 그대로** 쓰여, 20년 프로젝션의
  σ/상관계수가 **최근 1년 일별 데이터**로만 추정됨(관측치 개수 충분 vs 그 기간이 미래를 대표하는지는
  별개 문제).
- Expected Return preset(SCENARIO_RATE_PRESETS)은 지수(KOSPI/S&P500/NASDAQ) 레벨은 외부 벤치마크와
  근접해 근거 있으나, 개별 빅테크 종목의 "일반적" 시나리오(GOOGL/META/NVDA 11.5~12.5%)는 시장평균
  초과 지속을 기본 가정하는 셈이라 경제이론적 근거가 약함.
- Fee는 ETF/펀드 연 보수만 반영, 세금/거래수수료/환전비용/spread는 전부 스코프 밖(기존에 이미 알려진
  제한).
- 최종 판정: 🟡 PASS WITH LIMITATIONS.

### Phase 6-B — Semantic & Cross-Engine Audit (읽기 전용, 코드 변경 없음)
사용자가 Phase 6 결과를 승인하지 않고 지적한 핵심 불일치 두 가지를 심층 재검증:
- **"기대수익률"의 실제 통계적 정체성**: `computeMuGBM = 12·ln(1+r/12) + σ²/2`(median-match
  설계)를 r=9%/σ=20% 수치 예시로 직접 계산 - Deterministic 연 성장률(9.376%) = GBM **median**
  경로(9.376%, 완전 일치, 설계 의도대로) ≠ GBM **arithmetic 기대값**(11.590%, `= median ×
  exp(σ²/2)`). 즉 화면의 "기대수익률"은 산술평균(E[R])이 아니라 **중앙값(median) 기준값**임을
  수식으로 증명. `extractMilestoneStats`가 산술평균(`stats.mean`)을 계산은 하지만 UI 어디에도
  표시되지 않는다는 점도 확인.
- **Deterministic vs Monte Carlo 리밸런싱 전략 불일치**: `simulateRebalancedPreset`(js/05)은
  region별 **가중평균 rate 1개를 폐쇄형 복리식 1번**으로 계산 - 이는 암묵적으로 "매 순간 목표비중이
  완벽히 유지되는 연속 재조정"과 수학적으로 동등. 반면 MC는 "연 1회만 재조정, 그 사이엔 실제 드리프트
  허용". median-match 때문에 두 결과가 숫자로 비슷해 보이지만, **같은 전략을 검증한 게 아니라 서로
  다른 가정의 계산**이라는 결론(YES/NO 판정: NO, 동일 전략 아님).
- 그 외 재확인: Sequence of Returns Risk는 적립(accumulation) 단계에만 해당(은퇴 후 인출 단계는
  애초에 이 앱의 모델링 범위 밖 - grep 결과 인출/은퇴 관련 로직 전무), Goal Probability 공식
  재확인(`count(sample>=goal)/n`, 코드와 표현 일치), Price Return(변동성, 비수정 종가) vs Total
  Return(preset, 추정) 기준 불일치 가능성.
- 최종 판정: 🟠 MODEL SEMANTIC FIX REQUIRED(코드 결함 아님, 용어/설명 층위 문제로 한정).

### Phase 6-C — Semantic Safety Fix (실제 구현 + 커밋)
사용자가 🟡 조건부 승인하며 "계산 엔진은 재설계하지 않는다, UI/설명 문구만 고친다"고 범위를 못박은
단계. **계산식/판정 로직 완전 무변경**(`git diff --stat`으로 js/15/16/17/18/20/22 diff 0줄 확인) -
아래는 전부 라벨/설명문/주석/새 INFO 카드(값에 영향 없는 순수 설명)만 추가:
1. 시나리오 카드 라벨 "기대수익률" → **"기준 연간 성장률"**(js/05 `renderScenarioSummaryCards`).
2. Monte Carlo 섹션 설명문(index.html) 전면 개정 - "평균이 아니라 전형적(중앙값) 경로", "Deterministic은
   목표비중이 항상 유지된다는 가정의 단순 계산", "같은 조건을 두 방식으로 검증한 것이 아니라 서로 다른
   가정" 명시.
3. `js/21-safety-layer.js`에 기존 `explainResultAlwaysOn` 패턴을 그대로 따르는 새 INFO 설명 함수 5개
   추가: `explainExpectedReturnSemanticAlwaysOn`(기대수익률=median 의미), `explainGoalProbability
   SemanticAlwaysOn`(목표 설정 시에만, 조건부 확률이지 실제 미래 확률 아님), `explainHistorical
   DataPeriodAlwaysOn`(변동성/상관관계 데이터는 최근 약 1년), `explainFxRiskIfForeign`(해외자산
   비중>0일 때만 조건부 - 미래 환율변동 미반영 고지), `explainAccumulationScopeAlwaysOn`(적립 단계만
   다룸, 인출 단계 아님). js/19가 MC 결과 렌더링 시 이 5개를 `mcSafetyIssues` 카드 영역에 함께 표시.
4. `js/09`(fetchDailyCloses)와 `js/05`(SCENARIO_RATE_PRESETS)에 Price Return vs Total Return 기준
   불명확성을 사실 그대로(임의로 확정하지 않고) 문서화하는 개발자 주석 추가.
5. 신규 `e2e/07-semantic-safety.spec.js`(4 test) - 라벨/설명문/5개 안내 카드의 표시·미표시(FX는
   해외자산 있을 때만, Goal Probability 설명은 목표 설정했을 때만) 조건을 검증.
6. 회귀: `npm test` 92/92(무변경), `npx eslint .` 0 problems, Playwright **18/18**(기존 14 +
   신규 4) 전부 통과.

### 다음 세션이 알아야 할 것
- Phase 6/6-B에서 나온 **V1.1/V2 후보**(이번엔 구현하지 않음, 사용자가 향후 우선순위 재검토 예정):
  σ/상관계수 추정 기간을 1년보다 늘리는 방안, 해외자산 σ에 FX 변동성을 합성하는 근사 모델, 개별
  종목 preset의 "일반적" 시나리오 재검토(시장평균 수렴 가정 강화), `stats.mean`(산술평균)을 P50과
  나란히 노출하는 방안, Deterministic 엔진에 명시적 연 1회 재조정 로직 추가(상당한 재설계라 신중한
  별도 논의 필요).
- Phase 6-C에서 추가한 5개 `explain*AlwaysOn/`If*` 함수는 **판정 로직이 아니라 순수 설명**이다 -
  이후 세션에서 Safety Layer를 건드릴 때 이 구분(assess*=판정, explain*=설명)을 유지할 것.
- `.claude/launch.json`은 이번에도 커밋 대상 아님(항상 그대로 유지).
- `git pull` 먼저 해서 이 커밋(v213, `2abb0a9`)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-04, Node.js 있는 PC, 계속 12) — Phase 5 핵심 Playwright E2E 구축 (v212)

**커밋**: `9f64864` "test: add core Playwright E2E coverage" - **push 완료**(직전 `8f06c7c`(v211) 위에
이어짐). 실제 사용자 흐름(포트폴리오 입력 → Monte Carlo 실행 → Safety 판정 → 결과 표시)이 브라우저에서
하나의 일관된 시스템으로 동작하는지 자동 검증하는 핵심 E2E 6개(9 test)를 구축했다.

### 이번에 완료된 작업

1. **`e2e/fixtures.js` - 공용 seeding helper**(`seedPortfolio`, `goToProjectionTab`) 신설. 핵심
   설계: 목표 비중 입력을 실제 UI(모달+종목검색)로 흉내내지 않고, `page.evaluate()`로 앱의 실제
   `state`/`makeAsset`/`persistAssets`/`persistRebalance`/`persistProjection`을 직접 호출해 세팅한
   뒤 `page.reload()` - 이유는 (a) 종목검색이 네트워크/캐시 의존이라 flaky해지고, (b) 개별 pct
   input은 앱 자신의 change 핸들러가 즉시 0~100으로 clamp해 "-20%" 같은 값은 애초에 타이핑으로
   만들 수 없기 때문(Negative Weight BLOCK이 방어하는 실제 위험은 JSON 복원 같은 UI-우회 경로임 -
   Phase 3-5에서 이미 실측 확인된 사실). 전부 채권(namedHolding, σ=0) 종목만 써서 가격 이력 네트워크
   조회 자체가 필요 없는 완전히 결정론적인 fixture로 만들었다.
2. **핵심 6개 E2E**(`e2e/01~06-*.spec.js`, 9 test):
   - 01 정상 기본: 포트폴리오 입력→MC 실행→P10/P50/P90/GoalProb에 NaN/undefined/Infinity/음수 없음
   - 02 Weight Sum BLOCK(60%+30%=90%): Deterministic 배너 + MC 양쪽 BLOCK, 잘못된 결과로 안 덮임
   - 03 Negative Weight BLOCK(-20%+120%=100%): Phase 3-5 실제 결함의 회귀 재확인
   - 04 Fee UNKNOWN: 미확인=WARNING(계산은 허용) vs 명시적 0%=WARNING 해소, 구분 확인
   - 05 Inflation: 2.5%→3.5% 변경 시 nominal P50 완전 불변 + real P50만 하락, real goal 명목환산 확인
   - 06 MC 실행/취소: running→cancel→idle→재실행, 완주 시나리오 둘 다 확인
   - 92개 Node 테스트/ESLint(0 problems)/기존 smoke 5개 전부 무손상, **기능 코드(js/05,15~22,sw.js)
     완전 무변경**.
3. **작업 중 겪은 실제 버그(전부 fixture/테스트 쪽, 코드 아님) - 다음에 새 E2E 만들 때 재발 방지용
   기록**:
   - `window.state`로 `waitForFunction` 체크하면 영원히 timeout난다 - classic script의 top-level
     `const`는 `window`에 안 붙는다(함수 선언만 붙음). bare 참조(`state`)로 확인해야 한다.
   - **빈 localStorage로 처음 페이지를 열면 `sampleAssets()`가 진짜 데모 보유자산(GOOGL/MSFT/QQQM/
     SK하이닉스/국고채)을 자동 시딩한다**(js/01 "진짜 첫 실행" 온보딩, 정상 기능) - fixture가
     `state.assets`를 비우지 않고 push만 하면 목표비중 가중치가 크게 희석된다(실측: 100% 세팅했는데
     41.66%로 계산됨). `seedPortfolio()`는 이제 `state.assets=[]`로 먼저 비운다.
   - E2E 테스트용 종목 이름에 "채권/국채" 같은 키워드가 없으면 `classifyCategory`가 위험자산으로
     분류해 실제 가격 이력을 찾으려 시도하고, 여러 개를 동시에 같은 대표지수로 폴백시키면 상관계수가
     전부 1.0에 가까운 퇴화행렬이 되어 Cholesky가 실패한다(CORRELATION_ERROR) - E2E fixture의 종목
     이름은 반드시 채권 키워드를 포함해야 네트워크 불필요 + σ=0 결정론적 테스트가 된다.
   - `eslint.config.js`의 `e2e/**/*.js`는 Node 테스트 러너 코드와 `page.evaluate()` 안의 브라우저
     코드가 한 파일에 섞여 있어, Node 전역과 프로젝트 공유 전역(js/** 스캔 결과)을 **둘 다** 허용해야
     한다(전용 override 블록으로 분리).

### 다음 세션이 알아야 할 것
- **아직 작성 안 된 나머지 E2E**(Phase 5 사용자 요청 12개 중 핵심 6개만 완료) - 나머지: LocalStorage/
  Refresh, Safety WARNING/BLOCK 동시존재, Refresh/State Integrity, Fee Monotonicity(seed 고정 비교),
  Contribution Growth 세부. 다음에 이어서 작성할 때는 이번에 만든 `e2e/fixtures.js`의
  `seedPortfolio()`를 그대로 재사용할 것(채권 키워드 이름 필수, `state.assets` 초기화 로직 이미 포함됨).
- **Fee 편집 UI 상호작용 패턴**: `#mcFeeRatesToggleBtn` 클릭 → `#mcFeeRatesList` 안에서 라벨 텍스트로
  행을 찾아 `input[data-fee-key]`를 채우는 방식(`e2e/04-fee-unknown-warning.spec.js` 참고) - 정확한
  key 문자열(`buildCustomRateKey` 정규화 결과)을 몰라도 라벨 텍스트로 찾으면 안전하다.
- **MC 취소 타이밍**: 8-instrument(채권, σ=0)/50,000회 조합이 "running" 상태를 안정적으로 캐치할 만큼
  충분히 느리다(실측 확인) - instrument 수를 더 줄이면 완료가 너무 빨라 cancel 테스트가 racy해질 수
  있다.
- `.claude/launch.json`은 이번에도 로컬 scratchpad 임시 경로로 남아있을 수 있다 - 커밋 대상 아님.
- **다음 우선순위는 사용자가 재검토 예정** - 계산 로직/UI 신기능은 이번 세션에서 전혀 추가하지 않음.
- `git pull` 먼저 해서 이 커밋(v212, `9f64864`)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-04, Node.js 있는 PC — 회사 PC로 추정, 계속 11) — Node.js 검증 + 검증환경 구축 (v211)

**커밋**: `2adf2fb`(percentile 테스트 수정) → `782e14e`(Playwright+ESLint 검증환경) - **push 완료**.
이번 세션은 처음으로 이 저장소에서 Node.js가 있는 PC(v24.20.0/npm 11.19.0)로 진행됐다 - 이전
세션들(v205~v210)은 전부 Node.js 없는 개인 PC에서 브라우저 콘솔로만 검증했었다.

### 이번에 완료된 작업

1. **Node.js 실제 검증** - 그동안 브라우저로만 확인했던 Monte Carlo Engine/Safety Layer/Inflation/
   Calibration 전체를 처음으로 `node --test`로 실행. `npm ci`로 기존 package-lock.json 그대로
   의존성(adm-zip/iconv-lite) 설치. 발견된 실제 문제 1건: `test/monte-carlo-calibration.test.js`가
   js/15의 **비공개** 내부함수 `percentile`을 직접 import하고 있었다(브라우저는 `<script>` 전역
   노출 때문에 이 실수가 가려져 있었음) - `percentile`을 공개 API로 승격하지 않고, 대신 공개 API인
   `extractMilestoneStats`만 사용하도록 테스트 3개를 재작성해서 고쳤다(엔진 코드는 무변경).
   최종 `npm test`: **92/92 PASS**(merge 9, ticker-master-parse 6, inflation-transform 6,
   monte-carlo-engine 27, safety-layer 35, monte-carlo-calibration 9).
2. **Playwright + ESLint 검증환경 신설**(`eslint.config.js`, `playwright.config.js`,
   `scripts/dev-static-server.js`, `e2e/smoke.spec.js`) - 둘 다 이 저장소에 처음 도입됨.
   - **ESLint 핵심 설계**: 이 앱은 22개 js/*.js가 `<script>` 태그로 순차 로드되며 서로의 top-level
     선언을 전역으로 공유하는 구조라, 순진하게 설정하면 첫 실행에서 **926개 오탐**(no-undef/
     no-redeclare)이 났다. `eslint.config.js`가 js/ 전체를 스캔해 공유 전역 목록을 자동 생성하도록
     만들어(파일이 바뀌면 자동 갱신, 별도 생성파일 없음) 해결 - 최종 `npx eslint .` **0 problems**.
     `no-redeclare`는 `{builtinGlobals:false}` 옵션으로 "자기 자신의 전역 선언"만 무시하고 진짜
     파일 내부 중복선언은 계속 잡는다. sw.js/cloudflare-worker-*.js는 각각 Service Worker/
     Cloudflare Workers 전용 globals 세트 적용(js/**/*.js와 다른 override).
   - **sw.js:477 `no-useless-assignment` false positive**: `isNetworkFirst`가 `try{...}
     catch{return}` 다음의 `if`문에서 실제로 읽히는데도 ESLint v10 신규 규칙이 이 제어흐름을
     못 따라가 오탐 - sw.js 로직은 그대로 두고, `eslint.config.js`에서 **sw.js 파일에 한정해서만**
     이 규칙을 껐다(다른 규칙/다른 파일 영향 없음, 사용자 확인 후 처리).
   - **Playwright smoke test**(5개, `e2e/smoke.spec.js`): 페이지 로드/대시보드 렌더링/JS runtime
     error 없음/핵심 탐색 UI 존재/Monte Carlo UI 로드 - 이 저장소 최초의 실제 브라우저 자동화 테스트.
     `.claude/launch.json`(세션 임시 scratchpad 경로, 커밋 안 됨)에 의존하지 않도록 새 의존성 없이
     Node 내장 모듈만 쓰는 `scripts/dev-static-server.js`(포트 8644)를 만들어 Playwright의
     webServer가 이걸 띄우게 했다 - 다른 PC/CI에서도 그대로 재현 가능.
   - `package.json`에 `lint`/`e2e` npm script 2개 추가(devDependencies: eslint, @eslint/js,
     globals, @playwright/test). 기존 `test`/`update-ticker-master` 스크립트와 dependencies는 무변경.
3. **정상 시나리오/Safety/Projection/상태관리/MC 세부 시나리오는 이번에 작성하지 않음** -
   요청대로 "최소 smoke test 환경"까지만 구축, 나머지 E2E 테스트는 다음 단계 후보로 남김.

### 다음 세션이 알아야 할 것
- **이 PC엔 Node.js가 있다** - 다음에 이 PC에서 세션을 열면(또는 Node 있는 PC라면) `npm test`/
  `npx eslint .`/`npm run e2e`가 전부 즉시 동작해야 한다. 만약 Node.js 없는 PC(v205~v210이 진행된
  개인 PC)로 돌아가면 이 3개 검증은 여전히 브라우저 콘솔로 대체해야 한다.
- **node_modules/ms-playwright 브라우저 바이너리는 이 PC 로컬 전용**(각각 `node_modules/`,
  `C:\Users\<user>\AppData\Local\ms-playwright\`) - git에 커밋되지 않으므로 다른 PC에서는
  `npm ci` + `npx playwright install chromium`을 다시 실행해야 함.
- **npm audit 미해결**: `npm install` 시 "1 high severity vulnerability" 경고가 떴으나, 이 세션
  내내 `npm audit`이 npm registry security-advisory 엔드포인트 네트워크 타임아웃으로 응답하지
  않았다 - 어떤 패키지/취약점인지 **끝내 확인하지 못함**(`SECURITY AUDIT: UNVERIFIED`). `npm audit
  fix`는 실행하지 않았고 package version도 임의로 바꾸지 않았다 - 다음 세션(특히 네트워크가 원활한
  환경)에서 `npm audit` 한 번 더 시도해 실제 내역을 확인할 것.
- `sw.js`의 `no-useless-assignment` off는 **파일 단위**로만 적용됨 - 향후 sw.js에 새 코드를 추가할
  때 진짜 dead-store 버그가 생겨도 이 규칙이 잡아주지 않는다는 점 유의(그 경우 수동 리뷰 필요).
- `.claude/launch.json`은 이번에도 로컬 scratchpad 임시 경로로 남아있을 수 있다 - 커밋 대상 아님.
- **다음 우선순위는 사용자가 재검토 예정** - 계산 로직/UI 신기능은 이번 세션에서 전혀 추가하지 않음.
- `git pull` 먼저 해서 이 커밋들(v211, `2adf2fb`→`782e14e`)을 받았는지 확인 - 이 파일 맨 위 섹션이
  가장 최근이다.

---

## 최근 세션 요약 (2026-09-04, 개인 PC 계속 10) — Phase 4 Monte Carlo Calibration & Investment Model Validation (v210)

**커밋**: `00e1afd` "feat: add Monte Carlo calibration regression suite and stability/sensitivity UI
guidance" - **push 완료**(직전 `21e20da`(v209) 위에 이어짐). "Monte Carlo가 seed/횟수에 안정적인가"
(Numerical Stability)와 "그 결과가 실제로 신뢰할 만한가"(Economic/Parameter Sensitivity)는 완전히
다른 질문이라는 원칙 하에, 두 차례의 설계 감사(Calibration Design Audit → Investment Model
Validation Audit, 실측 데이터로 뒷받침) 후 최소한의 구현만 승인받아 진행한 회차.

### 이번에 완료된 작업

1. **실측 Calibration/Sensitivity 연구(코드화 안 함, 세션 기록으로만 남음)** - 동일 baseline
   포트폴리오(KOSPI 7%/S&P500 9% 유사 2자산)에서: (a) seed 5개 × iteration 5k/10k/50k 그리드로
   P10/P50/P90/GoalProbability의 seed간 상대표준편차 측정(P50: 0.55%→0.18%, **GoalProb(P90 부근
   목표)는 4.06%→0.74%로 다른 지표보다 4~10배 불안정**), (b) σ=0이 9개 seed×count 조합 전체에서
   spread=0(완전 동일)임을 실측 + 구조적 증명(σ=0이면 엔진이 랜덤 shock 자체를 곱하지 않음), (c)
   scalar GBM 이론값과 대조 - median은 `computeDeterministicMonthlyFV`와 상대오차 0(median-match가
   근사가 아니라 정확한 항등식), mean은 median의 1.868배(Jensen 부등식/변동성 항력, 실측도 이론과
   0.5%대로 근접), (d) **정규화된(변화폭 1%p/1%당) Parameter Sensitivity**: Expected Return
   ±1%p→P50 -13.8%/+16.4%, **Fee +1%p→P50 -14.5%~-14.8%(Return과 같은 자릿수 - 정규화 전엔 Fee가
   훨씬 작아 보였는데 이건 변화폭이 달라서 생긴 착시였다는 게 이번 보정의 핵심)**, Volatility
   ±1%p→P50은 거의 불변(-0.9%~+1.2%)이나 P90은 크게 움직임(-4.2%~+5.8%), Contribution Growth
   ±1%p→±4.3%/+4.7%, Monthly Contribution 탄력성 ≈0.6(입력 +1%→P50 +0.6%), **Inflation
   ±1%p(실질가치 기준)→+21.7%/-17.6%(nominal에는 구조적으로 영향 0)** - Return/Fee/Inflation이
   전부 비슷한 자릿수(14~22%)라 "어느 것이 절대적으로 가장 중요하다"고 단정하지 않는 것으로 결론,
   (e) Horizon 5/10/15/20년에서 P90/P10 spread(1.90→3.27배)와 Return sensitivity(4.3%→16.4%)가
   전부 거의 선형 증가, (f) percentile nearest-rank vs linear interpolation 차이는 5,000회에서도
   상대차이 0.01% 미만(seed noise의 100분의 1 이하) - 변경 불필요 결론 재확인.
2. **[SCOPE 발견, 결함 아님]** `MILESTONE_YEARS=[5,10,15,20]`이 하드코딩되어 있어 `years:30`을 넘겨도
   30년 milestone 자체가 생성되지 않음 - [js/05:229](jasan/js/05-future-projection.js:229) 주석에
   "최대 20년 시야, 사용자 요청"으로 이미 의도된 기존 설계임을 확인, 이번엔 변경하지 않음(30년 지원은
   별도 제품 스코프 결정 사항으로 남김).
3. **Calibration 회귀 테스트 신설** (`test/monte-carlo-calibration.test.js`, 9개) - σ=0 invariant(여러
   seed×count, 단일자산 + 다자산·fee·growth 조합), Fee/Growth monotonicity(3 seed), percentile
   경계값/단조성/nearest-rank vs interpolation 무의미성, Goal Probability 기본계산/단조성. **Parameter
   Sensitivity 실측치 자체(수익률/변동성 등 절대 수치)는 회귀로 코드화하지 않음** - baseline이 바뀌면
   매번 달라지는 "연구" 결과라 자동 테스트 대상이 아니라는 원칙을 지킴(사용자 조건부승인 항목 9).
4. **Goal Probability 표시 정책 개선** (`js/22-safety-ui.js` `formatGoalProbabilityDisplay`) -
   10~90% 구간은 기존 소수점 1자리 유지, **<10%/>90%는 "약 N%"**, <5%는 "5% 미만", >95%는 "95%
   초과"로 정밀도를 낮추고 꼬리 구간에는 "이 확률은 분포의 극단에 가까워 시뮬레이션 표본에 따라
   다소 달라질 수 있습니다" 캡션을 함께 표시([js/19](jasan/js/19-monte-carlo-ui.js) 양쪽 목표금액
   모드(명목/실질) 모두 적용) - 실측 근거: 꼬리 확률은 50,000회에서도 seed간 relSD 0.7%대로 남아
   소수점 표시가 실제보다 정밀해 보이는 착시를 줌.
5. **"계산 안정성 ≠ 미래 예측 정확성" 안내 카드 신설** (`explainSimulationStabilityAlwaysOn`,
   js/21) - 기존 Phase 3-5의 `explainResultAlwaysOn`("복리로 누적된 결과"라는 경제적 해석)과
   **의도적으로 분리된 별도 카드**로 매 결과에 동반("시뮬레이션 횟수가 많을수록 표본 변동은
   줄어들지만, 이는 계산이 안정적이라는 뜻일 뿐 미래 수익률을 예측할 수 있다는 뜻은 아니다") -
   두 개념을 하나로 섞지 말라는 사용자 지시를 그대로 반영.
6. **실측 검증**: 브라우저에서 실제 프로덕션 코드로 Calibration 회귀 9개 전부 PASS, 기존 Phase
   3-4/3-5 회귀(Fee=0/Seed재현/weight-sum BLOCK/negative-weight BLOCK/fee WARNING) 무손상 확인,
   실제 UI에서 WARNING(Fee 미확인)+INFO(결과해석)+INFO(시뮬레이션 안정성) 3개 카드가 함께 렌더링됨을
   확인, Goal Probability "95% 초과"/"5% 미만" + 꼬리 캡션이 실제 화면에 정확히 표시됨을 확인(둘 다
   스크린샷/get_page_text로 실측), 로컬스토리지 오염 없음 확인.

### 다음 세션이 알아야 할 것
- **Parameter Sensitivity 정규화 원칙을 반드시 유지할 것**: 서로 다른 parameter를 비교할 때는
  반드시 같은 변화폭(주로 ±1%p 또는 입력값 대비 %)으로 환산한 뒤에만 비교한다 - 원래(정규화 전)
  실측에서는 Fee의 영향이 Return보다 훨씬 작아 보였으나, 이는 Fee 변화폭(±0.25~0.50%p)이 Return
  변화폭(±1%p)보다 작았기 때문일 뿐이었다(사용자가 직접 잡아낸 방법론적 오류 - 다음에도 이런 종류의
  비교를 할 때 항상 변화폭부터 맞출 것).
- **"Expected Return/Inflation이 가장 중요한 변수"라고 절대 단정하지 말 것** - 정규화 후에도
  Return(~14~16%/%p)·Fee(~14.5%/%p)·Inflation(~18~22%/%p, 실질가치 한정)이 비슷한 자릿수라 "이
  baseline과 변화범위에서 상대적으로 크게 나타난 변수들"이라고만 표현해야 한다(사용자 명시 지시).
- **MILESTONE_YEARS=[5,10,15,20] 30년 미지원**은 기존 의도된 설계 - 이번에도 건드리지 않음. 30년
  지원 논의가 다시 나오면 이건 Calibration이 아니라 제품 스코프 결정임을 상기시킬 것.
- **PSD_WARNING_THRESHOLD(-0.05), Safety threshold 전체, percentile 알고리즘, annual rebalancing,
  GBM 모델**은 이번 Phase에서도 전혀 변경하지 않았다 - 계속 유지.
- `.claude/launch.json`은 이번에도 로컬 scratchpad 임시 경로로 남아있을 수 있다 - 커밋 대상 아님.
- **다음 우선순위는 사용자가 재검토 예정** - Phase 4까지 완료되었으므로 다음 기능/개선은 사용자
  지시를 기다릴 것.
- `git pull` 먼저 해서 이 커밋(v210, `00e1afd`)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-04, 개인 PC 계속 9) — Phase 3-5 Safety Layer 구현 + 커밋 (v209)

**커밋**: `6f4cb62` "feat: add Safety Layer with input validation and model risk diagnostics" - **push 완료**
(직전 baseline `27d1977`(v208) 위에 이어짐). GPT/사용자가 설계한 "BLOCK/WARNING/INFO 3단계 Safety
Layer"를 Full Audit → 설계 승인 → 구현 → 사용자가 직접 지정한 sanity check(4항목) → sanity check에서
실제 결함(음수 개별 비중 미검증) 발견 → 그 결함만 최소 수정 → 재검증 → 커밋의 순서로 진행한 회차.

### 이번에 완료된 작업

1. **Safety Layer 신설** (`js/21-safety-layer.js`, `js/22-safety-ui.js`) - state/DOM에 의존하지 않는
   순수 판정 함수 12개(assessWeightSums/assessExpectedReturn/assessVolatility/assessDataSufficiency/
   assessCorrelationPair/assessPSDCorrection/assessContributionGrowth/assessInflation/assessFee/
   assessSimulationConfidence/assessResultSpread/explainResultAlwaysOn) + BLOCK/WARNING/INFO 3단계
   스키마(`buildSafetyResult`) + "무엇이 문제→왜 중요→무엇을 해야" 3단 카드 UI. **Safety Layer는
   절대 값을 수정하지 않는다** - issue(경고/설명)만 반환.
2. **B1 수정**: js/16 어댑터의 `computeAnnualizedVolatilityPct(...) || 0`을 제거하고, 데이터 부족(null)
   시 명확히 `errors.push`로 계산을 막음(σ=0과 데이터부족을 구조적으로 분리). **잔여**: `js/05:2088`
   `computeTargetPortfolioVolatilityPct`(레거시 `renderMonteCarloSection` 전용, 어디서도 호출되지
   않는 dead code)에 동일한 `|| 0` 패턴이 남아있음 - 실행 경로 없어 삭제하지 않고 기록만 함(다음
   세션 정리 후보).
3. **B2 수정**: js/19의 Monte Carlo 소비 지점 2곳(`Math.max(0, inflationRatePct)`)의 바닥 처리 제거 -
   저장값(state.projection.inflationRate, % 단위)=표시 라벨=계산값이 모두 일치하도록 통일. 음수(디플레
   이션) 자체는 여전히 허용(BLOCK 대상 아님, -100% 이하만 BLOCK).
4. **B3 수정(2단계)**:
   - 1차: `assessHouseholdWeightSums()`(js/05) 신설 - `state.rebalance[owner].targets[region]` 원본
     비중 합계가 ±1%p를 벗어나면 계산 시작 전 BLOCK. Future Projection(`updateProjection` 최상단,
     BLOCK 시 배너만 표시하고 렌더 자체를 skip)과 Monte Carlo(`buildMonteCarloInputFromState`) 둘 다
     이 함수 하나만 호출 - 단일 소스.
   - **2차(사용자 지정 sanity check로 발견)**: 1차 구현이 "지역 합계"만 검사해 `[-20, 120]`(합=100)
     같은 개별 음수 비중이 tolerance를 통과해버리는 구멍을 발견 - 게다가 이 경우 MC(음수 항목을
     조용히 제외)와 Deterministic(음수 가중치를 그대로 가중평균에 포함)이 **서로 다르게 계산**하는
     것까지 실측으로 확인됨(Phase 3-3과 같은 패턴의 교차 불일치). `assessIndividualWeightSigns()`를
     추가해 개별 pct<0을 별도로 BLOCK(`SAFETY_NEGATIVE_WEIGHT`) - `assessHouseholdWeightSums()`
     내부에서만 조합해 두 계산 경로에 자동으로 동시 적용됨(호출부 변경 불필요).
5. **Fee UNKNOWN 구분**: `isFeeExplicitlySet(target)`(js/05) - 스키마 변경 없이 "key 존재=명시적,
   key 부재=UNKNOWN"만 조회하는 병행 헬퍼.
6. **Worker Timeout**: 실측(브라우저, 10-instrument/50,000회/20년 ≈10.3초) 기반 60초
   (`SAFETY_THRESHOLDS.WORKER_TIMEOUT_MS`) - 무한 대기 없이 `WORKER_TIMEOUT` 코드로 명확히 종료.
7. **Error code 세분화**: `SAFETY_WEIGHT_SUM`/`SAFETY_NEGATIVE_WEIGHT`/`SAFETY_INVALID_FEE`/
   `SAFETY_EXTREME_*`/`SAFETY_DATA_INSUFFICIENT`/`SAFETY_CORRELATION_INSUFFICIENT`/
   `SAFETY_PSD_CORRECTION`/`WORKER_TIMEOUT` 등 - 이전엔 전부 `DATA_ERROR` 하나로 뭉개졌음.
8. **실측 검증**: `test/safety-layer.test.js`(35개 테스트, 음수비중 후속수정 포함) 브라우저에서 실제
   프로덕션 함수로 전항목 PASS 확인 + 기존 회귀(Fee=0/Growth=0/Inflation=0/σ=0/Direct=Worker/Seed
   재현/Cancellation) 전부 무손상 + Deterministic↔MC 양쪽에서 malformed 입력(음수 비중) 동일하게
   BLOCK 확인 + 브라우저 스크린샷으로 BLOCK 배너/WARNING·INFO 카드 렌더링 확인.

### 다음 세션이 알아야 할 것
- **B1 잔여 dead code**: `js/05:2088`(`computeTargetPortfolioVolatilityPct`)과 그 유일한 호출부
  `renderMonteCarloSection`(js/05:2145 부근)은 Engine v2 이전의 레거시 단일-스칼라 Monte Carlo
  구현으로, index.html 어디에서도 호출되지 않는 완전한 dead code - 실행 경로가 없어 이번엔 삭제하지
  않았다. 다음에 코드 정리할 때 삭제 후보(단, 삭제도 "리팩터링"이니 별도 확인 후 진행할 것).
  MONTE_CARLO_SEED/MONTE_CARLO_ITERATIONS 상수, `runMonteCarloSimulation` 함수도 이 dead code 블록의
  일부.
- **Node.js 테스트 미실행**: 이 PC엔 Node.js가 없어 `test/safety-layer.test.js`/
  `test/monte-carlo-engine.test.js`가 실제 `node --test`로 한 번도 실행되지 않았다 - 브라우저 콘솔
  실행으로만 확인됨. 회사 PC 등 Node 있는 환경에서 반드시 한 번 실행해 확인할 것.
- **requiresConfirmation은 네이티브 confirm()**: 기대수익률 100%+/Fee 20%+ 같은 극단 가정은 커스텀
  모달이 아니라 브라우저 네이티브 `confirm()`으로 재확인을 받는다(최소 구현, 이번 Phase 범위).
- **PSD_WARNING_THRESHOLD(-0.05)/Monte Carlo seed-variance calibration**: 둘 다 잠정치/범위 밖으로
  유지 - 사용자가 명시적으로 "이번 Phase에서 확정하지 말 것"/"제외"라고 지시함.
- `.claude/launch.json`은 이번에도 로컬 scratchpad 임시 경로로 수정된 채 남아있을 수 있다 - 커밋
  대상 아님(v207/v208 섹션과 동일 사유), 무시해도 된다.
- **다음 우선순위는 사용자가 재검토 예정** - Phase 3-5(Safety Layer)까지 완료되었으므로, 세금/거래
  비용 등 다음 기능은 사용자가 전체 모델 관점에서 다시 우선순위를 정한 뒤 지시할 것.
- `git pull` 먼저 해서 이 커밋(v209, `6f4cb62`)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-04, 개인 PC 계속 8) — Monte Carlo Engine v2 최초 baseline 커밋 (v208)

**커밋**: `8c42998` "feat: add Monte Carlo Engine v2 with date-aligned correlation, contribution
growth, and instrument-level fee model" — **push 완료**. 이 세션 자체의 새 작업이 아니라, 이전
여러 세션(Phase 0 ~ 3-4)에 걸쳐 만들어졌지만 **한 번도 커밋된 적 없던** Monte Carlo Engine v2 전체를
사용자 최종 승인 하에 하나의 baseline commit으로 처음 기록한 회차. 이 세션은 그 전 단계인 Phase 3-4
(instrument-level 운용보수 모델)의 조건부 승인 3개 항목(Node 테스트 기록/Fee %↔decimal 변환 회귀
테스트/미설정 Fee Known Limitation 명문화)을 마무리하고, GPT/사용자의 최종 승인을 받은 뒤 커밋했다.

### 이번에 완료된 작업

1. **Phase 3-4 조건부승인 #2 대응 - Fee %→decimal 변환 경계를 함수 하나로 통일**
   (`js/15-monte-carlo-engine.js`, `js/16-monte-carlo-adapter.js`, `js/05-future-projection.js`) -
   기존엔 "UI %(예: 0.20) → 엔진 decimal(예: 0.002)" 변환("/100")이 소비 지점 3곳(js/16:39,
   js/05의 computeRegionWeightedFeeRate 소비부, getMonthlyAllocationItemFeeRate 소비부)에 각각
   따로 인라인으로 있어 이중변환/누락에 무방비였다. `feePercentToDecimal(feeRatePercent)`
   (js/15, `computeMonthlyFeeFactor` 바로 아래)를 신설해 세 곳 모두 이 함수만 호출하도록 통일 -
   값은 100% 동일(회귀 없음), 브라우저 콘솔에서 실제 프로덕션 경로(QQQM 키)로 재확인 완료.
   `test/monte-carlo-engine.test.js`에 이 변환의 대표값(0%/0.20%/1%/20%) + undefined/NaN 방어 +
   왕복(이중변환 없음) 회귀 테스트 3개 추가.
2. **Monte Carlo Engine v2 전체를 최초로 커밋** - 아래 "Commit 상세" 참고. Phase 0(μ_GBM/날짜정렬
   상관관계/Cholesky+PSD보정/연1회 리밸런싱) ~ Phase 3-4(instrument별 운용보수)까지 전부 포함.

### Commit 상세
- **Commit Hash**: `8c42998`
- **Push 결과**: 성공 (`a62e027..8c42998  main -> main`), push 후 `git status`로 working tree 확인 완료
- **포함된 파일**(14개, 2003 insertions / 52 deletions): `index.html`, `js/01-core-state.js`,
  `js/05-future-projection.js`, `js/09-price-fx-risk-engine.js`(date-aligned correlation용 `dates`
  필드 추가), `js/12-import-export-sync.js`, `js/14-settings-boot.js`, 신규
  `js/15-monte-carlo-engine.js`(519줄) ~ `js/20-inflation-transform.js`(60줄), 신규
  `test/monte-carlo-engine.test.js`(411줄), `test/inflation-transform.test.js`(60줄)
- **제외한 파일**: `.claude/launch.json` - 이번 세션 scratchpad의 임시 경로
  (`C:\Users\DRAGON~1\AppData\Local\Temp\claude\...\serve_asset_manager.ps1`)를 가리키도록 로컬에서
  바뀐 상태라 다른 PC/세션에서 재현 안 됨(v207 섹션에서도 이미 같은 주의사항 언급됨) - **의도적으로
  staging에서 제외**, 삭제 여부는 임의 결정하지 않음(사용자 지시).
- **Working Tree 상태**: push 후 `git status` 기준 `.claude/launch.json`만 unstaged 상태로 남고
  나머지는 전부 깨끗함(clean).

### 다음 세션이 알아야 할 것
- **Node.js 테스트 미실행**: 이 PC(개인 PC)에는 Node.js가 없다(`node` 명령 자체 없음, 설치하지
  않음). `test/monte-carlo-engine.test.js`(Phase 0/2-2/3-3/3-4 전체 + 조건부승인#2 변환 테스트)와
  `test/inflation-transform.test.js`는 **이번 세션에서 실제 `node --test`로 한 번도 실행되지
  않았다** - 브라우저 콘솔에서 동일 로직을 프로덕션 함수로 직접 실행해 전항목 PASS만 확인한 상태.
  Node이 있는 환경(회사 PC 등)에서 `node --test test/`를 반드시 한 번 실행해 실제 통과를 확인할 것.
- **Known Limitation(Phase 3-5 Safety Layer 핵심 검토 대상으로 이미 지정됨)**: ETF/펀드의 운용보수가
  미입력된 종목/카테고리는 현재 0%로 계산된다("Fee 정보 없음"과 "실제 Fee=0%"를 구분하지 않음) -
  실제 운용보수가 있는 상품에서는 미래자산가치가 과대평가될 수 있다.
- **다음 우선순위는 Phase 3-5 Safety Layer** (사용자가 명시적으로 지정, 세금/거래비용보다 먼저) -
  단순 input validation이 아니라 "입력 유효성 검사 → 경제적으로 비정상적인 가정 탐지 → 데이터 품질
  검사 → 계산 가능 여부 판단 → 결과 신뢰도/주의사항 표시 → 초보자에게 이해 가능한 설명"까지 포함하는
  투자 의사결정 보호 계층으로 설계 예정. **이 세션에서는 Safety Layer를 구현하지 않았다** - push까지만
  진행하고 사용자가 다음 세션에서 전체 모델 관점의 우선순위를 다시 정하기로 함.
- `.claude/launch.json`은 이번에도 로컬에서 수정된 채 남아있을 수 있다(위 "제외한 파일" 참고) -
  커밋 대상 아님, 무시해도 된다.
- `git pull` 먼저 해서 이 커밋(v208, `8c42998`)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 7) — 커밋 시 버전 v207

**커밋**: 사용자 승인 대기 중. 바로 아래 "v206" 섹션과 같은 날 같은 세션의 연속 - 사용자가 v206의
"설정값은 자동 병합하지 않는다"는 결론에 "일을 덜 하려는 선택 아니냐"고 재확인을 요청, 그 질문에
정직하게 다시 검토하다가 v206 논의와는 **별개인 진짜 버그**를 새로 발견해 수정한 회차.

### 이번에 완료 + 실측 검증된 작업

1. **버그 수정 - 클라우드 동기화(push)가 배우자의 최근 목표비중/자산예측 설정을 조용히 덮어씀**
   (`js/01-core-state.js`, `js/12-import-export-sync.js`) — v206은 "복원(JSON 백업) 시점의 의도
   충돌"에 대한 답이었지 "평소 push/pull 자체의 안전성"에 대한 답은 아니었다는 걸 재검토 중에
   깨달았다. `pushToCloud()`([12]:739)를 다시 읽어보니 업로드 직전 자산/거래내역만 원격과 병합하고,
   `rebalance`/`projection`은 **검사 자체를 하지 않고** 로컬 값을 그대로 밀어 올리고 있었다 - 즉
   배우자 기기가 이 설정을 더 최근에 고쳐놨어도, 이 기기가 그 설정과 무관한 사소한 편집(거래 하나
   추가 등) 하나만 해도 `schedulePush()`가 걸려 배우자의 수정이 경고 없이 사라질 수 있었다. pull
   쪽(`applyRemoteScalarFields`)도 "원격의 전체 버전이 로컬보다 높으면" 이 필드를 무조건 통째
   채택했는데, 전체 버전은 이 필드와 무관한 변경만으로도 올라가므로 같은 종류의 문제가 있었다.
   **복원과 달리 이건 사람이 판단할 "의도 충돌"이 아니라 순수한 버그**라 자동으로 막아야 맞다.
   - **수정**: `state.rebalance`/`state.projection`에 자체 `updatedAt`을 추가(`persistRebalance`/
     `persistProjection`이 실제 로컬 편집마다 새로 찍음, `skipStamp` 인자로 "원격 값을 그대로
     이어받을 때"는 새로 안 찍음). 새 함수 `adoptRemoteRebalanceAndProjection(parsed, { force })`가
     push/pull 양쪽에서 공용으로 쓰이며, `force:false`(클라우드 동기화 전용)일 땐 "필드 자체의
     `updatedAt`이 로컬보다 정말 더 최신일 때만" 채택한다. `pushToCloud()`에도 push 직전 이 비교를
     새로 추가했다(예전엔 이 검사 자체가 없었음).
   - **복원(JSON 백업)은 그대로 무조건 통째 채택 유지**: `applyRemoteState`는 `force:true`(기본값)로
     호출돼 타임스탬프와 무관하게 항상 채택한다 - 구현 중 처음엔 이 구분 없이 하나의 함수로 합쳤다가,
     "3일 전 백업 복원"이 항상 로컬보다 오래된 값이라 gated 비교를 걸면 복원 자체가 조용히 무시되는
     새 버그가 생긴다는 걸 검증 과정에서 직접 발견해 `force`/`gated` 옵션으로 분리했다 - v206의
     "복원은 의도 충돌이라 자동 판단하면 안 된다"는 결론은 그대로 유지됨.
   - **레거시 데이터 마이그레이션**: `updatedAt`이 없던 기존 값은 `loadState()`에서 최초 1회만
     "지금"으로 채워 넣는다(자산/거래내역에 이미 쓰던 것과 동일한 패턴).
   - **실측 검증**: 브라우저 콘솔에서 세 시나리오 직접 실행 - (1) 원격이 더 오래된 값 → gated 비교로
     무시됨(로컬 유지) (2) 원격이 더 최신 값 → gated 비교로 채택됨 (3) `force:true`(복원 경로) →
     원격이 더 오래된 값이어도 무조건 채택됨(복원 의미 유지 확인). 마이그레이션도 기존
     `localStorage`(`updatedAt` 없는 구버전 포맷)로 직접 재현해 최초 로드 시 정상적으로 채워짐을
     확인. 참고: 이 검증 중 서비스 워커(`sw.js`) 캐시가 수정 전 파일을 계속 서빙하고 있던 걸 발견해
     `caches.delete()`/`unregister()`로 지우고 재확인했다 - 프리뷰 서버 자체는 파일을 매번 새로 읽는
     구조라 문제 없었음.

### 다음 세션이 알아야 할 것
- v206 섹션의 "여전히 설정값 자체를 병합하지는 않는다"는 문장은 이제 정확하지 않다 - **push/pull
  양쪽 모두 필드 단위 최신성 비교가 들어갔다.** 다만 이건 "항목 단위 병합"이 아니라 "레코드(필드)
  전체를 최신 쪽으로 채택"이라는 점은 자산/거래내역과 다르다(rebalance/projection은 값 하나라
  애초에 항목 단위 병합이 불가능 - v206/v205에서 이미 논의됨).
- exchangeRate/dailyChangeRate는 이번에 손대지 않았다(여전히 "원격이 최신이면 통째 채택") - 사용자가
  수동 입력하는 값이라 부부가 동시에 따로 편집할 일이 거의 없다고 판단해 범위에서 제외했다. 필요하면
  `adoptRemoteRebalanceAndProjection`과 동일한 패턴으로 확장 가능.
- 몬테카를로/베타 재확인(외부 사이트 정책 검사 서비스 다운)은 여전히 미해결 - v204 섹션 참고.
- `.claude/launch.json`이 로컬에서 수정된 채로 남아있을 수 있다(프리뷰 서버가 세션별 임시 스크립트
  경로를 가리키도록 자동 변경됨) - 커밋 대상이 아니다(다른 PC/세션에서 그 경로가 존재하지 않음).
  실제 배포/개발 서버 실행 방법과 무관하니 무시해도 된다.
- `git pull` 먼저 해서 이 커밋(v207)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 6) — 커밋 시 버전 v206

**커밋**: 사용자 승인 대기 중. 바로 아래 "v205" 섹션과 같은 날 같은 세션의 연속 - v205에서 "아직
안 고친 위험"으로 남겨뒀던 목표비중/자산예측 설정 문제의 설계를 검토하고 실제로 반영한 회차.

### 이번에 완료 + 실측 검증된 작업

1. **JSON 백업 복원 후 자동 동기화 push 억제 + 명확한 경고** (`js/12-import-export-sync.js`,
   `applyRemoteState`) — v205 마무리 시점에 "목표비중/자산예측 설정은 병합 대상으로 바꿀지, 복원 시
   동기화를 잠깐 멈출지" 설계 검토를 요청받아 두 방향을 비교했다.
   - **검토 결론**: "설정값도 병합"은 기각 - 목표비중/자산예측은 자산/거래내역과 달리 "지금 이 순간의
     설정 하나"라 항목 단위 병합이 의미가 없고(서로 다른 두 설정이 뒤섞여 합계가 안 맞는 등 더
     혼란스러운 결과가 나올 위험), updatedAt 타임스탬프로 자동으로 최신 걸 채택하게 해도 "3일 전으로
     되돌리기"와 "배우자의 최근 수정 유지하기"는 애초에 동시에 만족할 수 없는 사용자 의도의 문제라
     앱이 대신 판단하면 안 된다고 결론지었다. 대신 **"복원 시 동기화를 잠깐 멈추고 사용자에게 확인받는"**
     쪽으로 설계.
   - **구현**: pull 진행 중 재push를 막는 데 이미 쓰던 안전장치(`applyingRemoteUpdate` 플래그)를
     복원(`applyRemoteState`) 전체를 감싸는 데 재사용해, 복원 중 persist*() 호출들이 트리거하는
     `schedulePush()`가 전부 조용히 무시되게 했다(새 장치 없이 기존 검증된 패턴 재사용). 복원이 끝난
     뒤(플래그 해제 후) 동기화가 켜져 있으면 `showToast`로 "곧 클라우드에 반영되며 배우자의 최근 설정
     변경이 되돌아갈 수 있다"고 10초간 경고하고, 확인하려면 [서버 동기화중지]를 먼저 누르라고 안내한다
     - 앱이 자동으로 어느 쪽도 선택하지 않는다.
   - **실측 검증**: 브라우저에서 직접 확인 - 동기화 켜진 상태로 복원 실행 후 `applyingRemoteUpdate`가
     정확히 `false`로 돌아오고 `pushDebounceTimer`가 전혀 예약되지 않음(자동 push 억제 확인), 복원
     직후 경고 토스트가 정확한 문구로 DOM에 실제로 뜸을 확인, 동기화가 꺼져 있으면 토스트가 안 뜨는
     것도 확인(불필요한 알림 없음).

### 다음 세션이 알아야 할 것
- v204~v206으로 "3일 전 백업 복원 후 동기화" 시나리오의 알려진 위험은 전부 다뤘다: 일별 손익
  이력(v204, 병합), 자산/거래내역 삭제 오인(v205, 기준값 리셋), 목표비중/자산예측 설정 조용한
  덮어쓰기(v206, 자동 push 억제+경고) - 추가로 발견되는 게 없다면 이 주제는 일단락된 것으로 본다.
- 여전히 "설정값 자체를 병합"하지는 않는다 - 사용자가 복원 후 정말 목표비중까지 되돌리고 싶다면
  그대로 두면 되고, 배우자 설정을 지키고 싶다면 동기화를 끄고 확인 후 판단해야 한다(자동화 아님,
  의도적 설계). **[v207에서 갱신]** 이건 "복원"에 대해서만 여전히 맞는 말이다 - 평소 push/pull에는
  v207에서 필드 단위 최신성 비교가 추가됐다. 아래 v207 섹션 참고.
- 몬테카를로/베타 재확인(외부 사이트 정책 검사 서비스 다운)은 여전히 미해결 - v204 섹션 참고.
- `git pull` 먼저 해서 이 커밋(v206)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 5) — 커밋 시 버전 v205

**커밋**: 사용자 승인 대기 중. 바로 아래 "v204" 섹션과 같은 날 같은 세션의 연속 - v204에서 "3일 전
백업을 복원하고 동기화하면 어떻게 되냐"는 사용자 질문에 답하다가 발견한 관련 버그를 실제로 고친 회차.

### 이번에 완료 + 실측 검증된 작업

1. **JSON 백업 복원 후 동기화가 최근 데이터를 "삭제됨"으로 오인하는 버그 수정**
   (`js/12-import-export-sync.js`, `applyRemoteState`) — v204의 질문에 답하려고 코드를 끝까지
   추적하다가 발견. 오래된 백업을 복원하면 `state.assets`/`state.transactions`는 그 시점으로
   되돌아가지만, 동기화 병합이 "삭제 여부"를 판단하는 기준값(`LS_SYNC_MERGED_ASSET_IDS`/
   `LS_SYNC_MERGED_TX_IDS` - "이 기기가 예전에 존재를 알고 있었던 id 목록")은 복원으로 초기화되지
   않고 그대로 남는다. 그 결과 백업 시점 이후 새로 생긴 자산/거래(이 기기든 배우자 기기든)가 복원
   때문에 로컬에서 사라지면, 복원 직후 자동으로 걸리는 동기화(`schedulePush`→`pushToCloud`)의 병합
   로직(`mergeCollectionById`)이 "로컬에 없는데 예전엔 있다고 기억함 = 사용자가 일부러 지운 것"으로
   해석해 **클라우드에서도 영구히 지워버릴 수 있었다.**
   - **수정**: `applyRemoteState`(JSON 복원) 끝에서, 동기화가 켜져 있으면 병합 기준값을 완전히
     비우고(`LS_SYNC_MERGED_ASSET_IDS`/`TX_IDS` → `[]`) `syncState.lastVersion`/
     `LS_SYNC_LAST_VERSION`도 0으로 되돌린다 - 복원을 "이 기기가 동기화 이력을 처음부터 다시
     시작하는 것"과 동일하게 취급해, 다음 동기화가 로컬/원격 어느 한쪽에만 있는 항목이든 전부
     "새로 생김"으로 보고 살리게 한다(같은 id가 양쪽에 있으면 기존처럼 `updatedAt` 최신 쪽이 이기는
     규칙은 그대로 유지).
   - **실측 검증**: 대조 테스트로 확인 - "복원 시점 이후 배우자 기기가 추가한 자산"이 있는 상황을
     그대로 재현해, 기존 방식(기준값 유지)으로 병합하면 그 자산이 실제로 사라짐을 먼저 확인했고,
     수정 후 방식(기준값 리셋)으로 병합하면 정확히 보존됨을 확인했다.

### 다음 세션이 알아야 할 것
- **아직 다루지 않은 관련 위험**: 목표비중/자산예측 설정(`rebalance`/`projection`)은 여전히 병합
  없이 "복원된(오래된) 값 그대로 클라우드에 업로드"된다 - 배우자 기기가 최근에 목표비중을 바꿨다면
  복원 후 첫 push로 그 변경사항이 양쪽 기기 모두에서 되돌아갈 수 있다. 이번 수정 범위(자산/거래내역
  삭제 오인)와는 별개 문제라 손대지 않았고, 사용자에게 안내는 했으나 아직 수정 요청은 없었다 -
  다시 나오면 이 메모를 먼저 참고할 것. **[v207에서 해결]** push 자체가 이 필드를 검사 없이 밀어
  올리던 버그를 v207에서 고쳤다 - 아래 v207 섹션 참고.
  - Monte Carlo/베타 재확인(외부 사이트 정책 검사 서비스 다운)은 v204 섹션 참고 - 아직 해결 여부
    확인 안 됨.
- `git pull` 먼저 해서 이 커밋(v205)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 3) — 커밋 시 버전 v202

**커밋**: 사용자 승인 대기 중. 사용자가 실제 엑셀 2개(`자산관리_2026-09-03 v0.xlsx`,
`거래내역_백업_20260903.xlsx`)를 첨부해 "클린 상태에서 실데이터 기반 정합성 전수검증 + UI 전수조사"를
요청 - 이 PC에 python/node가 없어 PowerShell로 xlsx 내부 XML을 직접 풀어서 읽었다.

### 이번에 완료 + 실측 검증된 작업

1. **버그 수정 - 티커 없는 외화 자산(예: "달러") 지역 오판별** (`js/01-core-state.js`) — 실데이터
   검증 중 발견. `classifyIsDomestic(ticker)`가 티커 없으면 무조건 `'국내'`를 반환해서, 거래내역에서
   "달러"(USD 현금, 티커 없음)를 **처음** 매수하면(`syncAssetsFromTransactions`가 `makeAsset()`으로
   새 자산을 만드는 경로 - 이 경로는 `isDomestic`을 안 넘김) 그 자산이 실제로는 외화인데도 국내로
   분류됐다. 실측 확인된 파급 효과: 목표비중 모달의 "+ 종목 추가" 이름검색에서 해외 탭에는 전혀 안
   뜨고 국내 탭에서만 보임 + `computeRegionTargetAmounts`가 지역(`isDomestic===region`)으로 자산을
   거르기 때문에 국내/해외 총액 계산 자체가 틀어짐(달러 목표를 해외에 넣어도 실제 보유분과 매칭이
   안 됨). **수정**: `classifyIsDomestic(ticker, currency)`/`deriveDefaults(ticker, name, currency)`가
   티커 없을 때만 통화를 대신 참고(USD→해외, 그 외→기존처럼 국내)하도록 확장, `makeAsset()` 호출부에
   `raw.currency` 전달. 티커 있는 자산의 판별은 전혀 안 바뀐다. **실측**: 수정 전/후
   `deriveDefaults('','달러','USD')`가 `국내`→`해외`로 바뀜을 확인, 해외 목표(namedHolding "달러")와
   실제 보유분의 목표금액이 정확히 일치함(15,249,854.77원 양쪽 동일)을 확인.
2. **모바일 UI 전수조사 확장 - whitespace-nowrap 보강** (`js/04`,`js/08`,`js/10`) — 종목별 실행
   가이드 카드 2종(보유/구성제외)의 금액 4칸, `stockAnalysisStatTile`(종목분석 팝업 통계 타일 - 섹터
   비중 비교처럼 긴 문자열이 나올 수 있어 `whitespace-nowrap`이 아니라 `truncate`+`title` 툴팁 적용),
   자산상세 팝업 통화별 행, 몬테카를로 합계 텍스트에 줄바꿈 방지 보강.
3. **실데이터 기반 정합성 검증** — 클린 상태에서 두 엑셀을 실제 내부 표현(`state.assets`/
   `state.transactions`)으로 정확히 재구성(거래내역→자산 자동계산 함수 `syncAssetsFromTransactions()`가
   계산한 최종 보유 수량·매수단가가 첨부된 별도 자산 스냅샷과 완전히 일치 - 소름끼치게 정확한 교차검증),
   신랑/와이프 목표비중·적립금 배분을 국채/현금/달러 포함해 실제 팝업 함수로 설정한 뒤 μ/σ/포지션
   비중/몬테카를로를 전부 손계산으로 대조 - 전부 정확히 일치(자세한 수치는 이번 대화의 최종 보고서
   참고, 대화 로그에 있음). 이 테스트 데이터(26개 자산, 31건 거래, 목표비중/적립금 설정 포함)는
   그대로 브라우저에 남겨뒀다(정리하지 않음 - 사용자가 이어서 볼 수 있게).

### 다음 세션이 알아야 할 것
- 이번 요청은 모두 완료·검증됨.
- 리스크 진단 카드의 "역사적 하락장 스트레스 테스트"(2020/2022)는 이번에 건드리지 않았고, 이 PC의
  샌드박스가 시세 API를 CORS로 막아 베타/낙폭 수치를 제대로 검증하지 못했다(계산이 에러 없이 도는
  것만 확인) - 실제 배포 환경에서 한 번 더 확인해볼 가치가 있다(특히 이번에 `portfolioBeta`가
  음수로 나온 것을 우연히 봤는데, 정상 범위인지 다음 세션에서 살펴볼 것).
- `git pull` 먼저 해서 이 커밋(v202)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 4) — 커밋 시 버전 v204

**커밋**: 사용자 승인 대기 중. 바로 아래 "v203" 섹션과 같은 날 같은 세션의 연속 - 실제 배포 사이트에서
사용자가 직접 보고한 버그 수정.

### 이번에 완료 + 실측 검증된 작업

1. **가족 동기화가 과거 일별 손익 이력을 지우는 버그 수정** (`js/12-import-export-sync.js`) — 사용자가
   실제 배포 사이트에서 "서버 동기화"를 한 뒤 [일별 손익 추이] 그래프에 오늘(9/3) 하루치만 남고
   9/1~9/2가 사라졌다고 스크린샷과 함께 신고했다.
   - **원인**: `applyRemoteScalarFields(parsed)`가 `dailySnapshots`(날짜별 일간손익 기록)를 환율/
     리밸런싱 목표/자산예측 설정 같은 "지금 이 순간의 설정값"과 똑같이 취급해 `state.dailySnapshots =
     parsed.dailySnapshots`로 **통째 교체**했다. 이 함수는 JSON 복원과 클라우드 동기화(`pullFromCloud`)
     양쪽에서 공용으로 쓰이는데, "원격이 최신이면 통째 교체"는 JSON 복원(의도적으로 그 시점에
     되돌리기)에는 맞지만 클라우드 동기화에는 틀리다 - 배우자 기기가 거래 하나만 추가해도 전체 버전
     번호가 올라가고, 그 시점 배우자 기기의 dailySnapshots가 이 기기보다 이력이 짧으면(예: 최근에야
     켠 기기) pull 한 번으로 이 기기가 쌓아온 과거 이력이 통째로 사라진다.
   - **수정**: 자산/거래내역이 이미 "JSON 복원=통째 교체(`applyRemoteState`) vs 클라우드 동기화=id
     단위 병합(`mergeAssetsAndTransactionsWithRemote`)"으로 나뉘어 있는 것과 동일한 원칙으로,
     dailySnapshots도 공용 함수(`applyRemoteScalarFields`)에서 완전히 빼서 각 호출부가 자기 정책을
     직접 적용하게 했다 - `applyRemoteState`(JSON 복원)는 기존처럼 통째 교체 유지, `pullFromCloud`의
     일반 동기화 경로(`mergeAssetsAndTransactionsWithRemote`)와 최초 페어링(`fullAdopt`) 경로는
     둘 다 **날짜 키 단위로 병합**(`{...remote, ...local}` - 같은 날짜면 로컬 값 우선, 한쪽에만 있는
     날짜는 그대로 보존)하도록 바꿨다 - `learnedTickerNames`/`tickerRoles`가 이미 이 함수 밖에서
     호출부별로 다르게(순수 추가형 캐시는 병합) 처리되고 있던 것과 동일한 구조를 그대로 재사용했다.
   - **실측 검증**: 로컬(9/1~9/3 보유) vs 원격(9/3만 보유, 다른 값) 상황을 그대로 재현해
     `mergeAssetsAndTransactionsWithRemote`를 직접 호출 → 병합 후 3개 날짜 모두 보존, 겹치는 9/3은
     로컬 값이 정확히 우선함을 확인. JSON 복원(`applyRemoteState`)은 여전히 통째 교체임을 코드로
     재확인(이쪽은 의도된 동작이라 그대로 둠).

### 다음 세션이 알아야 할 것
- 이 버그는 "실제 배포 사이트"에서 사용자가 실사용 중 겪은 진짜 데이터 손실이었다 - v204 배포 후
  사용자가 다시 동기화를 걸어 과거 이력이 살아있는지 실사용 확인을 부탁드릴 것(이미 동기화로 한쪽
  기기의 이력이 지워진 상태라면, 그 데이터 자체는 이 수정으로 되살아나지 않는다 - 앞으로의 동기화만
  안전해진다. 만약 지워지기 전 JSON 백업이 있다면 그걸로 복원하면 살릴 수 있음을 안내할 것).
- 브라우저 도구로 실제 배포 사이트(key4125-netizen.github.io/jasan)에 접속해 몬테카를로/베타를 다시
  확인해 달라는 이전 요청은, 외부 사이트 상호작용을 막는 정책 검사 서비스가 일시적으로 다운되어
  완료하지 못했다(로컬 미리보기는 정상 동작 확인, `example.com` 등 다른 외부 사이트도 동일하게 막혀
  있어 이 사이트/작업과 무관한 인프라 문제로 확인) - 사용자가 직접 확인하기로 함, 다음 세션에서
  다시 시도해볼 수 있다.
- `git pull` 먼저 해서 이 커밋(v204)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 3) — 커밋 시 버전 v203

**커밋**: 사용자 승인 대기 중. 바로 아래 "v201" 섹션과 같은 날 같은 세션의 연속 - 실데이터 정합성
전수검증(v202) 다음 회차.

### 이번에 완료 + 실측 검증된 작업

1. **몬테카를로 σ=27.8%·베타 마이너스 재조사 - 코드 버그 아님으로 결론** (조사만, 코드 변경 없음) —
   사용자가 이 두 수치를 "namedHolding 처리 오류의 결정적 증거"로 보고 긴급 수정을 요청했으나, 실제
   계산 경로를 직접 재현해 반증했다:
   - `computeTargetPortfolioVolatilityPct()`(js/05)를 그대로 재현해 국채/현금/달러가
     `zeroVolSkipped:true`로 정확히 제외되는 것을 직접 확인 - 27.8%는 SK하이닉스(91.6%)/삼성전자
     (75.7%)/KODEX 200TR(59.0%) 등 **국내 종목들의 실측 개별 변동성**에서 나온 값이었다.
   - `riskEligibleAssets()`(js/09:606)가 `ticker !== ''`을 요구해 애초에 국채/현금/달러가 스트레스
     테스트/베타 계산에 입력되지도 않음을 코드로 확인 - namedHolding이 이 계산에 영향을 줄 방법 자체가
     없다.
   - 마이너스 베타의 실제 원인을 추적한 결과, 이 브라우저에 캐시된 KOSPI 벤치마크 데이터가
     `getCachedDailyCloses('^KS11')` 기준 243거래일 만에 3184→6579(+106%)로 비현실적인 값이었다
     (나스닥100은 같은 기간 +24%로 정상) - **계산식은 정확하고, 이 테스트 환경에 캐시된 국내 가격
     이력 자체가 실제 시장과 다른 값**이라는 결론.
   - P10 곡선이 연도 사이 1~6%씩 미세하게 흔들리는 현상은 실재하나, 매 연도 10,000회를 독립적으로
     새로 뽑아서 생기는 정상적인 몬테카를로 표본오차(namedHolding과 무관) - 원하면 반복횟수 증가나
     연도 간 공통난수 방식으로 매끈하게 다듬을 수 있다고 안내, 아직 요청 없음.

2. **목표비중 모달 - 종목 마스터 DB에 없는 보유 티커 검색 지원** (`js/04-rebalancing.js`) — 사용자
   실측 신고: 보유 중인 "TIGER 코리아배당다우존스"(0052D0.KS)가 목표비중 모달의 "+ 종목 추가"에서
   검색이 안 됨(적립금/절세계좈 두 팝업은 정상). 원인: 이 티커가 종목 마스터 DB(16,309건, 매달 갱신)
   에 없는데(코드 형식도 표준 6자리 숫자가 아닌 `0052D0` - 원본 데이터 오기 가능성 있어 사용자에게
   안내함), 목표비중 모달의 티커형 후보는 마스터 DB만 봤기 때문(다른 두 팝업은 `searchLocalHoldings`로
   보유 자산도 함께 봐서 문제없었음). `searchRtmAddCandidates`가 이제 마스터 DB 결과에 없는 티커를
   소유자+지역 기준 실제 보유 자산에서 추가로 찾아 병합하고(최대 10개는 그대로 유지), 그 자산의
   role도 이어받는다.
   - **실측 검증**: 수정 직후 v203 리로드로 확인 → 이 종목이 이제 검색되고, role도 자산에 태깅해둔
     값(코어미드필더)이 그대로 붙어서 draft에 들어감. 기존 마스터 DB 검색(삼성전자 등)도 회귀 없이
     정상 동작 확인.
   - **작업 중 자체 발견 버그**: 이 수정을 넣으면서 `qLower`를 같은 함수 안에서 두 번 `const` 선언한
     오타가 있었다 - 이게 `js/04-rebalancing.js` 전체를 파싱 실패시켜 `openRebalanceTargetModal` 등
     이 파일의 모든 함수가 `undefined`가 되는 전체 장애였다. 브라우저에서 재로드해 콘솔에
     `openRebalanceTargetModal is not defined`가 뜨는 것을 보고 즉시 발견·수정했다 - 커밋 전에
     반드시 실제로 리로드해서 확인하는 절차 덕에 잡힌 사례.

### 다음 세션이 알아야 할 것
- σ/베타 관련해서는 코드를 고치지 않았다 - "이 브라우저의 가격 캐시를 지우고 실제 배포 사이트에서
  다시 확인해보라"고 안내했고, 사용자가 아직 그 결과를 안 알려줬다. 이 주제가 다시 나오면 이미
  코드 레벨에서 반증했다는 사실을 먼저 알릴 것(위 1번 항목 근거 그대로 재사용 가능).
- P10 표본오차 스무딩(반복횟수 증가/공통난수)은 제안만 했고 아직 요청받지 않았다.
- `git pull` 먼저 해서 이 커밋(v203)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속 2) — 커밋 시 버전 v201

**커밋**: 사용자 승인 대기 중. 바로 아래 "v200" 섹션과 같은 날 같은 세션의 연속.

### 이번에 완료 + 실측 검증된 작업

1. **앱 전반 세로 길이 압축** (`index.html`) — 사용자가 미래예측 탭 모바일 스크린샷을 첨부하며 지적.
   - [적립금 설정]/[수익률 관리]/[절세계좈 적립설정] 버튼 3개: `py-1.5` → `py-1`(절세계좈 버튼은
     `.touch-target`(44px 최소) 클래스가 있어 실제 렌더 높이는 그대로 유지됨 - 패딩만 코드상 통일).
   - 카드(`rounded-2xl` 섹션) 8곳(일간금융평가손익/리스크관리/KPI 2개/절세계좈 현황/시나리오별
     일반계좈·총자산 그래프/몬테카를로): 고정 `p-4` → 반응형 `p-3 sm:p-4`(모바일만 축소, 데스크톱은
     그대로).
   - 카드 사이 여백(`mb-6`): 컨텐츠 섹션 전부 `mb-4`로 축소(헤더/탭바 등 구조적 여백은 그대로 둠).
   - **팝업 전체**: 헤더/본문/푸터 안쪽 여백 `px-5 py-4` → `px-4 py-3` 일괄 축소(같은 리터럴 문자열이
     전부 모달 헤더/본문/푸터였음을 먼저 확인 후 전체 치환 - 20개 넘는 팝업 전부 적용).
   - **검증**: 모바일 뷰포트(375px) 라이트/다크 모드 스크린샷으로 시인성/줄바꿈 확인 - 기존
     whitespace-nowrap 방지 규칙(KPI 카드 태그 줄 등) 그대로 유지됨을 확인, 터치 버튼도 여전히
     불편하지 않은 크기.

2. **'코어미드필드' → '코어미드필더' 용어 수정** (`js/01`, `js/04`, `js/05`, `index.html`) — 화면에
   보이는 한글 라벨(옵션/카드 타이틀/드릴다운 탭/코멘트) 전부 교체, 내부 저장 키(`core_mid`)는
   변경 없음(하위 호환·기존 데이터 영향 없음).

### 다음 세션이 알아야 할 것
- 이번 요청은 모두 완료·검증됨 - 추가 확인 대기 항목 없음.
- "전수 조사"를 문자 그대로 모든 Tailwind 클래스 하나하나까지 다 훑은 것은 아니다 - 카드/팝업의
  주요 반복 패턴(`p-4`/`mb-6`/`px-5 py-4`)을 데이터 기반으로(grep 카운트) 찾아 일괄 적용했다. 특정
  화면이 여전히 길다는 피드백이 오면 그 화면을 지목해서 알려달라고 할 것.
- `git pull` 먼저 해서 이 커밋(v201)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 계속) — 커밋 시 버전 v200

**커밋**: 코드 커밋은 사용자 승인 대기 중(이 인계장 갱신도 같은 승인 범위 안에서 함께 커밋됨). 바로
아래 "v199" 섹션과 같은 날 같은 세션의 연속 - v199에서 발견한 namedHolding 버그를 실제로 고친 회차.

### 이번에 완료 + 실측 검증된 작업

1. **목표비중 수정 팝업 "+ 종목 추가" 버튼 모바일 시인성 개선** (`index.html`) — 라이트/다크 모드
   모바일 화면에서 점선 테두리+회색 글자+배경 없음이라 거의 안 보이던 것을, 브랜드색(인디고) 옅은
   배경 채우기+굵은 글자+실선 테두리로 바꿔 두 테마 모두에서 뚜렷하게 도드라지게 했다(스크린샷으로
   라이트/다크 양쪽 확인).

2. **`namedHolding`(티커 없는 보유 자산) 포지션(역할) 자동 연동 전면 개선** — v199에서 실측으로 확인한
   버그("목표비중/적립금 설정/절세계좈 적립설정 어디서도 국채·현금·달러 같은 티커 없는 자산은 role이
   자동으로 안 이어짐")를 실제로 고쳤다.
   - **레지스트리 확장** (`js/01-core-state.js`): `state.tickerRoles`의 키 규칙을
     `buildCustomRateKey`(js/05, 수익률 오버라이드가 이미 쓰던 "티커 우선, 없으면 'NAME:정규화이름'"
     규칙)로 통일 - `getTickerRole(ticker, name)`/`setTickerRole(ticker, role, name)`가 이제 셋째
     인자로 이름을 받아 티커 없는 자산도 조회/저장할 수 있다(기존 호출부는 name 생략 시 예전과 동일하게
     동작 - 하위 호환).
   - **쓰기(자동 연동) 지점 확장**: 자산관리 폼 저장(`js/07`), 거래내역 저장(`js/06`), 목표비중 모달
     [확인] 커밋(`syncTickerRolesFromRebalanceTargets`, `js/04`), 절세계좈 적립설정 role
     select(`js/05`), 적립금 설정 [저장](`js/05`) - 전부 티커가 없으면 이름으로 레지스트리에 반영하도록
     확장. 1회성 마이그레이션(`seedTickerRolesFromLegacyStorageOnce`)도 함께 확장했으나 이미 실행된
     기기에서는 재실행되지 않으므로, 실제 검증은 레지스트리에 직접 값을 넣어 확인했다(아래 참고).
   - **읽기(자동 채움) 지점 확장**: 목표비중 모달의 이름검색 추가(`searchRtmAddCandidates`/
     `renderRtmAddSearchResults`), 절세계좈 적립설정의 `roleFor`/검색 후보 추가, 적립금 설정의
     `withRoleFallback`/검색 후보 추가 - 모두 "검색 후보가 실어 보낸 실제 보유 자산의 role(있으면
     최우선) → 레지스트리(이름 키)" 순으로 자동 채운다.
   - **부수 발견 - 키 충돌 버그**: namedHolding 항목은 `category`/`ticker`가 없어서, 같은 지역/계좈에
     티커 없는 항목이 둘 이상(예: "국채"+"현금") 있으면 전부 빈 문자열 키로 뭉개져 비중·역할이 서로
     덮어써지고 있었다(σ 계산의 `computeOwnerTargetInstrumentWeights`, 절세계좈의 `pctFor`/`roleFor`,
     적립금 설정의 중복 판정 전부 동일한 원인). 새 `allocEntryIdentity(ticker, label)`(js/05)로 통일해
     세 팝업 모두에서 함께 고쳤다.
   - **절세계좈 적립설정 - 티커 없는 후보 노출**: `renderTaxAddSearchResults`가 `r.symbol` 있는 것만
     보여주던 필터를 제거 - 이제 국채/현금도 검색되고 추가할 수 있다. 또한 `plannedRows`(미보유 상태로
     이름검색만으로 추가한 항목)가 `it.ticker` 진리값으로만 걸러져 티커 없는 계획 항목은 화면에 영원히
     안 보이던 사각지대도 함께 고쳤다.
   - **적립금 설정 - 검색 노출 불안정 버그**: `searchLocalHoldings`가 모듈 전역 `stockSearchTargetMode`
     (거래 추가 모달 전용 상태)를 직접 읽어, 그 값이 우연히 `'transaction'`으로 남아있으면 원화 현금이
     검색에서 빠지는 일관성 없는 버그가 있었다(사용자가 v199 답변에서 직접 지적) - 함수가 명시적
     `excludeTransactionKrwCash` 매개변수를 받도록 바꿔, 거래 추가 모달 자신만 그 값을 넘기고 나머지
     호출부(적립금 설정/절세계좈/수익률 관리)는 전역 상태와 완전히 무관해졌다.
   - **실측 검증**(브라우저 콘솔에서 실제 보유자산+role 등록 후 세 팝업 전부 직접 조작): 목표비중
     모달에서 "국채"(role=defender) 이름검색 추가 시 draft에 role이 즉시 채워지고 select도 "수비수"로
     보임, 확인 커밋 후 `computeOwnerTargetRoleWeights`가 정확히 반영. 적립금 설정에서 "국채"(defender)
     +"현금"(core_mid)을 연달아 추가해도 서로 안 겹치고 각자 role 유지, "이미 배분된 종목입니다" 오탐
     없음. 절세계좈 적립설정에서 IRP 계좈에 이미 보유 중인 "국채"+"현금"(계좈 안에 둘 다 있는 상태)의
     role select가 각각 정확히 수비수/코어미드필드로 표시, 검색으로 "삼성전자"(레지스트리 등록된 티커)를
     같은 계좈에 새로 추가하면 role이 자동으로 채워지고 "(미보유)" 행으로 정상 노출.

### 다음 세션이 알아야 할 것
- 이번 요청은 모두 완료·검증됨 - 추가 확인 대기 항목 없음.
- `seedTickerRolesFromLegacyStorageOnce`의 namedHolding 확장분은 이미 마이그레이션이 실행된 기기에서는
  재적용되지 않는다(의도적, 플래그 `sam_ticker_roles_seeded_v1`) - 실제 사용자 데이터에 이미 있는
  티커 없는 보유 자산(국채/현금/달러 등)의 role이 아직 레지스트리에 없다면, 자산관리 화면에서 그
  종목의 역할을 한 번 다시 저장(또는 재선택 후 저장)하면 이번 세션에서 확장된 쓰기 경로를 타고 자동으로
  채워진다.
- `git pull` 먼저 해서 이 커밋(v200)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC) — 커밋 시 버전 v199

**버전**: v198 → v199. 코드 커밋은 사용자 승인 대기 중(이 인계장 갱신도 같은 승인 범위 안에서 함께
커밋됨 - `CLAUDE.md` 인계장 워크플로우 참고).

### 이번에 완료 + 실측 검증된 작업

1. **몬테카를로 범례/툴팁 표시 순서 재반전** (`js/05-future-projection.js`) — v193에서 낙관→중앙값→
   보수(P90→P50→P10)로 정렬했던 것을 사용자 요청으로 다시 보수→중앙값→낙관(P10→P50→P90)으로
   뒤집었다. `MONTE_CARLO_DISPLAY_ORDER` 맵 하나만 바꾸면 범례와 "그래프 클릭 시 뜨는 툴팁(팝업)"
   둘 다 같은 값을 쓰므로 함께 반영된다 - 실제 차트 인스턴스의 `legend.legendItems`/`itemSort` 정렬
   결과를 콘솔에서 직접 호출해 확인했다.

2. **`namedHolding`(티커 없는 보유 자산 이름검색으로 추가된 목표) 기대수익률·변동성 버그 수정** —
   **버그 발견 경위**: 사용자가 첨부한 실제 엑셀 파일(`자산관리_2026-09-03 v0.xlsx`, 이 PC에 python/
   node가 없어 PowerShell로 xlsx 내부 XML을 직접 풀어서 읽음)에 "국채"(신랑, 국내)/"현금"(신랑,
   국내)/"달러"(신랑, 해외) 티커 없는 실보유 자산이 있었고, 사용자가 "수익률 관리 기준" 시트에 이미
   국채=4%/현금=3%/달러=3%(일반적 기준) 커스텀 수익률까지 등록해뒀다. 이 세 이름을 목표비중 모달의
   "+ 종목 추가" 이름검색으로 개별 목표(`namedHolding`)에 추가했다고 가정하고 실제 함수를 그대로
   호출해보니 **7%/7%/9%(지역 대표지수 KOSPI/S&P500)로 부풀려짐**을 실측으로 확인했다(원인: `namedHolding`
   타입은 `category` 필드가 없는데, `getTargetProjectionRate`/`computeOwnerTargetInstrumentWeights`
   둘 다 "그 외 = category형 목표"로 가정하고 분기해 이름 자체를 한 번도 안 봄).
   - **μ 수정** (`getTargetProjectionRate`, js/05): `type==='ticker'`와 동일하게 사용자 등록
     오버라이드(`findCustomRateKeyForAsset`)·키워드 매칭(`getCustomKeywordRateKey`)을 이름 기준으로
     먼저 시도하고, 등록이 없으면 자산 등록 시와 동일한 `classifyCategory('', name)`(js/01,
     BOND_KEYWORDS/CASH_KEYWORDS)로 채권/현금 여부를 추론해 그래도 안 되면만 지역 지수로 폴백.
   - **σ 수정** (`computeOwnerTargetInstrumentWeights`/`computeTargetPortfolioVolatilityPct`, js/05):
     `v.kind==='namedHolding'`이면 `v.category` 대신 `classifyCategory('', v.name)`으로 채권/현금
     여부를 판정해 변동성 0 처리. 부수적으로 발견한 **키 충돌 버그**도 함께 고쳤다 - namedHolding은
     `category`가 없어서 같은 지역의 서로 다른 namedHolding 두 개(예: "국채"와 "현금")가 전부 같은
     맵 키(`C:지역:undefined`)로 뭉개져 비중이 하나로 합산되고 있었다 - `N:지역:이름` 형식의 고유
     키로 바꿨다.
   - **실측 검증**(브라우저 콘솔에서 실제 함수 직접 호출): 커스텀 수익률 등록 상태에서 국채/현금/달러
     = 4%/3%/3%(사용자 의도값과 정확히 일치), 등록 없는 상태에서는 4%/0%/0%(BOND 프리셋/CASH 0% 폴백
     정상 동작). σ 쪽은 이 샌드박스 브라우저가 외부 시세 API를 CORS로 막아 종단간(σ 최종값) 검증은
     못 했지만, 함수 안에서 실제로 쓰는 분류 조건(`classifyCategory('', name) === '채권'/'현금'`)을
     그대로 재현해 국채/현금/달러 전부 zero-vol 분기로 스킵됨을 확인했고, "금현물"처럼 채권/현금
     키워드에 안 걸리는 이름은 여전히(의도대로) 지수 근사로 감을 확인했다. 키 충돌 수정도 서로 다른
     이름의 namedHolding 두 개를 동시에 넣어 서로 다른 weight로 별도 유지됨을 확인했다.

3. **목표비중 수정 팝업 — 빈 상태(Zero-base) 시작** (`js/01-core-state.js`) — 예전엔 신규 owner(저장된
   목표가 전혀 없는 첫 실행)를 만들면 `DEFAULT_REBALANCE_TARGETS`가 KODEX 200TR/TIGER
   코리아배당다우존스/채권/현금(국내), QQQM/SPYM/SCHD/현금(해외) 예시 포트폴리오를 자동으로 채워
   넣었다 - 이제 완전히 빈 배열(`{국내:[], 해외:[]}`)로 시작해, 사용자가 "+ 종목 추가"로 직접 고르지
   않은 종목은 절대 나타나지 않는다. 곁들여 `ensureForeignCategoryCatchalls`(불러올 때마다 해외
   목표에 0%짜리 "현금" 캐치올을 자동으로 끼워넣던 함수)도 완전히 제거했다 - 더 이상 자동으로 채워
   넣는 "기본 항목"이 하나도 없다. **이미 저장돼 있는 기존 사용자의 목표비중은 전혀 영향받지 않는다**
   (`normalizeRebalanceOwnerTargets`는 저장된 값이 있으면 그대로 쓰고, 없을 때만 이 빈 기본값을 씀 -
   `normalizeRebalanceOwnerTargets(undefined)` 직접 호출로 빈 배열이 나옴을 확인). 실제 모달을 열어
   "설정된 목표 항목이 없습니다" 빈 상태 UI가 정상 렌더링되고 합계 배지가 "0%"를 경고 없이(초록색)
   보여주는 것도 스크린샷으로 확인.

### 다음 세션이 알아야 할 것
- 이 세 가지 모두 사용자가 직접 지시한 작업이라 별도 확인 대기 항목 없음.
- namedHolding σ의 종단간(end-to-end) 실측은 이 개발 PC의 샌드박스 브라우저가 외부 시세 API를 CORS로
  막아서 못 했다(σ 계산에 쓰는 분류 로직 자체는 직접 재현해 검증 완료) - 실제 배포 환경(정상적으로
  시세 조회가 되는 환경)에서 namedHolding으로 채권/현금을 추가한 뒤 몬테카를로 σ가 실제로 안 오르는지
  한 번 더 확인해보면 좋다.
- `git pull` 먼저 해서 이 커밋(v199)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 세 번째 세션 계속 2) — 커밋 시 버전 v198

**커밋**: `85e92be` (코드, v197→v198를 한 번에 묶어 커밋) — 인계장 커밋은 이 파일 갱신 직후 별도로 이어짐.
바로 아래 "v196" 섹션과 같은 날 같은 세션의 연속. 오늘 세션은 여기서 마무리(사용자가 "오늘 작업은
여기까지" 로 종료 선언).

### 이번에 완료 + 실측 검증된 작업

1. **KPI 카드 현금/달러 분리 표시** (v197, `js/02-dashboard-kpi.js`) — "총자산평가금액/총자산투자금액/
   총평가손익/일간금융평가손익" 카드 하단 자산군별 태그에서 원화 현금과 달러(USD) 현금을 "현금"/
   "달러" 별도 항목으로 갈라서 보여준다. **핵심 설계 - 표시 전용 분리**: 새 `categoryDisplayKey(a)`
   함수가 태그 렌더링에서만 `a.category==='현금'&&a.currency==='USD'`를 '달러'로 바꿔치기하고,
   자산의 실제 `category` 필드 자체는 절대 안 건드린다 - 아래 "다음 세션이 알아야 할 것"에 적은
   설계 논의 참고(자산군을 진짜로 쪼개는 건 명시적으로 기각됨).
2. **목표비중 수정 팝업 - 티커 없는 보유 자산 이름 검색 추가** (v197, `js/04-rebalancing.js`) —
   "+ 종목 추가" 검색이 예전엔 종목 마스터 DB(티커 있는 종목)만 찾았다 - 이제 이 팝업을 연 소유자가
   실제 보유 중인, 티커 없는 자산(채권/현금/부동산 등)도 이름으로 검색해 새 목표 항목
   `type:'namedHolding'`으로 추가할 수 있다. `computeRegionTargetAmounts`에 이름 매칭 패스를
   티커 매칭과 카테고리 캐치올 매칭 "사이"에 추가(특정 보유분이 캐치올보다 먼저 클레임됨). 역할
   select/삭제 버튼 등 기존 렌더링 함수들이 이미 타입에 무관하게 동작하도록 짜여 있어서 별도 수정
   없이 자동으로 지원됨.
3. **목표비중 모달 금액 줄바꿈 정비** (v198, `js/04-rebalancing.js`) — 개별 목표 항목(예: KODEX
   200TR)의 "목표금액 X원" + "조정금액 Y원"이 별도 두 줄이던 것을 "목표금액 X원 Y원" 한 줄로 합쳤다
   (이 영역은 모달 폭 전체를 써서 한 줄에 들어간다). 반면 상단 국내/해외 split 미리보기(2열 그리드라
   좁아서 한 줄에 안 들어감)는 CSS Grid(`grid-template-columns:auto auto`)로 짜서, 2번째 줄
   (조정금액)이 "목표금액" 라벨이 아니라 그 옆 금액 숫자가 시작하는 자리에 정확히 정렬되도록 했다.
4. **시나리오 요약 카드 "기대수익률" 한 줄 표기** (v198, `js/05-future-projection.js`) — "기대수익률"
   라벨과 "%"값이 별도 두 줄이던 것을 "기대수익률 7.67%" 한 줄로 합쳤다.
5. **축약 금액 표기를 "X.XX억" 형식으로 통일** (v198, `js/01-core-state.js` 핵심) — `fmtKRWShort()`가
   1억 이상 금액을 "10억2,060만원" 대신 소수점 둘째 자리까지의 억 단위("10.21억")로 표기한다 -
   **1억 미만은 기존처럼 만원/원 단위를 그대로 쓴다**(의도적 - 안 그러면 종목 상세의 주당 가격이나
   핵심종목 카드의 소액 일간손익 같은 곳이 "0.00억"으로 정보가 사라져 보인다). 이 함수 하나만
   고쳐서 KPI 카드 태그/몬테카를로 차트·표/시나리오 비교 차트·표 등 전 사용처에 자동으로 통일
   적용됨(차트 Y축 인라인 포맷터·스케줄 표 로컬 fmtEok 헬퍼도 전부 이 함수를 직접 호출하도록 정리).
   소수점 자릿수(2자리)와 적용 범위(축약 표기만, 원 단위 정밀 표기 `fmtKRW`/`fmtSigned`는 그대로 유지)
   는 AskUserQuestion으로 사용자에게 직접 확인받고 진행했다.

### 설계 논의 (코드 변경 없음, 但 중요한 결정 - 다음 세션이 알아야 함)
- **엑셀에서 달러 자산의 자산군을 '현금'→'달러'로 바꾸는 것에 대해 사용자가 여러 차례 질문/제안했으나
  최종적으로 하지 않기로 함.** 이유: `category==='현금'`을 직접 검사하는 코드가 최소 7개 파일
  15곳 이상에 흩어져 있다(일간손익 환차 계산, 자산상세 팝업의 달러 현금 전용 UI, 리밸런싱 캐치올
  매칭, 거래내역 자동 동기화 가드 등) - 자산군을 진짜로 쪼개면 이 전부를 놓치지 않고 같이 고쳐야
  하고 기존 데이터 마이그레이션도 필요해 회귀 위험이 크다. 특히 "대표매칭(수익률연동키)" 컬럼은
  일간손익 계산과 완전히 무관한 별개 시스템(미래예측 전용)이라, 대표매칭만 CASH.USD로 맞춰도
  일간손익에는 전혀 반영되지 않는다는 점도 명확히 안내함. **대신 위 1번(KPI 카드 표시만 분리)으로
  타협** - 자산군 필드는 그대로 두고 표시 레이어에서만 나눴다.
- **엑셀 "수익률 관리 기준" 시트(2번째 시트)가 이미 완성돼 있음을 재확인**: 대표매칭 키/키워드/
  보수·일반·긍정 수익률을 엑셀에 적어 올리면 `state.projection.customScenarioRates`에 자동
  업서트된다(`js/12-import-export-sync.js`). 또한 "고아 키"(계산엔 쓰이는데 미등록인 키)는
  `getScenarioRateDisplayRows()`가 자동 감지해 "수익률 관리" 팝업에 노출한다 - 사용자가 이 기능의
  존재를 몰랐던 것뿐, 이미 다 구현돼 있었다.

### 다음 세션이 알아야 할 것
- **(이월) 몬테카를로 v193 항목의 범위 판단**: "시나리오별 일반계좈/총자산" 카드는 P10/P50/P90이
  아니라 보수적/일반적/긍정적 3개 시나리오를 쓰는 별개 함수라 낙관>중앙값>보수 정렬 요청 대상에서
  제외했다고 보고했으나 사용자가 아직 확인/반박하지 않았다.
- **(이월) 천단위 콤마 적용 범위**: 원단위 정수 금액 입력창(절세계좈 적립설정/적립금 설정/매수
  검토 금액) 3곳에만 적용돼 있다. 더 추가하려면 `attachThousandsInputFormatting()`을 그 input에
  붙이면 되지만, 소수점 입력(`step="any"`)에는 그대로 못 쓴다(현재 `formatInputNumber`는 정수 전용).
- **(신규) 축약 금액 "X.XX억" 형식의 소수점/범위는 AskUserQuestion으로 직접 확인받은 결정**이다 -
  나중에 "1억 미만도 억 단위로 통일해달라"는 요청이 오면 `fmtKRWShort`의 `abs >= 1e8` 분기 조건을
  없애면 되지만, 그러면 주당 가격 등 소액 표기가 "0.00억"이 되는 트레이드오프를 다시 안내할 것.
- `git pull` 먼저 해서 이 커밋(v198)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 세 번째 세션 계속) — 커밋 시 버전 v196

**커밋**: `d1b5962` (코드, v193→v196를 한 번에 묶어 커밋) — 인계장 커밋은 이 파일 갱신 직후 별도로 이어짐.
바로 아래 "v193" 섹션과 같은 날 같은 세션의 연속이다(사용자가 버그 리포트 1건 + 추가 요청 4건을
연달아 보내와서 매번 커밋하지 않고 v196으로 한 번에 묶었다).

### 이번에 완료 + 실측 검증된 작업

1. **버그 수정 - '주식' 캐치올 제거 후 미지정 보유 종목이 목표비중 총액에서 누락됨** (v194,
   `js/04-rebalancing.js`) — 사용자 신고: "와이프 목표비중 수정 팝업에서 와이프 자산을 못 끌고
   오는것 같다". 원인: v191에서 '주식' 캐치올을 없애면서, 목표 티커로 안 잡힌 보유 주식/ETF가
   부동산 같은 실물자산과 똑같이 계산에서 빠져 "현재 보유금액"이 실제보다 적게 표시됐다. 수정:
   `computeRegionTargetAmounts`가 미지정 주식/ETF를 `uncoveredStockTotal`로 별도 집계하고
   `getRebalanceTotals`가 이를 합산에 포함(부동산 등 실물자산은 계속 제외). 실행 가이드의 "구성
   제외 자산" 카드도 미지정 종목은 "목표 미지정 종목 · 전량 매도 검토"로 라벨을 구분했다.
2. **전체 포지션별 목표비중 분석 카드 - 중복 종목 병합 + 아코디언 제거** (v195, `js/04-rebalancing.js`,
   `index.html`) — 부부 합산 드릴다운에서 신랑/와이프가 같은 티커를 각자 목표로 가지면(예: 둘 다
   SCHD) 한 줄로 병합해 "SCHD (부부합산)"로 표기(`buildPositionDrilldownRows`, 티커 없는 캐치올은
   병합 대상 아님). 이 가구합산 카드만 아코디언을 완전히 제거해 항상 펼쳐진 채로 상시 노출 -
   신랑/와이프 개별 카드는 그대로 아코디언 유지(`positionAnalysisAccordionOpen`에서 `all` 키 제거).
3. **절세계좈 현황 카드 - "일반계좈 기준" 문구/데이터 오류 수정** (v196, `js/05-future-projection.js`)
   — 카드 상단이 실수로 일반계좈 목표비중(computePositionRoleBreakdown)을 참조해 절세계좈 카드에
   "일반계좈 기준" 문구가 섞여 나왔다. `getTaxAdvantagedRoleBreakdown(ownerFilter)`를 owner 필터
   받도록 확장해 상단(부부합산, ownerFilter 생략)/계좈 세부(개인)가 전부 절세계좈 "실제 보유" 기준
   하나만 쓰도록 통일했다.
4. **절세계좈 적립 예상 팝업 하단 결과표 모바일 줄바꿈 방지** (v196) — `<td>` 금액 셀에
   `whitespace-nowrap` 누락이 원인, 추가로 해결. 375px에서 "5억1,816만원" 같은 큰 금액도 한 줄 유지,
   넘치는 열은 표 자체가 가로 스크롤됨을 확인.
5. **전사적 입력창 천단위 콤마 자동 포맷팅** (v196, `js/01-core-state.js` 핵심) — **`num()` 자체를
   쉼표 허용(`replace(/,/g,'')`)으로 바꾼 게 핵심 설계 결정** - 이 앱의 숫자 읽기가 전부 num()을
   거치므로, 이 한 줄 수정만으로 기존 코드 전부가 콤마 입력을 자동으로 안전하게 처리하게 됐다(개별
   read 지점을 일일이 고칠 필요 없음). 새 유틸 `formatInputNumber`/`parseInputValue`/
   `attachThousandsInputFormatting`(커서 위치 보존 로직 포함, 실측 검증 완료) 추가. **적용 범위는
   의도적으로 제한**했다 - 절세계좈 적립설정 금액, 적립금 설정(월 적립 총액), 매수 검토 금액처럼
   "원 단위 정수 금액" 입력창에만 적용하고, 수량/매입단가/비율/환율처럼 소수점이 의미 있는 입력창은
   콤마 처리 시 소수점이 깨질 위험이 있어 제외했다(요청은 "모든 입력창"이었으나 안전을 위해 범위를
   좁혔고, 이 판단을 사용자에게 보고했다 - 아직 반박/추가 지시 없음).
6. **모바일 금액 줄바꿈 전수 조사** (v196) — whitespace-nowrap이 빠져 있던 지점을 찾아 일괄 보강:
   대시보드 핵심종목 테이블(js/02), 몬테카를로 예상표(js/05), 거래내역 실현손익 합계행(js/07),
   자산상세 2열 그리드(js/08), 리스크 진단 카드(js/10), 총자산/총평가손익 추이 팝업(js/11).

### 알아둘 점 / 다음 세션이 알아야 할 것
- **(이월) 몬테카를로 v193 항목의 범위 판단**: "시나리오별 일반계좈/총자산" 카드는 P10/P50/P90이
  아니라 보수적/일반적/긍정적 3개 시나리오를 쓰는 별개 함수라, 낙관>중앙값>보수 정렬 요청 대상에서
  제외했다고 보고했으나 사용자가 아직 확인/반박하지 않았다 - 다시 나오면 이미 검토했다는 사실을 먼저
  알릴 것.
- **(신규) 천단위 콤마 적용 범위 판단**: 위 5번 항목 - "모든 입력창"이라는 요청 문구를 문자 그대로
  받아들이지 않고 원단위 정수 금액 입력창(3곳)으로 좁혔다. 사용자가 특정 입력창을 더 추가해 달라고
  하면(예: 자산 등록 폼의 평균 매수단가 등) `attachThousandsInputFormatting()`을 그 input에 붙이기만
  하면 되지만, `step="any"`(소수점) 입력에 그대로 붙이면 소수점이 사라지므로 그럴 땐 formatInputNumber
  자체를 소수점 허용 버전으로 먼저 고쳐야 한다(현재는 정수 전용, `/[^0-9]/g` 필터).
- `git pull` 먼저 해서 이 커밋(v196)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 세 번째 세션) — 커밋 시 버전 v193

**커밋**: `5951f29` (코드, v190→v193를 한 번에 묶어 커밋) — 인계장 커밋은 이 파일 갱신 직후 별도로 이어짐.

### 배경
직전 세션(v190, 아래 섹션)에 곧바로 이어진 같은 날 세션. 사용자가 연속으로 여러 개의 독립적인
보완/개편 요청을 빠르게 이어서 줬고("추가 지시합니다" 식으로 이전 요청 구현 도중에도 다음 요청이
들어옴), 매번 커밋하지 않고 전부 한 번에 v193으로 묶어 커밋했다(배치 커밋 - 메모리
`feedback_batch_version_bumps` 참고).

### 이번 세션에서 완료 + 실측 검증된 작업

1. **목표비중 모달 '주식' 자산군 캐치올 완전 제거** (v191, `js/01-core-state.js`, `js/04-rebalancing.js`)
   - `DEFAULT_REBALANCE_TARGETS`에서 제거 + 기존 저장 데이터도 `stripStockCategoryRebalanceTargets`로
     불러올 때마다 자동 정리. 대신 채권/현금 캐치올에도 포지션(역할) select를 추가했고,
     `computeOwnerTargetRoleWeights`/`buildPositionDrilldownRows`가 캐치올의 role도 집계하도록 확장.

2. **'코어미드필드' 포지션 통합 + 카드 아코디언 부활** (v192, `js/01/03/04-core-state.js` 등)
   - '미드필더'+'코어자산' → `core_mid`(코어미드필드) 하나로 통합. `ASSET_ROLE_OPTIONS`가 단일 소스라
     대부분 UI가 자동 반영됐고, 하드코딩된 `f_role`/`tx_role` select(index.html)만 별도 수정.
   - **1회성 마이그레이션** `migrateCoreMidfielderRoleMergeOnce()` - 이미 저장돼 있던 role 값(자산/
     티커 레지스트리/리밸런싱 목표/절세계좈·월적립금 배분)을 전부 훑어 `core_mid`로 직접 재기록한다
     (레거시 데이터 주입 후 재현 테스트로 검증 완료). `parseAssetRoleInput`에 `LEGACY_ASSET_ROLE_ALIASES`
     를 추가해 엑셀 업로드 등 옛 표기가 계속 들어와도 자동 정규화된다.
   - 신랑/와이프 목표 비중 헤더 + 포지션 분석 카드 3개(가구합산/신랑/와이프)를 아코디언으로 전환 -
     기본 닫힘, 헤더 클릭 시 펼침. `resetAllAccordionsOnTabSwitch()`(js/03)의 기존 범용 순회에
     `positionAnalysisAccordionOpen`을 편입시켜, 탭 전환 시 다른 아코디언들과 함께 자동으로 닫힌다.

3. **절세계좈 현황 카드 - 위험/안전자산 → 포지션 축 전환** (v193, `js/04/05-future-projection.js`)
   - 카드 상단 대표 표시는 `computePositionRoleBreakdown('all')`(포트폴리오 구성 탭과 완전히 같은
     함수) 재사용 - 부부합산 목표비중 기준, 다른 카드와 숫자가 항상 일치한다.
   - 신랑/와이프 계좈 세부 드롭다운은 새 `getTaxAdvantagedRoleBreakdown(owner)` - 그 사람이 절세계좈에
     "실제 보유 중인" 종목들의 포지션 비중(목표가 아니라 현재 보유 기준, `a.role || getTickerRole`).
   - 공용 포맷터 `formatRolePctSummary(pct)`(js/04)를 새로 만들어 두 곳(상단/드롭다운)과 향후
     비슷한 요약이 필요한 곳에서 재사용 가능.

4. **일별 손익 추이 팝업 - 월 단위 기간 기준** (v193, `js/01-core-state.js`, `js/11-refresh-history.js`)
   - "오늘로부터 N일 전" 상대 계산 → "해당 월 1일부터 오늘까지" 기준(당월/3개월/6개월/1년)으로 변경.
   - 새 `daysSinceMonthsAgoStart(monthsBack)`(js/01)가 이 팝업 전용으로 "일수"를 계산해 기존
     `buildSnapshotSeries(days, ...)`에 그대로 넘긴다 - 그 함수를 공유하는 총 평가금액/총 평가손익
     추이 팝업은 전혀 안 건드렸다(기존 "N일" 동작 그대로).
   - 버튼 라벨 `당월/3개월/6개월/1년`, `data-pnl-months`로 변경(예전 `data-pnl-days` 폐기). 375px
     모바일에서 4개 버튼이 한 줄에 줄바꿈 없이 배치되는 것 확인.

5. **몬테카를로 시뮬레이션 그래프 정비** (v193, `js/05-future-projection.js`)
   - X축: 예전엔 마일스톤 연도(5개 점)만 계산해 5년 간격으로만 표기됐다 - 이제 "시나리오별 일반계좈/
     총자산" 그래프(`renderScenarioCompareChart`)와 동일하게 매년 값을 촘촘히 계산해 선을 그리고
     마일스톤 연도에만 점을 찍는다(`renderMonteCarloSection`이 스케줄 표용 5점 계산은 그대로 두고,
     차트 전용으로 매년(0~20) 계산을 추가). 두 그래프의 x축 라벨 배열이 동일(21개, Y26~Y46)해져
     Chart.js autoSkip 눈금 간격이 자동으로 맞춰진다(실측 확인 - 라벨 배열 완전 일치).
   - 범례/툴팁 순서: 데이터셋 배열 자체는 `[P90,P10,P50]` 순서를 유지해야 밴드 채우기(`fill:'-1'`)가
     정상 동작한다 - 대신 legend `generateLabels`와 tooltip `itemSort` 콜백으로 "보이는" 순서만
     낙관(P90)→중앙값(P50)→보수(P10)로 재정렬했다(`MONTE_CARLO_DISPLAY_ORDER`).
   - **범위 판단**: 사용자가 "시나리오별 일반계좈/총자산" 카드도 대상이라고 했으나, 그 카드는
     P10/P50/P90이 아니라 보수적/일반적/긍정적 3개 시나리오를 쓰는 별개 함수라 이번 정렬 대상에서
     제외했다(사용자에게 이 판단을 보고했고, 필요하면 후속 요청으로 처리 예정 - 아직 응답 없음).

### 알아둘 점 / 다음 세션이 알아야 할 것
- **"시나리오별 일반계좈/총자산" 카드의 보수적/일반적/긍정적 순서 변경 여부**: 위 5번 항목의 범위
  판단에 대해 사용자가 아직 확인/반박하지 않았다 - 다음 세션에서 이 주제가 다시 나오면, 이미 검토했고
  의도적으로 제외했다는 사실을 먼저 알릴 것.
- `migrateCoreMidfielderRoleMergeOnce()`도 다른 1회성 마이그레이션과 동일하게 플래그
  (`sam_role_core_mid_merged_v1`)로 막혀 있다 - 이미 실행된 기기에서는 다시 안 돈다.
- `git pull` 먼저 해서 이 커밋(v193)을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.

---

## 최근 세션 요약 (2026-09-03, 개인 PC 두 번째 세션) — 커밋 시 버전 v190

**커밋**: `4aa07d9` (코드) — 인계장 커밋은 이 파일 갱신 직후 별도로 이어짐. 버전은 v189 → **v190**.

### 배경
직전 세션(v189, 아래 "커밋 시 버전 v189" 섹션 참고)에서 티커별 역할(포지션) 단일 소스
(`state.tickerRoles`)를 도입했지만, 사용자가 실사용 중 "이미 다른 화면에서 지정한 역할이 팝업을 열
때 자동으로 안 보인다"고 보완 요청을 줬다. Plan Mode로 직접 코드를 재조사해 원인을 특정한 뒤(직전
세션에 내가 직접 작성한 코드라 Explore 에이전트 없이 직접 읽어 확인), 승인받고 구현했다.

### 완료 + 실측 검증된 작업 (`index.html`, `js/04-rebalancing.js`, `js/05-future-projection.js`, `sw.js`)

1. **역할(포지션) 자동 연동 버그 수정 — 근본 원인**: `state.rebalance[owner].targets[]`,
   `taxAdvantagedPlan.allocationByOwner[]`, `monthlyContributionByOwner[owner].allocation[]`의
   개별 항목 `role`은 **그 팝업에서 직접 건드린 적이 있을 때만** 채워져 있었다 - 자산관리/거래내역
   에서만 지정했거나 `DEFAULT_REBALANCE_TARGETS`처럼 애초에 role이 없는 기본값이면, 각 팝업 렌더
   함수가 로컬 `role`만 읽고 `getTickerRole()` 레지스트리로 폴백하지 않아 "포지션 미지정"으로 보였다.
   - `cloneRebalanceTargetList`(js/04) - 목표비중 모달 draft 시딩/커밋 양쪽에 재사용되는 이 함수
     한 곳에 `role: t.role || getTickerRole(t.ticker)` 폴백을 넣어 `renderRtmTargetGroup`/
     `renderStockAllocationSelectedList`(종목선택 팝업) 둘 다 자동으로 해결.
   - `expandRebalanceTargetsForComputation`(js/04) - "포지션별 목표비중 분석" 카드/드릴다운 팝업이
     쓰는 펼침 함수에도 동일 폴백 - 모달을 한 번도 안 연 티커도 카드 집계에 정확히 반영되게 함.
   - `roleFor()`(js/05, 절세계좈 적립설정 팝업) - 배분 항목이 아직 없는 보유 종목도 레지스트리로 폴백.
   - `openMonthlyContributionAllocationModal()`의 draft 시딩(js/05, 적립금 설정 팝업) - 동일 패턴.
   - 신규 종목 추가 시 role이 안 채워지던 누락 1곳도 함께 고침(적립금 설정 팝업의 검색-추가 플로우,
     다른 3개 추가 플로우는 이미 정상이었음).

2. **부수 버그 - 레지스트리 삭제 부작용 제거**: `syncTickerRolesFromRebalanceTargets`(목표비중 모달
   [확인])와 적립금 설정 모달 [저장]이 role이 비어있는 항목까지 `setTickerRole(ticker, undefined)`로
   무조건 덮어써, 이미 다른 화면에 등록된 역할을 조용히 지우고 있었다. 위 1번 폴백 수정 덕분에 커밋
   시점엔 로컬 role이 항상 먼저 채워져 있어 이 부작용이 자연히 사라짐(적립금 설정 모달 저장 시
   레지스트리로 역방향 동기화하는 루프도 새로 추가 - 예전엔 아예 없었음).

3. **절세계좈 적립설정 팝업 - 종목별 삭제 버튼 추가**: 계좈 카드의 각 종목 행에 휴지통 아이콘 버튼을
   추가했다. 보유 종목은 배분 항목만 지워져 pct 0으로 돌아가고(행 자체는 실제 보유라 남음), 미보유
   (`planned`) 종목은 배분 항목이 곧 행의 존재 근거라 삭제 시 행 자체가 사라진다.

4. **목표비중 모달 "목표금액" 줄바꿈 방지**: `updateRtmPreviews()`의 국내/해외 split 미리보기(2열
   그리드 안)와 목표 항목별 미리보기 두 곳에 `whitespace-nowrap` 추가 - 375px 모바일 실측 확인.

5. **팝업 세로 길이 압축**: 목표비중/종목선택/절세계좈/적립금설정 4개 모달의 바깥 `space-y`와 카드
   `mb-*`/`p-*`를 한 단계씩 줄이고, `assetDetailModal`의 섹션 구분 여백(`my-6 pt-6` - 코드베이스 내
   최대 여백이었음)을 `my-4 pt-4`로 줄였다. 터치 영역(버튼 크기/인풋 패딩)은 그대로 유지.

### 검증 방법 (참고용)
브라우저 콘솔에서 `setTickerRole('0052D0.KS', 'core')`로 레지스트리에 직접 값을 넣은 뒤, 세 팝업을
차례로 열어 role select가 자동으로 "코어자산"으로 선택되는지, 목표비중 모달을 커밋한 뒤에도
`getTickerRole()` 값이 유지되는지, 절세계좈 팝업에서 종목 삭제 버튼이 `allocationByOwner`에서
항목을 정확히 splice하는지 직접 확인했다(실제 API 연동 없이 로컬 state 조작만으로 충분히 검증 가능한
로직이라 이 방식을 씀).

### 다음 세션에서 할 일
- 없음(이번 요청 범위는 모두 완료·검증됨).
- `git pull` 먼저 해서 이 커밋(v190)을 받았는지 확인.
- **버전 예산(runway)은 계속 추적/언급하지 않는다** - 이전 섹션 끝에 남아있던 "v190 한 번 남음" 안내는
  2026-09-03에 이미 철회된 지침과 모순되는 stale 문구였어서 이번에 함께 정리함(아래 v189 섹션의
  "다음 세션에서 할 일" 참고).

---

## 최근 세션 요약 (2026-09-03, 개인 PC) — 커밋 시 버전 v189

**버전 관례**: 커밋마다 `index.html`의 `#appVersionLabel`과 `sw.js`의 `CACHE_NAME`을 함께 1씩 올린다
(서비스워커 캐시 무효화 트리거 겸용). `sw.js`의 `CACHE_NAME` 옆 주석에 그 버전에서 뭐가 바뀌었는지
한 줄 요약을 남기는 게 관례. 이번 세션 변경분은 v188 → **v189**로 이미 반영해 둠(회사 PC 세션이
남긴 v188을 이어받아 작업).

**[정정] 버전 예산 알림 철회**: 이전 버전에서 "v190에서 개발을 마무리할 계획이니 남은 여유가 얼마
안 된다"고 적었으나, 사용자가 이후(2026-09-03) "v190은 넘어갈 것 같으니 여유 카운트를 하지 말라"고
정정했다 - **앞으로 어떤 세션도 버전 여유(runway)를 계산하거나 언급하지 말 것.**

**[신규 규칙] 인계장 워크플로우 변경**: `CLAUDE.md`의 "인계장 워크플로우" 섹션이 이번에 갱신됐다
(커밋 `b23d38d`) - 이제 코드 커밋을 승인받으면 (a) 코드부터 먼저 커밋+push, (b) 그 직후 별도 승인
없이 이 `CLAUDE_HANDOVER.md`를 갱신해 **별도의 두 번째 커밋으로** push, (c) 그 다음에 사용자에게
보고하는 순서를 모든 PC/세션이 공통으로 따른다. (이전에는 인계장을 코드와 같은 커밋에 한 번에
묶어 넣었었다 - 이제는 그렇게 하지 않는다.)

### 배경
- 이 세션을 시작할 때 로컬이 origin보다 1커밋 뒤처져 있었다(회사 PC가 먼저 v188을 커밋·푸시함) -
  `git pull --ff-only`로 먼저 받은 뒤 작업을 시작했다. **다음 세션도 반드시 `git pull` 먼저 할 것.**
- 사용자가 "포트폴리오 구성 탭 개편 + 미래예측 탭 개선 + 공통 UX 정비"라는 큰 요청을 줬고, Plan Mode로
  먼저 계획을 세워 승인받은 뒤 구현했다(계획 파일: 세션 로컬 `.claude/plans/ancient-greeting-kitten.md`,
  다른 PC에서는 안 보임 - 이 문서가 유일한 인계 수단).

### 이번 세션에서 완료 + 실측 검증된 작업

1. **"포트폴리오 구성" 탭 — 읽기전용 3카드 그리드 완전 삭제** (`index.html`, `js/04-rebalancing.js`)
   - 신랑/와이프 각각의 "국내/해외 목표 비중"+"국내 세부"+"해외 세부" 3카드 그리드(아코디언으로 접혀
     있던 것)를 통째로 삭제했다 - 실제 편집은 어차피 모달 안에서만 가능해 읽기 전용 요약이었을 뿐이다.
   - 대신 `<h3>👤 신랑 목표 비중</h3>` 타이틀 바로 옆에 기존 [비중조절] 버튼을 재배치했다(로직 무변경,
     `openRebalanceTargetModal(owner)` 그대로).
   - `buildDomesticTargetInputs`/`buildTargetInputs`/`updateTargetSum`/`rebalanceAmountPreviewHtml`/
     아코디언 메커니즘(`ownerTargetAccordionOpen` 등)을 전부 제거했다 - 죽은 코드 없음, 전부 이 삭제로
     인해 실제로 불필요해진 것들.

2. **"포지션별 목표비중 분석" 카드 — 국내/해외 축 추가 + 7개 클릭 탭 + 3개 인스턴스**
   (`js/04-rebalancing.js`)
   - 신규 계산 함수 `computeOwnerTargetRegionWeights`/`computeTargetRegionBreakdown` - role과 동일한
     가중 기준(owner의 실제 리밸런싱 대상 총액 비중)으로 국내/해외 축을 계산한다.
   - `renderPositionAnalysisCard(containerId, ownerFilter)` - 국내/해외 2개 + 공격수/미드필더/수비수/
     코어자산/미지정 5개, 총 7개 막대 행이 전부 클릭 가능한 버튼(`data-position-tab`)이다. 클릭하면
     `openPositionDrilldownModal(kind, key, ownerFilter)`가 기존 `positionRoleBreakdownModal`을
     재사용해 그 항목의 실제 구성 종목(티커/유효비중%)을 팝업으로 보여준다(`buildPositionDrilldownRows`
     - household 합산일 때는 owner별 리밸런싱 대상 총액 비중으로 다시 가중해 카드에 표시된 %와 정확히
     맞춘다, 실측 검증 완료).
   - 3개 인스턴스: 가구 합산("⚽ 전체 포지션별 목표비중 분석", 옛 [신랑 비중]/[와이프 비중] 팝업 버튼은
     삭제 - 이제 아래 2개가 상시 노출이라 중복), 신랑 카드(타이틀 바로 아래), 와이프 카드(동일).

3. **`rebalanceTargetModal` 종목 추가 UI — "수익률 관리" 팝업 패턴으로 통일**
   (`index.html`, `js/04-rebalancing.js`)
   - `rtmAddSearchInputDomestic`/`Foreign`(예전: 상시 노출 인풋)을 `scenarioRateAddNewBtn`과 동일한
     [+ 종목 추가] 토글 버튼 → 검색폼 펼침 방식으로 바꿨다(`rtmAddToggleBtnDomestic`/`Foreign`,
     `rtmAddFormDomestic`/`Foreign`).

4. **티커별 역할(포지션) 단일 소스 — `state.tickerRoles` 레지스트리 신설**
   (`js/01-core-state.js` 핵심, 5개 파일에 걸쳐 배선)
   - 예전엔 role이 `state.assets[].role`, 리밸런싱 목표(`targets[].role`/`selectedStocks[].role`),
     월적립금 배분(`monthlyContributionByOwner[].allocation[].role`) 세 곳에 완전히 독립적으로
     저장되어 서로 동기화되지 않았다(조사로 확인, 의도적 설계가 아니라 진짜 사각지대였음).
   - `getTickerRole(ticker)`/`setTickerRole(ticker, role)`(js/01, `sanitizeTicker().yahooTicker`로
     정규화한 키 사용) 하나가 이제 단일 소스다. **쓰기**: 자산 폼(js/07)·거래 폼(js/06)·rtm role
     select·stockAllocation role select(js/04, 모달 [확인] 커밋 시점에만 반영 - draft 취소 시
     레지스트리 오염 안 되게)·월적립금 role select(js/05)·절세계좈 배분 role select(js/05, 신규).
     **읽기(자동연동)**: 모든 "종목 추가" 플로우가 새 티커를 만들 때 `getTickerRole()`로 미리 채우고,
     `makeAsset()`도 `raw.role`이 없으면 레지스트리에서 폴백한다(이미 목표비중에 태깅해 둔 종목을
     나중에 실제로 사면 role이 자동으로 딸려온다 - 왕복 실측 검증 완료).
   - 1회성 마이그레이션(`seedTickerRolesFromLegacyStorageOnce`, loadState 안)이 기존 4곳에 흩어져
     있던 role 값으로 레지스트리를 최초 1회 시드한다(자산 role 우선). 가족 동기화/JSON 백업에도
     `tickerRoles` 필드를 추가했다(buildSyncBlob/applyRemoteState/mergeAssetsAndTransactionsWithRemote/
     pullFromCloud fullAdopt 4곳 모두 배선).
   - **주의**: 포지션별 비중 분석 카드의 계산 기준(목표비중 기반, 실제 보유 무관 - v188에서 이미
     확정된 설계)은 이번에 안 건드렸다. 이번 변경은 "role 값이 어디서 시작되고 동기화되는가"만
     다룬다.

5. **절세계좈 [적립설정] 팝업 — 계좈별 미보유 종목 추가 + 역할 선택**
   (`js/05-future-projection.js`)
   - `renderTaxAdvantagedAllocationEditor`가 그리는 계좈 카드마다 [+ 종목 추가] 버튼/폼을 추가했다
     (searchStockCandidates 재사용, 범위 제한 없음). 선택하면 `allocationByOwner[owner]`에
     `{accountType, ticker, label, pct:0, role: getTickerRole(ticker)}`로 push하고 카드를 다시
     그린다 - 그 계좈이 실제 보유하지 않은 종목도 "(미보유)" 배지와 함께 행으로 뜬다.
   - 모든 배분 행(보유+미보유)에 role select를 추가했다. `normalizeTaxAdvantagedAllocationList`(js/01)
     에 `role` 필드 보존을 추가했다(예전엔 없었음).
   - **범위 제한(의도적)**: 이미 렌더링된 계좈 카드에만 종목 추가 가능 - 그 owner가 아직 하나도
     보유하지 않은 새 계좈종류(예: 아직 IRP가 없는데 IRP 카드를 미리 만드는 것)는 이번 범위 밖.

6. **미래예측 탭 명칭 변경 + 소유자별 적립금 분리 재검증** (`index.html`)
   - "💰 포트폴리오 기준" → "💰 일반계좌 설정", [월적립금 설정] 버튼/모달 타이틀 → "적립금 설정".
   - 소유자별 월적립금이 시뮬레이션에서 실제로 분리 반영되는지 브라우저에서 직접 검증: 신랑/와이프의
     국내/해외 목표를 일부러 다르게(100%/0% vs 0%/100%) 만든 뒤 같은 금액을 각자에게 몰아 넣고
     `simulateRebalancedPreset` 10년차 결과가 서로 다르게 나오는 것까지 확인(코드는 이미 정상이라
     변경 없음, `getOwnerMonthlyContributionInputs`→owner별 독립 `ownerCalcs`→합산은 결과값에서만).

7. **공통 UX 정비**
   - `autocomplete="off"`를 종목 검색/이름/키워드 텍스트 인풋 전반(정적+JS 템플릿, 약 13곳)에
     추가했다 - 브라우저 비밀번호 관리자 팝업 차단. 숫자(비중/금액/기간) 인풋은 낮은 위험으로 판단해
     범위에서 제외했다(전수 조사는 했으나 의도적으로 스킵).
   - `kpiDailyProfitCard`(일간금융평가손익) 헤더가 형제 카드(`kpiTotalProfit`)와 달리 모바일 좁은
     화면에서 줄바꿈되던 문제를 `truncate`/`shrink-0`/`min-w-0` 클래스 보강으로 고쳤다(375px 실측
     확인).
   - 설명 문구 재검토: `positionScopeNote`(새 7탭 카드에 맞게 재작성), `monteCarloDesc`(다른 세션이
     쓴 "1,000회"가 실제 코드의 `MONTE_CARLO_ITERATIONS=10000`/새 P10=보수·P90=낙관 라벨과 어긋나
     있던 것을 발견해 함께 고침 - `js/03-filters-charts-tabs.js`의 `updateRealEstateGuidanceText()`
     안, 부동산 유무 조건부 텍스트 두 벌 다 수정). 삭제된 카드에 연결돼 있던
     `domesticTargetHelpIconHusband/Wife`/`domesticCaptionHusband/Wife` 텍스트 토글 코드도 함께 정리.

### 알아둘 점 / 알려진 한계
- `openPositionDrilldownModal`의 household(`'all'`) 합산 모드는 owner별 실제 리밸런싱 대상 총액
  비중으로 재가중한다 - 원금이 0인 owner(예: 아직 일반계좌 자산이 하나도 없는 경우)는 자동으로
  제외된다(`computePositionRoleBreakdown`/`computeTargetRegionBreakdown`과 동일한 기존 규칙).
- 절세계좈 종목 추가는 계좈 카드가 이미 있어야만 가능하다(위 5번 범위 제한 참고) - 사용자가 "아직
  없는 계좈 종류도 미리 만들고 싶다"고 하면 그건 이번 범위를 벗어나는 별도 작업.
- `state.tickerRoles` 마이그레이션은 1회성 플래그(`sam_ticker_roles_seeded_v1`)로 막혀 있다 - 이미
  실행된 기기에서는 다시 안 돈다(의도적 - 나중에 사용자가 role을 지워도 안 되살아나게).

### 다음 세션에서 할 일
- (2026-09-03 갱신: 아래 항목은 stale - 실제로는 v190에서도 개발이 계속됐다. **버전 예산/runway는
  추적하지 않는다** - 위 v190 섹션 참고.)
- ~~없음(이번 요청 범위는 모두 완료·검증됨) - 단, 버전 예산(v190 한 번 남음)을 항상 먼저 확인할 것.~~
- `git pull` 먼저 해서 최신 커밋을 받았는지 확인 - 이 파일 맨 위 섹션이 가장 최근 세션이다.
