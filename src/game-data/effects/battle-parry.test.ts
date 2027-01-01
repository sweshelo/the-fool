import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';
const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Trigger, Intercept } = await import('@/package/core/class/card');
const { Stack } = await import('@/package/core/class/stack');
prepareInterceptTests();

for (const id of ['PR-088', '1-0-126']) {
  test(id + 'はブロックを維持し双方の後続効果を止め、使用済みのカードを処理する', async () => {
    const { owner, own, opponent, other, core, card, autoResponder, endTurn } = setupIntercept(
      id,
      '1-1-075',
      '1-1-002',
      false
    );
    const counter = new Intercept(opponent, '1-1-091');
    const support = new Intercept(owner, '1-1-091');
    opponent.cp.current = 1;
    owner.cp.current += 1;
    opponent.trigger.push(counter);
    owner.trigger.push(support);
    autoResponder.setAutoBlockFirst();
    await core.attack(other);
    expect(owner.life.current).toBe(8);
    expect(owner.field).toContain(own);
    expect(opponent.trash).toContain(other);
    expect(owner.cp.current).toBe(1);
    expect(owner.trash).toContain(card);
    expect(owner.called).toHaveLength(0);
    expect(core.histories.filter(h => h.card === card)).toHaveLength(1);
    expect(owner.trigger).toContain(support);
    expect(opponent.trigger).toContain(counter);
    expect(own.currentBP - own.bp).toBe(2000);

    const next = createUnit(opponent, '1-0-009');
    opponent.field.push(next);
    await core.attack(next);
    expect(opponent.trash).toContain(counter);
    expect(owner.trash).toContain(support);
    await endTurn();
    expect(own.currentBP).toBe(own.bp);
  });
  test(id + 'は敵のブロック時に発動しない', async () => {
    const { owner, card, block } = setupIntercept(id, '1-1-075', '1-1-002');
    await block();
    expect(owner.trigger).toContain(card);
  });
}

test('パリィで相手の戦闘時効果を止め、ブロック先とのBP比較で負けても直接攻撃にならない', async () => {
  const { core, owner, own, other, autoResponder } = setupIntercept(
    '1-0-126',
    '1-1-075',
    '1-0-107',
    false
  );
  other.bp = 7000;
  autoResponder.setAutoBlockFirst();
  await core.attack(other);
  expect(owner.life.current).toBe(8);
  expect(owner.trash).toContain(own);
  expect(other.currentBP).toBe(other.bp);
});

test('タクティクスエンドで後続の戦闘インターセプトを止める', async () => {
  const { owner, own, opponent, other, core, autoResponder, card } = setupIntercept(
    '1-0-071',
    '1-0-009',
    '1-1-002'
  );
  const response = new Intercept(opponent, '1-1-091');
  opponent.cp.current = 1;
  opponent.trigger.push(response);
  autoResponder.setAutoBlockFirst();
  await core.attack(own);
  expect(owner.trash).toContain(card);
  expect(opponent.trash).toContain(other);
  expect(opponent.trigger).toContain(response);
  expect(owner.called).toHaveLength(0);
  expect(owner.cp.current).toBe(0);
});

for (const gauge of [2, 3])
  test('騎士団の誇りは紫ゲージ3以上で強化し、ゲージは消費しない ' + gauge, async () => {
    const { owner, own, opponent, other, battle, card, endTurn } = setupIntercept(
      '2-1-147',
      '2-0-025',
      '1-1-002'
    );
    const response = new Intercept(opponent, '1-1-091');
    opponent.trigger.push(response);
    opponent.cp.current = 1;
    owner.purple = gauge;
    await battle();
    expect(owner.purple).toBe(gauge);
    expect(owner.trash.includes(card)).toBe(gauge >= 3);
    expect(own.currentBP - own.bp).toBe(gauge >= 3 ? 2000 : 0);
    expect(other.currentBP - other.bp).toBe(gauge >= 3 ? 0 : 1000);
    await endTurn();
    expect(own.currentBP).toBe(own.bp);
  });

for (const id of ['1-0-107', '1-3-212', '2-3-205'])
  test(id + 'の戦闘時発動で相手ユニット、トリガー、インターセプトを止める', async () => {
    const { owner, own, opponent, other, battle, card, endTurn } = setupIntercept(
      '1-1-091',
      id,
      '1-0-107'
    );
    const trigger = new Trigger(opponent, '2-1-129');
    opponent.trigger.push(trigger);
    await battle();
    expect(own.currentBP - own.bp).toBe(id === '1-0-107' ? 2000 : id === '2-3-205' ? 5000 : 0);
    expect(other.currentBP).toBe(other.bp);
    expect(opponent.trigger).toContain(trigger);
    expect(owner.trigger).toContain(card);
    await endTurn();
    expect(own.currentBP).toBe(own.bp);
  });

test('究極の極みの戦闘勝利後には発動禁止が解除される', async () => {
  const { core, own, opponent, autoResponder } = setupIntercept('1-1-091', '2-3-205', '1-1-075');
  own.lv = 3;
  autoResponder.setAutoBlockFirst();
  await core.attack(own);
  expect(own.lv).toBe(1);
  expect(opponent.life.current).toBe(7);
});

test('ロマンビルダーの消滅と紫ゲージ消費を確定し、ブロックと戦闘時の発動を止める', async () => {
  const { core, owner, own, opponent, other, card, autoResponder, resolve } = setupIntercept(
    '1-1-091',
    '2-0-330',
    '2-1-125'
  );
  const blocker = createUnit(opponent, '1-0-115');
  // ブロック時の基本BP+1000が発動するとロマンビルダーと相打ちになる。
  blocker.bp = 6000;
  opponent.field.push(blocker);
  opponent.purple = 0;
  owner.purple = 0;
  autoResponder.setAutoBlockFirst();
  await resolve('drive', owner, own);
  expect(owner.purple).toBe(2);
  await core.attack(own);
  expect(opponent.delete).toContain(other);
  expect(opponent.purple).toBe(0);
  expect(owner.purple).toBe(0);
  expect(opponent.trash).toContain(blocker);
  expect(owner.field).toContain(own);
  expect(opponent.life.current).toBe(8);
  expect(owner.trigger).toContain(card);
});

for (const gauge of [1, 2])
  test('ロマンビルダーはゲージ不足または対象なしで発動を禁止しない ' + gauge, async () => {
    const { core, owner, own, other, card, autoResponder } = setupIntercept(
      '1-1-091',
      '2-0-330',
      '1-1-002'
    );
    owner.purple = gauge;
    if (gauge === 2)
      Effect.keyword(
        new Stack({ core, type: '_messageReceived', source: owner }),
        other,
        other,
        '加護'
      );
    autoResponder.setAutoBlockFirst();
    await core.attack(own);
    expect(owner.purple).toBe(gauge);
    expect(owner.trash).toContain(card);
  });
