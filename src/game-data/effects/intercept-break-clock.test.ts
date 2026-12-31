import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

for (const id of ['1-4-263', 'PR-122']) {
  test(id + ' は戦闘で破壊された味方と実際に戦った相手だけを処理する', async () => {
    const { owner, own, core, other, opponent, autoResponder } = setupIntercept(
      id,
      '1-0-036',
      '1-0-007',
      false
    );
    const extra = createUnit(opponent, '1-1-002');
    opponent.field.unshift(extra);
    autoResponder.setAutoBlockFirst();
    await core.attack(other);
    expect(owner.field).toHaveLength(0);
    expect(opponent.field).toEqual([extra]);
    const destination = id === '1-4-263' ? 'hand' : 'trash';
    expect(owner[destination]).toContain(own);
    expect(opponent[destination]).toContain(other);
  });
  test(id + ' は効果破壊には反応しない', async () => {
    const { owner, own, core, other } = setupIntercept(id, '1-0-036', '1-0-007', false);
    const stack = new Stack({ type: '_messageReceived', source: other, core });
    Effect.break(stack, other, own);
    await stack.resolve(core);
    expect(owner.trigger).toHaveLength(1);
  });
}

test('脱出装置は相討ちでも両者の移動先を手札にする', async () => {
  const { owner, own, core, other, opponent, autoResponder } = setupIntercept(
    '1-4-263',
    '1-0-036',
    '1-0-009',
    false
  );
  autoResponder.setAutoBlockFirst();
  await core.attack(other);
  expect(owner.hand).toContain(own);
  expect(opponent.hand).toContain(other);
});

test('バックドラフトは赤の味方が破壊された時、場に残った敵味方に4000ダメージ', async () => {
  const { owner, own, core, other } = setupIntercept('PR-157', '1-0-009', '1-0-007');
  const blue = createUnit(owner, '1-0-036');
  const extra = createUnit(owner, '1-1-002');
  owner.field.push(blue, extra);
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.break(stack, other, blue);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(1);
  Effect.break(stack, other, own);
  await stack.resolve(core);
  expect([extra.currentBP, other.currentBP]).toEqual([1000, 3000]);
});

test('残留思念は離脱する味方を除外し、残った味方にターン終了時まで不滅を与える', async () => {
  const { owner, own, core, other, endTurn } = setupIntercept('2-0-355', '1-0-036', '1-0-007');
  const survivor = createUnit(owner, '1-0-009');
  owner.field.push(survivor);
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.break(stack, other, own);
  await stack.resolve(core);
  expect(survivor.hasKeyword('不滅')).toBe(true);
  await endTurn();
  expect(survivor.hasKeyword('不滅')).toBe(false);
});

test('デッドリバイバルは消滅に反応せず、味方の破壊で相手に1ダメージ', async () => {
  const { owner, own, core, other, opponent } = setupIntercept('1-3-261', '1-0-036', '1-0-007');
  const extra = createUnit(owner, '1-0-009');
  owner.field.push(extra);
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.delete(stack, other, extra);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(1);
  Effect.break(stack, other, own);
  await stack.resolve(core);
  expect(opponent.life.current).toBe(7);
});

for (const count of [2, 3]) {
  test('恨みの眼差しは相手の手札が' + count + '枚のときにレベル条件と併せて判定する', async () => {
    const { own, core, other, opponent } = setupIntercept('1-3-062', '1-0-036', '1-0-007');
    other.lv = 2;
    const low = createUnit(opponent, '1-1-002');
    opponent.field.push(low);
    while (opponent.hand.length < count) opponent.hand.push(createUnit(opponent));
    const stack = new Stack({ type: '_messageReceived', source: other, core });
    Effect.break(stack, other, own);
    await stack.resolve(core);
    expect(opponent.field).toEqual(count === 2 ? [low] : [other, low]);
  });
}

test('魔王の逆鱗は悪魔の破壊時に全ての敵をオーバーヒートさせ、ランダムな1体に倍のダメージを与える', async () => {
  const { owner, own, core, other, opponent } = setupIntercept('2-3-037', '1-1-073', '1-0-007');
  const extra = createUnit(owner, '1-0-009');
  owner.field.push(extra);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.break(stack, other, extra);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(1);
  Effect.break(stack, other, own);
  await stack.resolve(core);
  expect(opponent.field).toHaveLength(1);
  expect(opponent.field[0]?.hasKeyword('オーバーヒート')).toBe(true);
  expect(opponent.trash).toHaveLength(1);
});

test('ジャイアントスパークはLv2では反応せず、味方のOCで行動済の敵だけに7000ダメージ', async () => {
  const { owner, own, core, other, opponent } = setupIntercept('PR-172', '1-1-075', '1-0-007');
  other.active = false;
  const active = createUnit(opponent, '1-1-002');
  opponent.field.push(active);
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.clock(stack, other, own, 1);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(1);
  Effect.clock(stack, other, own, 1);
  await stack.resolve(core);
  expect(opponent.field).toEqual([active]);
});

test('黒炎浸蝕はクロックアップの発生源ではなく対象の所属を見る', async () => {
  const { owner, own, core, other, opponent } = setupIntercept('1-2-146', '1-0-036', '1-0-007');
  const stack = new Stack({ type: '_messageReceived', source: other, core });
  Effect.clock(stack, own, other, 1);
  await stack.resolve(core);
  expect(owner.trigger).toHaveLength(1);
  Effect.clock(stack, other, own, 1);
  await stack.resolve(core);
  expect(opponent.trash).toContain(other);
});

const causes: ('battle' | 'damage' | 'effect')[] = ['battle', 'damage', 'effect'];
for (const cause of causes) {
  test('ヴァルキリーの祈りは相手のターンの破壊原因を判別する ' + cause, async () => {
    const { own, core, other, opponent } = setupIntercept('2-1-043', '1-1-075', '1-0-007', false);
    const large = createUnit(opponent, '1-3-215');
    opponent.field.unshift(large);
    const stack = new Stack({ type: '_messageReceived', source: other, core });
    Effect.break(stack, other, own, cause);
    await stack.resolve(core);
    expect(opponent.field).toContain(large);
    expect(opponent.delete.includes(other)).toBe(cause !== 'battle');
  });
}

for (const ownTurn of [false, true]) {
  test('尊い犠牲は相手のターンだけ敵全体をレベルアップする 自ターン=' + ownTurn, async () => {
    const { own, core, other, opponent } = setupIntercept('PR-145', '1-0-036', '1-0-007', ownTurn);
    const second = createUnit(opponent, '1-1-002');
    second.lv = 2;
    opponent.field.push(second);
    const stack = new Stack({ type: '_messageReceived', source: other, core });
    Effect.break(stack, other, own);
    await stack.resolve(core);
    expect([other.lv, second.lv]).toEqual(ownTurn ? [1, 2] : [2, 3]);
  });
}

for (const count of [0, 6, 7]) {
  test(
    'はにわの洞窟は手札' + count + '枚から戦闘破壊された味方と同じカードを空き枠内で最大3枚加える',
    async () => {
      const { owner, own, core, other, autoResponder } = setupIntercept(
        '2-0-227',
        '1-1-075',
        '1-0-007',
        false
      );
      while (owner.hand.length < count) owner.hand.push(createUnit(owner, '1-1-002'));
      owner.deck.push(createUnit(owner, '1-1-002'));
      for (let i = 0; i < 4; i++) owner.deck.push(createUnit(owner, own.catalogId));
      autoResponder.setAutoBlockFirst();
      await core.attack(other);
      const amount = Math.min(7 - count, 3);
      expect(owner.hand.filter(card => card.catalogId === own.catalogId)).toHaveLength(amount);
      expect(owner.deck).toHaveLength(5 - amount);
      expect(owner.trigger).toHaveLength(count === 7 ? 1 : 0);
    }
  );
}
