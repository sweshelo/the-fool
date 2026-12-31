import { expect, test } from 'bun:test';
import { prepareInterceptTests } from '@/game-data/effects/testing/intercept';
const { createTestContext, createUnit } = await import('../testing');
prepareInterceptTests();
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('../class/stack');
const { block } = await import('./battle');

function setup() {
  const { core, autoResponder } = createTestContext();
  const owner = core.getTurnPlayer();
  const attacker = createUnit(owner, '1-0-009');
  const normal = createUnit(owner.opponent, '1-1-002');
  const forced = createUnit(owner.opponent, '1-0-009');
  owner.field.push(attacker);
  owner.opponent.field.push(normal, forced);
  const stack = new Stack({ core, type: 'attack', source: owner, target: attacker });
  const choose = () => block(core, attacker);
  return { autoResponder, attacker, normal, forced, stack, choose };
}

for (const input of ['空', '対象外', '不明'])
  test('強制防御を省略できない ' + input, async () => {
    const { autoResponder, attacker, normal, forced, stack, choose } = setup();
    Effect.keyword(stack, attacker, forced, '強制防御');
    autoResponder.setHandler('block', () =>
      input === '空' ? [] : [input === '対象外' ? normal.id : 'invalid']
    );
    expect(await choose()).toBe(forced);
  });

test('複数の強制防御から指定した個体を選べる', async () => {
  const { autoResponder, attacker, normal, forced, stack, choose } = setup();
  for (const unit of [normal, forced]) Effect.keyword(stack, attacker, unit, '強制防御');
  autoResponder.setHandler('block', () => [forced.id]);
  expect(await choose()).toBe(forced);
});

for (const reason of ['行動済み', '防御禁止', '次元干渉', '離脱予定'])
  test(reason + 'の強制防御は候補に含めず、通常の防御は任意', async () => {
    const { autoResponder, attacker, normal, forced, stack, choose } = setup();
    Effect.keyword(stack, attacker, forced, '強制防御');
    switch (reason) {
      case '行動済み':
        forced.active = false;
        break;
      case '防御禁止':
        Effect.keyword(stack, attacker, forced, '防御禁止');
        break;
      case '次元干渉':
        Effect.keyword(stack, attacker, attacker, '次元干渉', {
          condition: (_, unit) => unit === forced,
        });
        break;
      case '離脱予定':
        forced.leaving = { destination: 'trash', stackId: stack.id };
        break;
    }
    expect(await choose()).toBeUndefined();
    autoResponder.setHandler('block', () => [forced.id]);
    expect(await choose()).toBeUndefined();
    autoResponder.setHandler('block', () => [normal.id]);
    expect(await choose()).toBe(normal);
  });
