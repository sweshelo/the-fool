import { expect, test } from 'bun:test';
import { prepareInterceptTests } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Effect } = await import('@/game-data/effects');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 2).map(item => item.id)
  );
  const owner = core.getTurnPlayer();
  const opponent = owner.opponent;
  const resolve = (
    type: InstanceType<typeof Stack>['type'],
    source: InstanceType<typeof Stack>['source'],
    target?: InstanceType<typeof Stack>['target']
  ) => new Stack({ type, source, target, core }).resolve(core);
  return { core, owner, opponent, autoResponder, resolve };
}

for (const [id, event] of new Map([
  ['1-0-030', 'overclock'],
  ['1-0-036', 'playerAttack'],
  ['1-0-111', 'attack'],
])) {
  test(id + ' は自身の誘発時にレベル2以上の敵だけを破壊する', async () => {
    const { owner, opponent, resolve } = setup();
    const self = createUnit(owner, id),
      low = createUnit(opponent, '1-0-009'),
      high = createUnit(opponent, '1-0-009');
    owner.field.push(self);
    opponent.field.push(low, high);
    high.lv = 2;
    switch (event) {
      case 'overclock':
        self.lv = 3;
        await resolve('overclock', owner, self);
        break;
      case 'playerAttack':
        await resolve('playerAttack', self, opponent);
        break;
      case 'attack':
        await resolve('attack', owner, self);
        break;
    }
    expect(opponent.field).toEqual([low]);
    expect(opponent.trash).toContain(high);
  });
}
test('中忍月影は攻撃成功時、ユーベル・ヘルメスは破壊時に1枚ずつ捨てさせる', async () => {
  const { core, owner, opponent, resolve } = setup();
  const ninja = createUnit(owner, '1-0-032'),
    hermes = createUnit(owner, '1-0-037');
  owner.field.push(ninja);
  opponent.hand.push(createUnit(opponent), createUnit(opponent));
  const bp = hermes.bp;
  core.room.rule.joker.suicide = false;
  await core.drive(owner, hermes);
  expect(hermes.bp).toBe(bp + 5000);
  expect(owner.life.current).toBe(owner.life.max - 1);
  expect(owner.joker.gauge).toBe(0);
  await resolve('playerAttack', ninja, opponent);
  expect(opponent.hand).toHaveLength(1);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.break(stack, ninja, hermes);
  await stack.resolve(core);
  expect(opponent.hand).toHaveLength(0);
});
test('ヴァイパーは捨札のユニットだけ回収し、メガジョーは自身を含む4色で強化', async () => {
  const { core, owner } = setup();
  const unit = createUnit(owner),
    other = new Trigger(owner, '1-1-089');
  owner.trash.push(other, unit);
  await core.drive(owner, createUnit(owner, '1-0-033'));
  expect(owner.hand).toEqual([unit]);
  expect(owner.trash).toEqual([other]);
  const shark = createUnit(owner, '1-0-038'),
    bp = shark.bp;
  owner.field.push(createUnit(owner), createUnit(owner, '1-0-014'), createUnit(owner, '1-0-045'));
  await core.drive(owner, shark);
  expect(shark.bp).toBe(bp + 4000);
});
for (const count of [1, 2])
  test('フォクスコマンドーは手札' + count + '枚で2枚の交換可否を判定する', async () => {
    const { owner, resolve } = setup();
    const self = createUnit(owner, '1-0-041');
    owner.field.push(self);
    self.lv = 3;
    owner.hand.push(...Array.from({ length: count }, () => createUnit(owner)));
    owner.deck.push(createUnit(owner), createUnit(owner));
    await resolve('overclock', owner, self);
    expect(owner.trash.length).toBe(count === 2 ? 2 : 0);
    expect(owner.deck.length).toBe(count === 2 ? 0 : 2);
  });
test('ケロール・キッドとバルバトスの基本BP低下はターン終了後も残る', async () => {
  const { core, owner, opponent, resolve } = setup();
  const frog = createUnit(owner, '1-0-042'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(frog);
  opponent.field.push(enemy);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.modifyBP(stack, enemy, enemy, 5000, { isBaseBP: true });
  const before = enemy.bp;
  frog.lv = 3;
  await resolve('overclock', owner, frog);
  expect(enemy.bp).toBe(before - 3000);
  await core.drive(owner, createUnit(owner, '1-0-051'));
  await resolve('turnEnd', owner);
  expect(enemy.bp).toBe(before - 7000);
});
test('リーフィアとバブレスウルフィンは一時強化、クマティーナと鬼ブルは基本BP強化', async () => {
  const { core, owner, opponent, resolve } = setup();
  const leaf = createUnit(owner, '1-0-045'),
    wolf = createUnit(owner, '1-0-046'),
    bear = createUnit(owner, '1-0-115'),
    bull = createUnit(owner, '1-0-050'),
    enemy = createUnit(opponent, '1-0-009');
  const bearBP = bear.bp,
    bullBP = bull.bp;
  opponent.field.push(enemy);
  owner.field.push(leaf, bear, bull);
  await core.drive(owner, wolf);
  expect(wolf.hasKeyword('貫通')).toBe(true);
  await resolve('block', enemy, leaf);
  await resolve('block', enemy, bear);
  await resolve('attack', owner, bull);
  await resolve('battle', enemy, wolf);
  expect(leaf.currentBP).toBe(leaf.bp + 2000);
  expect(wolf.currentBP).toBe(wolf.bp + 1000);
  await resolve('turnEnd', owner);
  expect(leaf.currentBP).toBe(leaf.bp);
  expect(wolf.currentBP).toBe(wolf.bp);
  expect(bear.bp).toBe(bearBP + 1000);
  expect(bull.bp).toBe(bullBP + 1000);
});
test('ジャンヌダルクは不足ライフを参照し、ポメの富士は同値では発動しない', async () => {
  const { core, owner, opponent, resolve } = setup();
  const jeanne = createUnit(owner, '1-0-049'),
    pome = createUnit(owner, '1-0-113'),
    enemy = createUnit(opponent, '1-0-113');
  const bp = jeanne.bp;
  owner.life.current -= 2;
  await core.drive(owner, jeanne);
  expect(jeanne.bp).toBe(bp + 4000);
  expect(jeanne.hasKeyword('不屈')).toBe(true);
  owner.field.push(pome);
  opponent.field.push(enemy);
  await resolve('battle', pome, enemy);
  expect(pome.currentBP).toBe(pome.bp);
  enemy.lv = 2;
  enemy.initBP();
  await resolve('battle', enemy, pome);
  expect(pome.currentBP).toBe(pome.bp + 5000);
});
test('ダルタニャンとユキ・ダルマンのドロー、Ｓ・レックスの7枚補充は各契機だけ', async () => {
  const { core, owner, opponent, resolve } = setup();
  const cat = createUnit(owner, '1-0-047'),
    rex = createUnit(owner, '1-0-116');
  owner.cp.current = 0;
  owner.deck.push(...Array.from({ length: 9 }, () => createUnit(owner)));
  await core.drive(owner, cat);
  expect(owner.cp.current).toBe(2);
  await resolve('attack', owner, cat);
  expect(owner.hand).toHaveLength(1);
  owner.field.push(createUnit(owner, '1-0-109'));
  await resolve('turnEnd', opponent);
  expect(owner.hand).toHaveLength(1);
  await resolve('turnEnd', owner);
  expect(owner.hand).toHaveLength(2);
  await core.drive(owner, rex);
  expect(rex.hasKeyword('固着')).toBe(true);
  await resolve('turnStart', opponent);
  expect(owner.hand).toHaveLength(2);
  await resolve('turnStart', owner);
  expect(owner.hand).toHaveLength(7);
});
