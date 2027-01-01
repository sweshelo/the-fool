import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const id of ['PR-182', 'PR-048']) {
  test(id + ' は攻撃成功時だけ、加護を除いた敵を選ぶ', async () => {
    const { core, owner, own, opponent, other, resolve } = setupIntercept(id, '1-1-075', '1-0-009');
    const stack = new Stack({ type: '_messageReceived', source: opponent, core });
    Effect.keyword(stack, other, other, '加護');
    await resolve('playerAttack', own, opponent);
    const unit = createUnit(opponent, '1-0-009');
    opponent.field.push(unit);
    await resolve('playerAttack', other, owner);
    expect(owner.trigger).toHaveLength(1);
    await core.attack(own);
    expect(owner.trigger).toHaveLength(0);
    expect(other.active).toBe(true);
    if (id === 'PR-048') expect(opponent.delete).toEqual([unit]);
    else {
      expect(unit.active).toBe(false);
      expect(unit.hasKeyword('呪縛')).toBe(true);
    }
  });
}

test('ジェノサイドストームは攻撃成功時に敵全体に4000ダメージ', async () => {
  const { core, opponent, own } = setupIntercept('PR-087', '1-0-009', '1-0-009');
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await core.attack(own);
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([2000, 2000]);
});

test('フェニックスの羽根は攻撃した個体だけを手札に戻し、敵全体に1000ダメージ', async () => {
  const { core, owner, opponent, own } = setupIntercept('1-4-051', '1-0-009', '1-0-009');
  const second = createUnit(owner, '1-1-002');
  owner.field.push(second);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await core.attack(own);
  expect(owner.field).toEqual([second]);
  expect(owner.hand).toEqual([own]);
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([5000, 5000]);
});

test('ホーリーブラッドはライフ上限・ブロック・効果ダメージを見送り成功時に回復する', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    'SP-050',
    '1-1-075',
    '1-0-009'
  );
  await resolve('playerAttack', own, opponent);
  owner.life.current = 7;
  await resolve('block', own, other);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.modifyLife(stack, own, opponent, -1);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(1);
  await core.attack(own);
  expect(owner.life.current).toBe(8);
  expect(owner.trigger).toHaveLength(0);
});

test('熾烈なる進撃で攻撃者を回復してから次の攻撃を宣言できる', async () => {
  const { core, owner, own, opponent } = setupIntercept('1-3-250', '1-0-009', '1-0-009');
  owner.joker.gauge = 25;
  await core.attack(own);
  expect(own.active).toBe(true);
  expect(owner.life.current).toBe(7);
  expect(owner.joker.gauge).toBe(25);
  await core.attack(own);
  expect(own.active).toBe(false);
  expect(opponent.life.current).toBe(6);
});

test('ワールド・デストロイヤーは宣言時と成功時でそれぞれ攻撃者をLv3にする', async () => {
  for (const success of [true, false]) {
    const { owner, own, opponent, resolve } = setupIntercept('PR-171', '1-1-002', '1-0-009');
    if (success) await resolve('playerAttack', own, opponent);
    else await resolve('attack', owner, own);
    expect(own.lv).toBe(3);
    expect(own.overclocked).toBe(true);
  }
});

test('リフレインは双方のオーバークロックでLv1に戻し、攻撃成功時は相手ゲージだけを下げる', async () => {
  for (const ownTarget of [true, false]) {
    const { own, other, resolve } = setupIntercept('1-4-127', '1-1-002', '1-0-009');
    const target = ownTarget ? own : other;
    target.lv = 3;
    await resolve('overclock', target, target);
    expect(target.lv).toBe(1);
    expect(target.overclocked).toBe(false);
  }
  const { owner, opponent, own, resolve } = setupIntercept('1-4-127', '1-1-002', '1-0-009');
  opponent.joker.gauge = 20;
  await resolve('playerAttack', own, opponent);
  expect(opponent.joker.gauge).toBe(15);
  expect(owner.joker.gauge).toBe(0);
});
