import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Intercept, Evolve } = await import('@/package/core/class/card');

prepareInterceptTests();

test('小さき命は加護のない敵1体だけの基本BPを下げ攻撃禁止を与える', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    'PR-146',
    '1-3-030',
    '1-0-009'
  );
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: opponent, core }),
    other,
    other,
    '加護'
  );
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const target = createUnit(opponent, '1-1-002');
  opponent.field.push(target);
  await resolve('drive', owner, own);
  expect(target.bp).toBe(4000);
  expect(target.hasKeyword('攻撃禁止')).toBe(true);
  expect(other.bp).toBe(6000);
});

test('呪いの贈り物はオーバークロックで行動権を回復させずLv3にし、両者に援軍を適用', async () => {
  const { owner, opponent, own, other, resolve } = setupIntercept('2-0-057', '1-0-036', '1-0-009');
  other.active = false;
  for (const player of [owner, opponent])
    player.deck.push(createUnit(player), new Intercept(player, '1-0-074'));
  await resolve('drive', owner, own);
  expect(other.lv).toBe(3);
  expect(other.active).toBe(false);
  for (const player of [owner, opponent]) expect(player.hand[0]?.catalogId).toBe('1-0-074');
});

test('コード：エニグマは味方の黄がいれば全員に呪縛を、味方だけに不屈を与える', async () => {
  const { owner, own, other, resolve } = setupIntercept('2-3-239', '1-3-030', '1-1-075');
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  const yellow = createUnit(owner, '1-1-075');
  owner.field.push(yellow);
  await resolve('drive', owner, yellow);
  for (const unit of [own, other, yellow]) {
    expect(unit.active).toBe(false);
    expect(unit.hasKeyword('呪縛')).toBe(true);
    expect(unit.hasKeyword('不屈')).toBe(unit !== other);
  }
});

test('天啓の幻光は選んだ味方に加護を与え、登場個体も含めた味方全体に神託を与える', async () => {
  const { owner, own, resolve } = setupIntercept('2-3-038', '1-1-075', '1-0-009');
  const entered = createUnit(owner, '1-3-030');
  owner.field.push(entered);
  await resolve('drive', owner, entered);
  expect(own.hasKeyword('加護')).toBe(true);
  expect(entered.hasKeyword('加護')).toBe(false);
  for (const unit of owner.field) expect(unit.hasKeyword('神託')).toBe(true);
});

test('ブリッツ・クリークは行動済みの敵だけを数えて引く', async () => {
  const { owner, own, opponent, other, resolve } = setupIntercept('2-0-350', '1-1-075', '1-0-009');
  owner.deck.push(createUnit(owner), createUnit(owner), createUnit(owner));
  await resolve('drive', owner, own);
  expect(owner.trigger).toHaveLength(1);
  other.active = false;
  const second = createUnit(opponent, '1-1-002');
  second.active = false;
  opponent.field.push(second, createUnit(opponent, '1-0-009'));
  await resolve('drive', owner, own);
  expect(owner.hand).toHaveLength(2);
});

test('魔光結集は相手のCPを変えず同じ量だけ増やす', async () => {
  const { owner, own, opponent, resolve } = setupIntercept('1-4-124', '1-0-009', '1-0-009');
  opponent.cp.current = 3;
  await resolve('drive', owner, own);
  expect([owner.cp.current, opponent.cp.current]).toEqual([3, 3]);
});

test('養分補給の2回目は最初の対象が残れば再選択でき、破壊された場合は次の味方を選ぶ', async () => {
  for (const lethal of [true, false]) {
    const { owner, own, resolve } = setupIntercept(
      '1-3-265',
      lethal ? '1-1-073' : '1-1-002',
      '1-0-009'
    );
    const entered = createUnit(owner, '1-3-030');
    owner.field.push(entered);
    await resolve('drive', owner, entered);
    expect(owner.trash.includes(own)).toBe(lethal);
    expect(entered.bp).toBe(lethal ? 8000 : 5000);
    if (!lethal) expect(own.bp).toBe(6000);
  }
});

test('原子収束砲は敵全体を弱体化してCPを増やし、方向性の違いは敵3体から発動', async () => {
  for (const id of ['1-3-068', '1-3-240']) {
    const { owner, opponent, own, resolve } = setupIntercept(id, '1-3-030', '1-0-009');
    opponent.field.push(createUnit(opponent, '1-0-009'));
    if (id === '1-3-240') {
      await resolve('drive', owner, own);
      expect(owner.trigger).toHaveLength(1);
    }
    opponent.field.push(createUnit(opponent, '1-0-009'));
    await resolve('drive', owner, own);
    expect(owner.cp.current).toBe(id === '1-3-068' ? 2 : 0);
    for (const unit of opponent.field) expect(unit.bp).toBe(id === '1-3-068' ? 4000 : 5000);
  }
});

test('複製の技法は複数種族の片方だけ一致する進化ユニットも対象にする', async () => {
  const { owner, own, resolve } = setupIntercept('1-2-134', '1-1-073', '1-0-009');
  const evolve = new Evolve(owner, '1-0-012');
  owner.deck.push(createUnit(owner, '1-0-009'), evolve);
  await resolve('drive', owner, own);
  expect(owner.hand).toEqual([evolve]);
});

test('表裏の泉は両軍1体ずつを行動済みにして呪縛を与える', async () => {
  const { owner, own, other, resolve } = setupIntercept('1-4-059', '1-1-075', '1-0-009');
  await resolve('drive', owner, own);
  for (const unit of [own, other]) {
    expect(unit.active).toBe(false);
    expect(unit.hasKeyword('呪縛')).toBe(true);
  }
});

test('夢は大きくはコスト6以上を対象に空き枠まで加える', async () => {
  const { owner, own, resolve } = setupIntercept('2-0-362', '1-3-030', '1-0-009');
  for (let i = 0; i < 6; i++) owner.hand.push(createUnit(owner));
  owner.deck.push(
    createUnit(owner, '1-2-010'),
    createUnit(owner, '1-3-215'),
    createUnit(owner, '1-2-006')
  );
  await resolve('drive', owner, own);
  expect(owner.hand).toHaveLength(7);
  expect(owner.hand[6]?.catalog.cost).toBeGreaterThanOrEqual(6);
  expect(owner.deck).toHaveLength(2);
});
