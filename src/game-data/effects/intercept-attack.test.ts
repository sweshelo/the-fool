import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

test('メテオスコールは相手の攻撃を見送り、自分の攻撃で全敵に3000ダメージ', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('1-3-249', '1-0-009', '1-0-009');
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('attack', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  await resolve('attack', owner, own);
  expect(opponent.field.map(u => u.currentBP)).toEqual([3000, 3000]);
  expect(own.currentBP).toBe(6000);
});

test('巨獣の威嚇は攻撃者だけ、グループ・オペレーションは味方全体をターン中強化', async () => {
  for (const id of ['1-4-052', '1-2-096']) {
    const { owner, own, resolve, endTurn } = setupIntercept(
      id,
      id === '1-4-052' ? '1-1-002' : '1-3-030',
      '1-0-009'
    );
    const second = createUnit(owner, '1-3-030');
    owner.field.push(second);
    await resolve('attack', owner, own);
    expect(own.currentBP).toBe(id === '1-4-052' ? 10000 : 5000);
    expect(second.currentBP).toBe(5000);
    for (const unit of owner.field) expect(unit.hasKeyword('貫通')).toBe(id === '1-2-096');
    await endTurn();
    expect(own.currentBP).toBe(5000);
    for (const unit of owner.field) expect(unit.hasKeyword('貫通')).toBe(false);
  }
});

const events: ('drive' | 'attack')[] = ['drive', 'attack'];
for (const event of events) {
  test('タイムオブプリンセスの' + event + '時のコスト上限', async () => {
    const { owner, own, other, opponent, resolve } = setupIntercept(
      'PR-079',
      '1-1-075',
      event === 'drive' ? '1-0-009' : '1-2-010'
    );
    await resolve(event, owner, own);
    expect(owner.trigger).toHaveLength(1);
    const exact = createUnit(opponent, event === 'drive' ? '1-1-002' : '1-0-007');
    opponent.field.push(exact);
    await resolve(event, owner, own);
    expect(other.active).toBe(true);
    if (event === 'drive') expect(opponent.hand).toEqual([exact]);
    else expect(exact.active).toBe(false);
  });
  test('合戦の鬨の' + event + '時のコスト下限と持続期間', async () => {
    const { owner, own, resolve, endTurn } = setupIntercept('2-2-145', '1-0-047', '1-0-009');
    await resolve(event, owner, own);
    expect(owner.trigger).toHaveLength(1);
    const high = createUnit(owner, '1-2-010');
    owner.field.push(high);
    await resolve(event, owner, high);
    await endTurn();
    for (const unit of owner.field) {
      expect(unit.bp).toBe(event === 'drive' ? 7000 : 5000);
      expect(unit.hasKeyword('貫通')).toBe(event === 'attack');
    }
  });
}

test('光の牢獄は黄属性の攻撃で双方の固着・無我の境地だけを消滅', async () => {
  const { core, owner, opponent, own, other, resolve } = setupIntercept(
    '1-4-128',
    '1-1-075',
    '1-0-009'
  );
  const unit = createUnit(owner, '1-3-030');
  owner.field.push(unit);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.keyword(stack, unit, unit, '固着');
  Effect.keyword(stack, other, other, '無我の境地');
  await resolve('attack', owner, unit);
  expect(owner.trigger).toHaveLength(1);
  await resolve('attack', owner, own);
  expect(owner.delete).toEqual([unit]);
  expect(opponent.delete).toEqual([other]);
  expect(owner.field).toEqual([own]);
});

test('天使のいざないは行動済みの味方だけを回復', async () => {
  const { owner, own, resolve } = setupIntercept('1-3-253', '1-1-075', '1-0-009');
  await resolve('attack', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(owner, '1-3-030');
  unit.active = false;
  owner.field.push(unit);
  await resolve('attack', owner, own);
  expect(unit.active).toBe(true);
});

for (const lv of [1, 2, 3]) {
  test('リッパー・サイクロン Lv' + lv + 'は攻撃者を除外し、Lv3でのみ手札に戻る', async () => {
    const { owner, own, other, resolve, card } = setupIntercept('2-3-147', '1-0-009', '1-0-009');
    card.lv = lv;
    const unit = createUnit(owner, '1-0-009');
    owner.field.push(unit);
    await resolve('attack', owner, own);
    expect(own.currentBP).toBe(6000);
    expect(unit.currentBP).toBe(7000 - lv * 2000);
    expect(other.currentBP).toBe(unit.currentBP);
    expect(owner.hand.includes(card)).toBe(lv === 3);
    expect(owner.trash.includes(card)).toBe(lv !== 3);
  });
  test('ジョーカーファング Lv' + lv + 'は必要ゲージの1%手前なら使えない', async () => {
    const { owner, own, other, opponent, resolve, card } = setupIntercept(
      '2-3-142',
      '1-0-009',
      '1-0-009'
    );
    card.lv = lv;
    const cost = lv === 3 ? 25 : 50;
    owner.joker.gauge = cost - 1;
    await resolve('attack', owner, own);
    expect(owner.trigger).toHaveLength(1);
    owner.joker.gauge = cost;
    await resolve('attack', owner, own);
    expect(owner.joker.gauge).toBe(0);
    expect(opponent.trash).toEqual([other]);
  });
}

test('聖騎士の雷槍は行動済みの敵が2体で発動し、そのうち加護を持たない方にダメージ', async () => {
  const { core, owner, opponent, own, other, resolve } = setupIntercept(
    '1-3-058',
    '1-1-075',
    '1-0-009'
  );
  other.active = false;
  await resolve('attack', owner, own);
  expect(owner.trigger).toHaveLength(1);
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: owner, core }),
    other,
    other,
    '加護'
  );
  const target = createUnit(opponent, '1-0-009');
  target.active = false;
  opponent.field.push(target);
  await resolve('attack', owner, own);
  expect(other.currentBP).toBe(6000);
  expect(target.currentBP).toBe(1000);
});

test('ラスト・インフェルノはコスト4以上で発動し、攻撃者も倒れたらプレイヤーアタックを行わない', async () => {
  const { core, owner, opponent, own, other, resolve } = setupIntercept(
    '2-2-042',
    '1-0-009',
    '1-0-009'
  );
  await resolve('attack', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const attacker = createUnit(owner, '1-0-007');
  owner.field.push(attacker);
  await core.attack(attacker);
  expect(owner.field).toHaveLength(0);
  expect(opponent.trash).toEqual([other]);
  expect(opponent.life.current).toBe(8);
});
