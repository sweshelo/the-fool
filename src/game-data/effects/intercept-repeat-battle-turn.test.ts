import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept } = await import('@/package/core/class/card');

prepareInterceptTests();

test('換羽期はプレイヤーアタックに成功した味方に不屈を与え、再使用を断ると4回残る', async () => {
  const { owner, own, opponent, other, card, autoResponder, resolve } = setupIntercept(
    '1-4-266',
    '1-3-030',
    '1-0-009'
  );
  autoResponder.setHandler('intercept', () => (card.remain === 5 ? [card.id] : []));
  await resolve('playerAttack', other, owner);
  expect(card.remain).toBe(5);
  await resolve('playerAttack', own, opponent);
  expect(own.hasKeyword('不屈')).toBe(true);
  expect(card.remain).toBe(4);
  expect(card.revealed).toBe(true);
});

for (const count of [2, 3]) {
  test('パワーイズジャスティスは攻撃側だけを相手手札' + count + '枚に応じて強化する', async () => {
    const { own, opponent, other, card, resolve, battle, endTurn } = setupIntercept(
      '1-4-250',
      '1-0-009',
      '1-1-002'
    );
    while (opponent.hand.length < count) opponent.hand.push(createUnit(opponent));
    await resolve('battle', other, own);
    expect(card.remain).toBe(5);
    await battle();
    expect(own.currentBP).toBe(count === 2 ? 7000 : 9000);
    expect(card.remain).toBe(4);
    await endTurn();
    expect(own.currentBP).toBe(6000);
  });
}

test('悠久の大地は防御時も相手だけをターン終了まで弱体化する', async () => {
  const { own, other, card, battle, endTurn } = setupIntercept(
    '1-3-130',
    '1-3-030',
    '1-0-009',
    false
  );
  await battle();
  expect([own.currentBP, other.currentBP]).toEqual([5000, 5000]);
  expect(card.remain).toBe(4);
  await endTurn();
  expect(other.currentBP).toBe(6000);
});

test('邪を映す水鏡は攻撃側の手札が2枚以上で攻撃側が選んだ1枚を捨てる', async () => {
  const { opponent, other, card, autoResponder, resolve } = setupIntercept(
    '2-2-142',
    '1-0-036',
    '1-0-009',
    false
  );
  const discard = createUnit(opponent, '1-1-002');
  opponent.hand.push(createUnit(opponent));
  await resolve('attack', opponent, other);
  expect(card.remain).toBe(5);
  opponent.hand.push(discard);
  autoResponder.setHandler('card', () => [discard.id]);
  await resolve('attack', opponent, other);
  expect(opponent.trash).toContain(discard);
  expect(card.remain).toBe(4);
});

for (const ownTurn of [false, true]) {
  test(
    '逢魔が時は相手ターンの紫属性の破壊で紫のインターセプトだけを回収する 自ターン=' + ownTurn,
    async () => {
      const { core, owner, own, other, card } = setupIntercept(
        'PR-161',
        '2-0-025',
        '1-0-009',
        ownTurn
      );
      const purple = new Intercept(owner, '2-0-365');
      owner.trash.push(purple, new Intercept(owner, '1-3-129'), createUnit(owner, '2-0-025'));
      const stack = new Stack({ type: '_messageReceived', source: other, core });
      Effect.break(stack, other, own);
      await stack.resolve(core);
      expect(owner.hand).toEqual(ownTurn ? [] : [purple]);
      expect(card.remain).toBe(ownTurn ? 5 : 4);
    }
  );
}

test('レベルアブソーバーは自分のターン終了時に味方も選べる', async () => {
  const { own, other, opponent, card, resolve, endTurn, autoResponder } = setupIntercept(
    '1-3-242',
    '1-0-009',
    '1-1-002'
  );
  own.lv = 2;
  autoResponder.setHandler('unit', () => [own.id]);
  await resolve('turnEnd', opponent);
  expect(card.remain).toBe(5);
  await endTurn();
  expect([own.lv, other.lv]).toEqual([1, 1]);
  expect(card.remain).toBe(4);
});

test('グロウウィルスは相手だけをレベルアップする', async () => {
  const { own, other, card, endTurn } = setupIntercept('1-3-243', '1-0-009', '1-1-002');
  await endTurn();
  expect([own.lv, other.lv]).toEqual([1, 2]);
  expect(card.remain).toBe(4);
});

test('知識の湖は捨札5枚から重複なく4枚をデッキ、1枚を手札へ戻す', async () => {
  const { owner, card, endTurn } = setupIntercept('2-1-046', '1-0-036', '1-0-009');
  while (owner.trash.length < 4) owner.trash.push(createUnit(owner));
  await endTurn();
  expect(card.remain).toBe(5);
  owner.trash.push(createUnit(owner));
  await endTurn();
  expect([owner.deck.length, owner.hand.length, owner.trash.length]).toEqual([4, 1, 0]);
  expect(new Set([...owner.deck, ...owner.hand]).size).toBe(5);
  expect(card.remain).toBe(4);
});

test('カプセルBOXは手札が足りない時は発動せず選んだ2枚を捨てて2枚引く', async () => {
  const { owner, card, resolve, autoResponder } = setupIntercept('1-4-047', '1-0-009', '1-1-002');
  const keep = createUnit(owner);
  owner.hand.push(keep);
  await resolve('turnStart', owner);
  expect(card.remain).toBe(5);
  const discard = [createUnit(owner), createUnit(owner)];
  const draw = [createUnit(owner, '1-1-002'), createUnit(owner, '1-0-009')];
  owner.hand.push(...discard);
  owner.deck.push(...draw);
  autoResponder.setHandler('card', () => discard.map(item => item.id));
  await resolve('turnStart', owner);
  expect(owner.hand).toEqual([keep, ...draw]);
  expect(owner.trash).toEqual(discard);
  expect(card.remain).toBe(4);
});
