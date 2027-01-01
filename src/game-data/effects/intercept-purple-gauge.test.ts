import { expect, test } from 'bun:test';
import type { KeywordEffect } from '@/submodule/suit/types';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Intercept } = await import('@/package/core/class/card');

prepareInterceptTests();

const colors: [string, KeywordEffect[]][] = [
  ['1-0-009', ['秩序の盾']],
  ['1-1-075', ['固着', '無我の境地']],
  ['1-0-036', ['沈黙']],
  ['1-3-030', ['貫通', '不屈']],
  ['2-0-031', ['撤退禁止']],
];
for (const [id, keywords] of colors) {
  test(
    'びっくりクッキングは登場した敵の属性に応じて選択した味方に' + keywords.join('と') + 'を与える',
    async () => {
      const { owner, own, other, opponent, autoResponder, resolve } = setupIntercept(
        '1-4-050',
        '1-0-009',
        id,
        false
      );
      owner.deck.push(createUnit(owner));
      opponent.purple = 2;
      autoResponder.setHandler('unit', () => [own.id]);
      await resolve('drive', opponent, other);
      for (const keyword of keywords) expect(own.hasKeyword(keyword)).toBe(true);
      expect([owner.hand.length, owner.cp.current]).toEqual([1, 2]);
      expect(opponent.purple).toBe(id === '2-0-031' ? 1 : 2);
    }
  );
}

test('いにしえの錬金術は同数では発動せず、敵が多い自ターン開始に1枚引き紫を2増やす', async () => {
  const { owner, opponent, resolve } = setupIntercept('2-0-070', '2-0-031', '1-0-009');
  owner.deck.push(createUnit(owner));
  await resolve('turnStart', owner);
  expect(owner.trigger).toHaveLength(1);
  opponent.field.push(createUnit(opponent));
  await resolve('turnStart', owner);
  expect([owner.purple, owner.hand.length]).toEqual([2, 1]);
});

test('縄張り争いは登場した敵の2種族のいずれかを持つ両軍を破壊し紫を3消費する', async () => {
  const { owner, opponent, other, resolve } = setupIntercept('PR-214', '2-0-031', '2-0-028', false);
  const machine = createUnit(owner, '1-0-009');
  owner.field.push(machine);
  opponent.field.push(createUnit(opponent, '1-0-001'));
  owner.purple = 2;
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  owner.purple = 4;
  await resolve('drive', opponent, other);
  expect(owner.field).toEqual([machine]);
  expect(opponent.field).toHaveLength(0);
  expect(owner.purple).toBe(1);
});

test('紫黒の追跡者は紫属性だけ行動制限を解除し紫を1消費する', async () => {
  const { core, owner } = setupIntercept('2-1-149', '2-0-031', '1-0-009');
  owner.purple = 1;
  await core.drive(owner, createUnit(owner, '1-1-002'));
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(owner, '2-0-031');
  await core.drive(owner, unit);
  expect(unit.hasKeyword('行動制限')).toBe(false);
  expect(owner.purple).toBe(0);
});

test('仮面舞踏会は味方の紫属性だけを数える', async () => {
  const { owner, own, resolve } = setupIntercept('PR-148', '2-0-031', '2-0-031');
  owner.field.push(createUnit(owner, '2-0-031'), createUnit(owner, '1-0-009'));
  owner.purple = 0;
  await resolve('drive', owner, own);
  expect(owner.purple).toBe(2);
});

test('輝ける明星はライフ3以下で紫を増やし上限5を超えない', async () => {
  const { owner, own, resolve } = setupIntercept('2-0-150', '2-0-031', '1-0-009');
  owner.purple = 3;
  owner.life.current = 4;
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  owner.life.current = 3;
  await resolve('drive', owner, own);
  expect(owner.purple).toBe(5);
});

test('思い出写真館は捨札のインターセプトだけを選び、手札に移してからレベルを上げる', async () => {
  const { owner, own, resolve, autoResponder } = setupIntercept('PR-225', '2-0-031', '1-0-009');
  owner.purple = 1;
  owner.trash.push(createUnit(owner));
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const target = new Intercept(owner, '1-3-128');
  owner.trash.push(target);
  autoResponder.setHandler('card', (_, payload) => payload.choices?.items?.map(item => item.id));
  await resolve('drive', owner, own);
  expect(owner.hand).toEqual([target]);
  expect(target.lv).toBe(2);
  expect(owner.purple).toBe(0);
});

for (const tie of [true, false]) {
  test('異端審問は両軍の属性を数えて最多の属性を残す 同数首位=' + tie, async () => {
    const { owner, own, opponent, other, resolve } = setupIntercept(
      '2-1-059',
      '2-0-031',
      '1-0-009'
    );
    const yellow = createUnit(owner, '1-1-075');
    owner.field.push(yellow);
    opponent.field.push(createUnit(opponent, '2-0-031'));
    if (tie) owner.field.push(createUnit(owner, '1-1-002'));
    owner.purple = 5;
    await resolve('drive', owner, own);
    expect(owner.field).not.toContain(yellow);
    expect(owner.field).toContain(own);
    expect(opponent.field.includes(other)).toBe(tie);
    expect(owner.purple).toBe(1);
  });
}

test('大好物は登場時に相手の紫がある時だけ1奪って自分の紫を2増やす', async () => {
  const { owner, own, opponent, resolve } = setupIntercept('2-1-055', '2-0-031', '1-0-009');
  opponent.purple = 0;
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  opponent.purple = 1;
  await resolve('drive', owner, own);
  expect([owner.purple, opponent.purple]).toEqual([2, 0]);
});
test('大好物のターン開始時の援軍は紫に関わらずインターセプトを引く', async () => {
  const { owner, resolve } = setupIntercept('2-1-055', '2-0-031', '1-0-009');
  const next = new Intercept(owner, '1-3-128');
  owner.deck.push(createUnit(owner), next);
  await resolve('turnStart', owner);
  expect(owner.hand).toEqual([next]);
});

test('忘れられた古城はライフ2以下で全消費前の紫を双方に加算し上限で止める', async () => {
  const { owner, other, opponent, resolve } = setupIntercept(
    '2-3-047',
    '2-0-031',
    '1-0-009',
    false
  );
  owner.purple = 4;
  owner.life.current = 3;
  opponent.life.current = 7;
  await resolve('playerAttack', other, owner);
  expect(owner.trigger).toHaveLength(1);
  owner.life.current = 2;
  await resolve('playerAttack', other, owner);
  expect([owner.life.current, opponent.life.current, owner.purple]).toEqual([6, 8, 0]);
});

test('ルナティックドーンは紫5で自軍全消滅、手札とトリガーを全破壊した後にCPと手札を補充する', async () => {
  const { owner, own, opponent, resolve } = setupIntercept('2-2-149', '2-0-031', '1-0-009');
  owner.field.push(createUnit(owner, '1-0-009'));
  const hand = createUnit(owner, '1-1-002');
  const trigger = createUnit(owner, '1-0-009');
  owner.hand.push(hand, createUnit(owner));
  owner.trigger.push(trigger);
  while (owner.deck.length < 6) owner.deck.push(createUnit(owner, '1-0-001'));
  owner.purple = 4;
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(2);
  owner.purple = 5;
  await resolve('drive', owner, own);
  expect(owner.delete).toHaveLength(2);
  expect(opponent.field).toHaveLength(1);
  expect(owner.trash).toContain(hand);
  expect(owner.trash).toContain(trigger);
  expect(owner.trigger).toHaveLength(0);
  expect([owner.cp.current, owner.hand.length, owner.deck.length, owner.purple]).toEqual([
    3, 5, 1, 0,
  ]);
});
