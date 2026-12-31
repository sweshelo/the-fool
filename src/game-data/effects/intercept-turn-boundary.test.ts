import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

test('充電期間と熱帯夜は相手のターン開始時だけ両軍に適用する', async () => {
  for (const id of ['2-2-044', '2-0-347']) {
    const { owner, opponent, own, other, resolve } = setupIntercept(
      id,
      id === '2-2-044' ? '1-1-075' : '1-0-009',
      '1-0-009',
      false
    );
    await resolve('turnStart', owner);
    expect(owner.trigger).toHaveLength(1);
    await resolve('turnStart', opponent);
    for (const unit of [own, other]) {
      if (id === '2-2-044') expect(unit.active).toBe(false);
      else expect(unit.currentBP).toBe(3000);
    }
  }
});

for (const lv of [1, 2, 3]) {
  test('アルカナブレイク Lv' + lv + ' は相手のゲージを減らし、Lv3でのみドローする', async () => {
    const { owner, opponent, card, resolve } = setupIntercept(
      '1-3-049',
      '1-0-009',
      '1-0-009',
      false
    );
    card.lv = lv;
    opponent.joker.gauge = 50;
    owner.deck.push(createUnit(owner));
    await resolve('turnStart', opponent);
    expect(opponent.joker.gauge).toBe(35 - lv * 5);
    expect(owner.hand).toHaveLength(lv === 3 ? 1 : 0);
  });
}

test('聖宮の大鏡は味方の行動権を回復し、加護を除いた敵だけを行動済みにする', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    'SP-042',
    '1-1-075',
    '1-0-009',
    false
  );
  own.active = false;
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: opponent, core }),
    other,
    other,
    '加護'
  );
  await resolve('turnStart', opponent);
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(opponent, '1-1-002');
  opponent.field.push(unit);
  await resolve('turnStart', opponent);
  expect(own.active).toBe(true);
  expect(other.active).toBe(true);
  expect(unit.active).toBe(false);
});

test('清めの衣と目覚める巨兵は相手ターン終了で解除する', async () => {
  for (const id of ['1-4-325', '1-4-069']) {
    const { opponent, own, resolve, endTurn } = setupIntercept(id, '1-3-030', '1-0-009', false);
    await resolve('turnStart', opponent);
    expect(own.currentBP).toBe(id === '1-4-069' ? 13000 : 5000);
    expect(own.hasKeyword('不滅')).toBe(id === '1-4-325');
    await endTurn();
    expect(own.currentBP).toBe(5000);
    expect(own.hasKeyword('不滅')).toBe(false);
  }
});

test('転換装置はコスト3までの敵を破壊し相手のCPを増やす', async () => {
  const { owner, opponent, other, resolve } = setupIntercept(
    '1-3-044',
    '1-1-002',
    '1-0-007',
    false
  );
  opponent.cp.current = 2;
  await resolve('turnStart', opponent);
  expect(owner.trigger).toHaveLength(1);
  const unit = createUnit(opponent, '1-0-009');
  opponent.field.push(unit);
  await resolve('turnStart', opponent);
  expect(opponent.field).toEqual([other]);
  expect(opponent.cp.current).toBe(4);
});

for (const hand of [6, 7]) {
  test('アルカナの墓標は相手の手札' + hand + '枚でゲージ減少とドローの条件を判定', async () => {
    const { opponent, resolve } = setupIntercept('1-4-046', '1-0-009', '1-0-009', false);
    opponent.joker.gauge = 35;
    for (let i = 0; i < hand; i++) opponent.hand.push(createUnit(opponent));
    opponent.deck.push(createUnit(opponent));
    await resolve('turnStart', opponent);
    expect(opponent.joker.gauge).toBe(hand === 6 ? 15 : 35);
    expect(opponent.hand).toHaveLength(7);
  });
}

test('トリックスターは自ターン終了で敵全体をオーバークロック、相手ターン終了で両軍のLv3を破壊', async () => {
  const first = setupIntercept('1-2-135', '1-1-002', '1-0-009');
  first.opponent.field.push(createUnit(first.opponent, '1-3-030'));
  await first.endTurn();
  for (const unit of first.opponent.field) expect(unit.overclocked).toBe(true);
  expect(first.own.lv).toBe(1);
  const second = setupIntercept('1-2-135', '1-1-002', '1-0-009', false);
  const low = createUnit(second.opponent, '1-3-030');
  second.opponent.field.push(low);
  second.own.lv = 3;
  second.other.lv = 3;
  await second.endTurn();
  expect(second.owner.field).toHaveLength(0);
  expect(second.opponent.field).toEqual([low]);
});

for (const life of [3, 4, 8]) {
  test('停滞の楽園は回復前のライフ' + life + 'で相手の回復を判定する', async () => {
    const { owner, opponent, resolve } = setupIntercept('PR-072', '1-1-075', '1-0-009', false);
    owner.life.current = life;
    opponent.life.current = 5;
    await resolve('turnStart', opponent);
    expect(owner.life.current).toBe(Math.min(8, life + 1));
    expect(opponent.life.current).toBe(life >= 4 ? 6 : 5);
  });
}

test('卒業は自ターン終了時に3体以上で味方全体を強化してから1体だけ消滅させる', async () => {
  const { owner, opponent, resolve, endTurn } = setupIntercept('1-4-042', '1-3-030', '1-0-009');
  owner.field.push(createUnit(owner, '1-3-030'));
  await endTurn();
  owner.field.push(createUnit(owner, '1-3-030'));
  await resolve('turnEnd', opponent);
  expect(owner.trigger).toHaveLength(1);
  await endTurn();
  expect(owner.delete).toHaveLength(1);
  expect(owner.field.map(unit => unit.bp)).toEqual([7000, 7000]);
});
