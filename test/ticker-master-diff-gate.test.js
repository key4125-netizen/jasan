// [I-11 · PM 결정 D-1] 종목 마스터 Diff Gate 판정 테스트 - Node 내장 test 러너/assert만 사용.
// 실행: node --test test/ticker-master-diff-gate.test.js
//
// 무엇을 고정하는가: PM이 확정한 임계값과 "1건이라도 STOP"인 세 가지 무조건 조건.
// 네트워크 · 파일 교체 없이 순수 함수(computeDiff · evaluateThresholds)만 부른다.

const assert = require('node:assert');
const { test } = require('node:test');
const G = require('../scripts/ticker-master-diff-gate.js');
const EM = require('../js/28-exposure-master.js');
const { loadRiskSandbox } = require('./risk-sandbox.js');

const sb = loadRiskSandbox();
const APP = {
  looksLikeFundName: sb.evalInSandbox('looksLikeFundName'),
  benchmarkByExchange: sb.RISK_BENCHMARK_BY_LISTING_EXCHANGE
};
const CORE = new Set((EM.EXPOSURE_MASTER_ENTRIES || []).map((e) => e.ticker).filter(Boolean));

// 합성 마스터 - 실제 보유 종목을 쓰지 않는다(ZZ 접두어 관례). 핵심 종목 시나리오에서만 원장 티커를 쓴다.
function master(items) {
  const byKey = new Map();
  items.forEach((it) => byKey.set(it.yahooTicker, it));
  return { json: { items }, byKey, count: items.length, generatedAt: '2026-09-20T00:00:00.000Z' };
}
function kr(ticker, nameKr, exchange) { return { code: ticker.replace(/\..*$/, ''), yahooTicker: ticker, nameKr, nameEn: '', market: 'KR', exchange: exchange || 'KOSPI' }; }
function us(ticker, nameEn, exchange) { return { code: ticker, yahooTicker: ticker, nameKr: '', nameEn, market: 'US', exchange: exchange || 'NASDAQ' }; }

function bulk(n, prefix, exchange) {
  const out = [];
  for (let i = 0; i < n; i += 1) out.push(kr(`ZZ${prefix}${i}.KS`, `합성${prefix}${i}`, exchange));
  return out;
}
function decide(cur, nxt) {
  return G.evaluateThresholds(G.computeDiff(cur, nxt, APP, CORE)).decision;
}

test('변경이 없으면 APPLY', () => {
  const a = master([kr('ZZA.KS', '합성가', 'KOSPI'), us('ZZUS', 'SYNTH US')]);
  assert.strictEqual(decide(a, master([kr('ZZA.KS', '합성가', 'KOSPI'), us('ZZUS', 'SYNTH US')])), 'APPLY');
});

test('소규모 정상 변경(신규 30 · 삭제 33 · 미국 거래소 이동 1)은 APPLY', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, ...bulk(33, 'D'), us('ZZMOVE', 'SYNTH MOVE', 'NYSE')]);
  const nxt = master([...base, ...bulk(30, 'N'), us('ZZMOVE', 'SYNTH MOVE', 'NASDAQ')]);
  assert.strictEqual(decide(cur, nxt), 'APPLY');
});

test('국내 KOSPI→KOSDAQ 이동은 1건이라도 STOP', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, kr('ZZMV.KS', '합성이전', 'KOSPI')]);
  const nxt = master([...base, kr('ZZMV.KS', '합성이전', 'KOSDAQ')]);
  const d = G.computeDiff(cur, nxt, APP, CORE);
  const v = G.evaluateThresholds(d);
  assert.strictEqual(d.domesticExchangeMoveCount, 1);
  assert.strictEqual(v.decision, 'STOP');
  assert.ok(v.triggered.some((c) => c.id === 'DOMESTIC_EXCHANGE_MOVE'));
});

test('미국 거래소 간 이동은 국내 이동으로 세지 않는다(계산 영향 없음 · D-06)', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, us('ZZUSX', 'SYNTH X', 'NASDAQ')]);
  const nxt = master([...base, us('ZZUSX', 'SYNTH X', 'NYSE')]);
  const d = G.computeDiff(cur, nxt, APP, CORE);
  assert.strictEqual(d.exchangeChangedCount, 1);
  assert.strictEqual(d.domesticExchangeMoveCount, 0);
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, 0, 'Benchmark 키가 안 바뀌므로 임계값 대상이 아니다');
  assert.strictEqual(G.evaluateThresholds(d).decision, 'APPLY');
});

/* ===========================================================================
 * [PM 결정 2026-11-30 · A안] EXCHANGE_COUNT는 **Benchmark 키가 실제로 바뀌는 이동만** 센다.
 *
 * 왜: 임계값이 전체 거래소 변경 건수를 세고 있어, Risk 계산에 아무 영향이 없는 미국 거래소 간
 * 이동(NASDAQ ↔ NYSE ↔ AMEX)만으로 STOP이 반복됐다. 기준 파일이 교체되지 않으니 다음 실행의
 * 누적 diff는 더 커져 영구히 멈추는 자기고착이 생겼다 - 실측 2026-11-01 13건 STOP,
 * 2026-11-30 재실행 17건 STOP, 두 번 다 국내 이동 0 · 핵심 종목 영향 0 · 전부 미국 종목.
 * 임계값 숫자(10)는 PM 확정값 그대로이고 **세는 대상만** 좁혔다.
 * ======================================================================== */

test('A안. 미국 거래소 간 이동은 몇 건이든 EXCHANGE_COUNT에 걸리지 않는다(실측 17건 재현)', () => {
  const big = bulk(30000, 'B'); // 비율 임계값에 먼저 걸리지 않도록 기준을 크게 둔다
  const cur = [], nxt = [];
  // 2026-11-30 실측과 같은 구성: NASDAQ→AMEX · NYSE→AMEX · NYSE→NASDAQ 17건
  const moves = [['NASDAQ', 'AMEX'], ['NYSE', 'AMEX'], ['NYSE', 'NASDAQ']];
  for (let i = 0; i < 17; i += 1) {
    const [from, to] = moves[i % moves.length];
    cur.push(us(`ZZX${i}`, `SYNTH X${i}`, from));
    nxt.push(us(`ZZX${i}`, `SYNTH X${i}`, to));
  }
  const d = G.computeDiff(master([...big, ...cur]), master([...big, ...nxt]), APP, CORE);
  assert.strictEqual(d.exchangeChangedCount, 17, '전체 건수는 그대로 기록된다');
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, 0, '임계값이 세는 건수는 0이다');
  assert.strictEqual(d.domesticExchangeMoveCount, 0);
  assert.strictEqual(d.coreImpactCount, 0);
  const v = G.evaluateThresholds(d);
  assert.strictEqual(v.decision, 'APPLY', `미국 간 이동만으로는 STOP하지 않는다: ${v.triggered.map((c) => c.id).join(',')}`);
});

test('A안. 국내 시장이 한쪽에 있는 이동은 그대로 센다', () => {
  const base = bulk(1000, 'B');
  // KOSPI → KOSDAQ : Benchmark KOSPI→KOSDAQ
  let d = G.computeDiff(master([...base, kr('ZZD1.KS', '합성디1', 'KOSPI')]),
    master([...base, kr('ZZD1.KS', '합성디1', 'KOSDAQ')]), APP, CORE);
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, 1, 'KOSPI→KOSDAQ');
  assert.strictEqual(d.domesticExchangeMoveCount, 1);
  // KOSPI → NASDAQ : Benchmark KOSPI→UNRESOLVED(해외 상장으로 나갔다)
  d = G.computeDiff(master([...base, kr('ZZD2.KS', '합성디2', 'KOSPI')]),
    master([...base, us('ZZD2.KS', '합성디2', 'NASDAQ')]), APP, CORE);
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, 1, 'KOSPI→NASDAQ');
  // NASDAQ → KOSDAQ : Benchmark UNRESOLVED→KOSDAQ(국내로 들어왔다)
  d = G.computeDiff(master([...base, us('ZZD3', '합성디3', 'NASDAQ')]),
    master([...base, kr('ZZD3', '합성디3', 'KOSDAQ')]), APP, CORE);
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, 1, 'NASDAQ→KOSDAQ');
});

test('A안. 전체 건수와 임계값 대상 건수를 둘 다 기록한다(사람이 대조할 수 있게)', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, us('ZZM1', 'SYNTH M1', 'NASDAQ'), kr('ZZM2.KS', '합성엠2', 'KOSPI')]);
  const nxt = master([...base, us('ZZM1', 'SYNTH M1', 'AMEX'), kr('ZZM2.KS', '합성엠2', 'KOSDAQ')]);
  const d = G.computeDiff(cur, nxt, APP, CORE);
  assert.strictEqual(d.exchangeChangedCount, 2, '미국 간 1 + 국내 1');
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, 1, '국내 1건만 임계값 대상');
  assert.strictEqual(d.samples.exchangeChanged.length, 2);
  assert.strictEqual(d.samples.benchmarkAffectingExchangeMoves.length, 1);
  assert.ok(d.samples.benchmarkAffectingExchangeMoves[0].includes('Benchmark KOSPI→KOSDAQ'));
  // detail 문구에 두 수치가 함께 보여야 한다.
  const check = G.evaluateThresholds(d).checks.find((c) => c.id === 'EXCHANGE_COUNT');
  assert.ok(/Benchmark가 바뀌는 거래소 변경 1 >= 10/.test(check.detail), check.detail);
  assert.ok(/전체 거래소 변경 2건/.test(check.detail), check.detail);
});

/* [PM 후속 지시 2026-11-30 · 기록] 현재 Benchmark 매핑(js/09 RISK_BENCHMARK_BY_LISTING_EXCHANGE =
 * KOSPI · KOSDAQ 두 키)에서는 "Benchmark 키가 바뀌는 이동" 집합이 "국내 시장이 한쪽에 있는 이동"
 * 집합과 **동일**하다. DOMESTIC_EXCHANGE_MOVE는 1건이라도 STOP이므로 EXCHANGE_COUNT(10건)는
 * 오늘 기준으로 **독립적인 STOP 사유가 될 수 없다**(부분집합 · 중복 조건). 이 사실을 테스트로
 * 고정해 둔다 - 매핑에 키가 추가되면 이 테스트가 깨지면서 조건이 다시 독립적으로 동작함을 알려 준다.
 * 임계값 10과 기존 STOP 조건은 바꾸지 않는다. */
test('A안. 기록 - EXCHANGE_COUNT는 오늘 기준 DOMESTIC_EXCHANGE_MOVE의 부분집합이다(독립 STOP 사유 불가)', () => {
  // (1) 매핑 사실: 국내 두 거래소만 Benchmark 키를 가진다.
  assert.deepStrictEqual(Object.keys(APP.benchmarkByExchange).sort(), ['KOSDAQ', 'KOSPI']);

  const big = bulk(30000, 'B');
  // (2) EXCHANGE_COUNT가 켜지는 모든 경우에 DOMESTIC_EXCHANGE_MOVE도 반드시 함께 켜진다.
  const mvCur = [], mvNxt = [];
  for (let i = 0; i < 12; i += 1) { mvCur.push(kr(`ZZS${i}.KS`, `합성S${i}`, 'KOSPI')); mvNxt.push(us(`ZZS${i}.KS`, `합성S${i}`, 'NASDAQ')); }
  const d = G.computeDiff(master([...big, ...mvCur]), master([...big, ...mvNxt]), APP, CORE);
  const ids = G.evaluateThresholds(d).triggered.map((c) => c.id);
  assert.ok(ids.includes('EXCHANGE_COUNT'));
  assert.ok(ids.includes('DOMESTIC_EXCHANGE_MOVE'), 'EXCHANGE_COUNT 단독으로 STOP이 성립하는 경우는 없다');

  // (3) 집합 동일성: 임계값이 센 이동과 국내 이동의 건수 · 내용이 같다.
  assert.strictEqual(d.benchmarkAffectingExchangeMoveCount, d.domesticExchangeMoveCount);
  assert.deepStrictEqual(d.samples.benchmarkAffectingExchangeMoves, d.samples.domesticExchangeMoves);
});

test('국내 종목 이름이 펀드형 판정을 뒤집으면 1건이라도 STOP', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, kr('ZZNM.KS', '합성전자', 'KOSPI')]);
  const nxt = master([...base, kr('ZZNM.KS', '합성전자 채권', 'KOSPI')]); // '채권' = BOND_KEYWORDS
  const d = G.computeDiff(cur, nxt, APP, CORE);
  const v = G.evaluateThresholds(d);
  assert.strictEqual(d.fundJudgementFlipCount, 1);
  assert.strictEqual(v.decision, 'STOP');
  assert.ok(v.triggered.some((c) => c.id === 'FUND_JUDGEMENT_FLIP'));
});

test('판정이 뒤집히지 않는 이름 변경(음차 등)은 STOP하지 않는다', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, kr('ZZNM2.KS', '합성전자', 'KOSPI')]);
  const nxt = master([...base, kr('ZZNM2.KS', '합성일렉트로닉스', 'KOSPI')]);
  const d = G.computeDiff(cur, nxt, APP, CORE);
  assert.strictEqual(d.nameChangedCount, 1);
  assert.strictEqual(d.fundJudgementFlipCount, 0);
  assert.strictEqual(G.evaluateThresholds(d).decision, 'APPLY');
});

test('핵심 종목(Exposure Master)이 삭제되면 1건이라도 STOP', () => {
  const core = [...CORE][0];
  assert.ok(core, '원장에 핵심 종목이 있어야 한다');
  const base = bulk(1000, 'B');
  const cur = master([...base, kr(core, '핵심종목', 'KOSPI')]);
  const nxt = master([...base]);
  const d = G.computeDiff(cur, nxt, APP, CORE);
  const v = G.evaluateThresholds(d);
  assert.strictEqual(d.coreImpactCount, 1);
  assert.strictEqual(v.decision, 'STOP');
  assert.ok(v.triggered.some((c) => c.id === 'CORE_IMPACT'));
});

test('절대 건수 임계값 - 신규 1000 · 삭제 500 · 거래소 10 · 이름 1000', () => {
  const big = bulk(30000, 'B'); // 비율 임계값에 먼저 걸리지 않도록 기준을 크게 둔다
  // 신규 1000
  assert.strictEqual(decide(master(big), master([...big, ...bulk(1000, 'N')])), 'STOP');
  assert.strictEqual(decide(master(big), master([...big, ...bulk(999, 'N')])), 'APPLY');
  // 삭제 500
  assert.strictEqual(decide(master([...big, ...bulk(500, 'D')]), master(big)), 'STOP');
  assert.strictEqual(decide(master([...big, ...bulk(499, 'D')]), master(big)), 'APPLY');
  /* 거래소 변경 10 - [PM 결정 2026-11-30 · A안] 세는 대상이 **Benchmark 키가 바뀌는 이동**으로
   * 좁혀졌다. 그래서 국내 시장을 한쪽에 둔 이동으로 센다(KOSPI→NASDAQ: KOSPI→UNRESOLVED).
   * 미국 거래소 간 이동은 이제 몇 건이든 이 임계값에 걸리지 않는다 - 전용 테스트가 따로 고정한다.
   *
   * [PM 후속 지시 2026-11-30 · 테스트 독립성] 이 케이스는 DOMESTIC_EXCHANGE_MOVE(1건이라도 STOP)에도
   * 함께 걸리므로 decision만 보면 9건에서도 STOP이다 - decision으로는 이 임계값을 검증할 수 없다.
   * 그래서 전체 판정이 아니라 **EXCHANGE_COUNT 개별 check의 hit 값**을 9건 · 10건 각각 직접 단정한다. */
  const exCheck = (cur, nxt) => {
    const d = G.computeDiff(cur, nxt, APP, CORE);
    const c = G.evaluateThresholds(d).checks.find((x) => x.id === 'EXCHANGE_COUNT');
    assert.ok(c, 'EXCHANGE_COUNT check가 존재한다');
    return { hit: c.hit, counted: d.benchmarkAffectingExchangeMoveCount, total: d.exchangeChangedCount };
  };
  const mvCur = [], mvNxt = [];
  for (let i = 0; i < 10; i += 1) { mvCur.push(kr(`ZZE${i}.KS`, `합성E${i}`, 'KOSPI')); mvNxt.push(us(`ZZE${i}.KS`, `합성E${i}`, 'NASDAQ')); }
  const at10 = exCheck(master([...big, ...mvCur]), master([...big, ...mvNxt]));
  assert.deepStrictEqual(at10, { hit: true, counted: 10, total: 10 }, '10건이면 EXCHANGE_COUNT 개별 판정이 true다');
  const at9 = exCheck(master([...big, ...mvCur.slice(0, 9)]), master([...big, ...mvNxt.slice(0, 9)]));
  assert.deepStrictEqual(at9, { hit: false, counted: 9, total: 9 }, '9건이면 EXCHANGE_COUNT 개별 판정이 false다');
  // 이름 변경 1000(미국 종목 - 국내 판정 변화와 분리해서 절대 건수만 본다)
  const nCur = [], nNxt = [];
  for (let i = 0; i < 1000; i += 1) { nCur.push(us(`ZZN${i}`, `OLD ${i}`)); nNxt.push(us(`ZZN${i}`, `NEW ${i}`)); }
  assert.strictEqual(decide(master([...big, ...nCur]), master([...big, ...nNxt])), 'STOP');
  assert.strictEqual(decide(master([...big, ...nCur.slice(0, 999)]), master([...big, ...nNxt.slice(0, 999)])), 'APPLY');
});

test('비율 임계값 - 신규/삭제 5% · 이름 변경 10%', () => {
  const base = bulk(1000, 'B'); // 기준 1000건 -> 5% = 50건, 10% = 100건
  assert.strictEqual(decide(master(base), master([...base, ...bulk(50, 'N')])), 'STOP');
  assert.strictEqual(decide(master(base), master([...base, ...bulk(49, 'N')])), 'APPLY');
  assert.strictEqual(decide(master([...base, ...bulk(50, 'D')]), master(base)), 'APPLY'); // 삭제 50/1050 = 4.76%
  const nCur = [], nNxt = [];
  for (let i = 0; i < 100; i += 1) { nCur.push(us(`ZZP${i}`, `OLD ${i}`)); nNxt.push(us(`ZZP${i}`, `NEW ${i}`)); }
  assert.strictEqual(decide(master([...bulk(900, 'B'), ...nCur]), master([...bulk(900, 'B'), ...nNxt])), 'STOP');
});

test('임계값은 PM 확정값 그대로다(코드에서 조정하지 않는다)', () => {
  assert.deepStrictEqual({ ...G.THRESHOLDS }, {
    addedCount: 1000, removedCount: 500, exchangeChangedCount: 10, nameChangedCount: 1000,
    addedOrRemovedPct: 5, nameChangedPct: 10
  });
});

test('여러 조건에 동시에 걸리면 전부 기록한다(첫 조건에서 멈추지 않는다)', () => {
  const base = bulk(1000, 'B');
  const cur = master([...base, kr('ZZMV.KS', '합성이전', 'KOSPI'), ...bulk(60, 'D')]);
  const nxt = master([...base, kr('ZZMV.KS', '합성이전', 'KOSDAQ')]);
  const v = G.evaluateThresholds(G.computeDiff(cur, nxt, APP, CORE));
  assert.strictEqual(v.decision, 'STOP');
  assert.ok(v.triggered.length >= 2, `여러 조건이 잡혀야 한다: ${v.triggered.map((c) => c.id).join(',')}`);
});
