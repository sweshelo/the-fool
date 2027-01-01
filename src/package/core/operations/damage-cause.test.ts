import { expect, test } from 'bun:test';
import { prepareInterceptTests } from '@/game-data/effects/testing/intercept';
const { createTestContext, createUnit } = await import('../testing');
prepareInterceptTests();
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('../class/stack');
const { postBattle } = await import('./battle');

function setup() {
  const { core } = createTestContext();
  const owner = core.getTurnPlayer();
  const attacker = createUnit(owner, '1-0-009');
  const blocker = createUnit(owner.opponent, '1-1-002');
  owner.field.push(attacker);
  owner.opponent.field.push(blocker);
  const stack = new Stack({ core, type: 'battle', source: attacker, target: blocker });
  return { core, stack, attacker, blocker };
}

const causes: ('battle' | 'effect')[] = ['battle', 'effect'];
for (const cause of causes) {
  for (const overheat of [false, true])
    test('ダメージの原因と実量が一致 ' + cause + ' オーバーヒート ' + overheat, () => {
      const { stack, attacker, blocker } = setup();
      if (overheat) Effect.keyword(stack, attacker, blocker, 'オーバーヒート');
      const before = blocker.currentBP;
      Effect.damage(stack, attacker, blocker, 1000, cause);
      const value = cause === 'effect' && overheat ? 2000 : 1000;
      expect(blocker.currentBP).toBe(before - value);
      expect(stack.children.find(child => child.type === 'damage')?.option).toEqual({
        type: 'damage',
        cause,
        value,
      });
      expect(blocker.delta.find(delta => delta.effect.type === 'damage')?.effect).toEqual({
        type: 'damage',
        cause,
        value,
      });
    });

  test('不滅で防いだダメージはイベントにも履歴にも残らない ' + cause, () => {
    const { stack, attacker, blocker } = setup();
    Effect.keyword(stack, attacker, blocker, '不滅');
    Effect.damage(stack, attacker, blocker, 1000, cause);
    expect(stack.children.some(child => child.type === 'damage')).toBe(false);
    expect(blocker.delta.some(delta => delta.effect.type === 'damage')).toBe(false);
  });
}

test('Lv3で勝利したユニットの戦闘ダメージはターン終了まで残る', async () => {
  const { core, attacker, blocker } = setup();
  attacker.lv = 3;
  const value = blocker.currentBP;
  const before = attacker.currentBP;
  await postBattle(core, attacker, blocker);
  expect(attacker.currentBP).toBe(before - value);
  expect(attacker.delta.find(delta => delta.effect.type === 'damage')?.effect).toEqual({
    type: 'damage',
    cause: 'battle',
    value,
  });
  await new Stack({ core, type: 'turnEnd', source: attacker.owner }).resolve(core);
  expect(attacker.currentBP).toBe(before);
});
