import { expect, test } from 'bun:test';
import { prepareInterceptTests, setupIntercept } from './testing/intercept';

const { createUnit } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');

prepareInterceptTests();

test('森の演奏会は敵全体をターン中だけ攻撃禁止にし、自由への先導者は双方のCPを増やす', async () => {
  for (const id of ['2-2-054', 'PR-230']) {
    const { owner, opponent, other, own, resolve, endTurn } = setupIntercept(
      id,
      '1-3-030',
      '1-0-009',
      false
    );
    opponent.field.push(createUnit(opponent, '1-0-009'));
    opponent.cp.current = 0;
    owner.deck.push(createUnit(owner));
    await resolve('drive', owner, own);
    expect(owner.trigger).toHaveLength(1);
    await resolve('drive', opponent, other);
    expect(owner.hand).toHaveLength(1);
    if (id === 'PR-230') expect([owner.cp.current, opponent.cp.current]).toEqual([2, 1]);
    else {
      for (const unit of opponent.field) expect(unit.hasKeyword('攻撃禁止')).toBe(true);
      await endTurn();
      for (const unit of opponent.field) expect(unit.hasKeyword('攻撃禁止')).toBe(false);
    }
  }
});

for (const id of ['1-2-090', '1-2-085', '1-2-079']) {
  test(id + ' は敵3体で見送り4体で全体効果を適用する', async () => {
    const { owner, opponent, other, own, resolve } = setupIntercept(
      id,
      id === '1-2-090' ? '1-0-036' : id === '1-2-085' ? '1-1-075' : '1-0-009',
      '1-0-009',
      false
    );
    owner.joker.gauge = 10;
    opponent.field.push(createUnit(opponent, '1-0-009'), createUnit(opponent, '1-0-009'));
    await resolve('drive', opponent, other);
    expect(owner.trigger).toHaveLength(1);
    opponent.field.push(createUnit(opponent, '1-0-009'));
    await resolve('drive', opponent, other);
    expect(owner.trigger).toHaveLength(0);
    switch (id) {
      case '1-2-090':
        expect(opponent.trash).toHaveLength(4);
        expect(owner.trash).toContain(own);
        expect(owner.life.current).toBe(7);
        expect(owner.joker.gauge).toBe(10);
        break;
      case '1-2-085':
        expect(opponent.field.every(unit => !unit.active)).toBe(true);
        expect(own.active).toBe(true);
        break;
      case '1-2-079':
        expect(opponent.field.map(unit => unit.currentBP)).toEqual([3000, 3000, 3000, 3000]);
        expect(own.currentBP).toBe(6000);
        break;
    }
  });
}

test('人造細菌は登場した敵のいずれかの種族を持つ相手だけを1回弱体化する', async () => {
  const { opponent, other, resolve } = setupIntercept('2-1-146', '1-3-030', '1-2-106', false);
  opponent.field.push(
    createUnit(opponent, '1-0-007'),
    createUnit(opponent, '1-1-075'),
    createUnit(opponent, '1-1-002')
  );
  await resolve('drive', opponent, other);
  // テューポーンは自身の登場時効果で先にLv2（基本BP7000）になる。
  expect(other.lv).toBe(2);
  expect(opponent.field.map(unit => unit.bp)).toEqual([4000, 4000, 1000, 5000]);
});

test('救出劇は呪縛を解除した味方だけの行動権を回復する', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    '2-2-138',
    '1-1-075',
    '1-0-009',
    false
  );
  const second = createUnit(owner, '1-3-030');
  owner.field.push(second);
  own.active = false;
  second.active = false;
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  Effect.keyword(
    new Stack({ type: '_messageReceived', source: opponent, core }),
    other,
    own,
    '呪縛'
  );
  await resolve('drive', opponent, other);
  expect(own.hasKeyword('呪縛')).toBe(false);
  expect(own.active).toBe(true);
  expect(second.active).toBe(false);
});

test('裏切りの刃は敵が2体以上で登場個体の現在BP分をランダムな敵1体に与える', async () => {
  const { core, owner, own, opponent, other, resolve } = setupIntercept(
    '1-4-044',
    '1-0-009',
    '1-0-009',
    false
  );
  await resolve('drive', opponent, other);
  expect(owner.trigger).toHaveLength(1);
  Effect.damage(new Stack({ type: '_messageReceived', source: owner, core }), own, other, 4000);
  opponent.field.push(createUnit(opponent, '1-0-009'));
  await resolve('drive', opponent, other);
  expect(opponent.field.reduce((sum, unit) => sum + unit.currentBP, 0)).toBe(6000);
});

test('カメレオンアーマーは基本BPを敵の現在BPに揃え、野生のカンはコストを参照する', async () => {
  for (const id of ['PR-115', '2-1-145']) {
    for (const bp of [4000, 6000]) {
      const { core, owner, own, opponent, other, resolve } = setupIntercept(
        id,
        '1-3-030',
        '1-0-009',
        false
      );
      const stack = new Stack({ type: '_messageReceived', source: owner, core });
      Effect.modifyBP(stack, own, own, 1500, { event: 'turnEnd', count: 1 });
      Effect.modifyBP(stack, own, other, bp - 6000, { event: 'turnEnd', count: 1 });
      await resolve('drive', opponent, other);
      expect(own.bp).toBe(id === 'PR-115' ? bp : 8000);
      expect(own.currentBP).toBe(own.bp + 1500);
    }
  }
});

test('不意打ちは登場した敵を数に含めてダメージ対象から除く', async () => {
  const { own, opponent, other, resolve } = setupIntercept('2-0-226', '1-0-009', '1-0-009', false);
  const second = createUnit(opponent, '1-1-002');
  opponent.field.push(second);
  await resolve('drive', opponent, other);
  expect([own.currentBP, other.currentBP, second.currentBP]).toEqual([4000, 6000, 3000]);
});

test('実りの収穫は敵2体で両軍を強化し、ダストデビルは両軍のコスト2以下だけを弱体化する', async () => {
  for (const id of ['1-3-244', '2-2-052']) {
    const { owner, own, opponent, other, resolve } = setupIntercept(
      id,
      '1-3-030',
      '1-0-009',
      false
    );
    if (id === '1-3-244') {
      await resolve('drive', opponent, other);
      expect(owner.trigger).toHaveLength(1);
    }
    const second = createUnit(opponent, '1-1-002');
    opponent.field.push(second);
    await resolve('drive', opponent, other);
    expect([own.bp, other.bp, second.bp]).toEqual(
      id === '1-3-244' ? [7000, 8000, 7000] : [2000, 6000, 2000]
    );
  }
});
