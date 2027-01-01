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

test('黒ずきんちゃんは双方に破棄させ、ケルピーは場のユニットと同名のカードだけを両デッキから消滅', async () => {
  const { owner, opponent, resolve } = setup();
  const hood = createUnit(owner, '1-1-013'),
    kelpie = createUnit(owner, '1-1-016'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(hood, kelpie);
  opponent.field.push(enemy);
  for (const player of [owner, opponent]) {
    player.hand.push(createUnit(player));
    player.deck.push(
      createUnit(player, '1-0-009'),
      createUnit(player, '1-1-013'),
      createUnit(player)
    );
  }
  await resolve('attack', owner, hood);
  expect(owner.hand).toHaveLength(0);
  expect(opponent.hand).toHaveLength(0);
  await resolve('playerAttack', kelpie, opponent);
  for (const player of [owner, opponent]) {
    expect(player.delete).toHaveLength(2);
    expect(player.deck.map(card => card.catalogId)).toEqual(['1-0-001']);
  }
});
test('ハントレス・ホワイトバニー・スチームバクは攻撃成功、勝利、相手ターン開始でそれぞれCP+1', async () => {
  const { owner, opponent, resolve } = setup();
  const self = createUnit(owner, '1-1-020'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(self, createUnit(owner, '1-1-055'), createUnit(owner, '1-1-084'));
  opponent.field.push(enemy);
  owner.cp.current = 0;
  await resolve('win', self, enemy);
  await resolve('turnStart', owner);
  expect(owner.cp.current).toBe(0);
  await resolve('win', enemy, self);
  expect(owner.cp.current).toBe(1);
  await resolve('playerAttack', self, opponent);
  expect(owner.cp.current).toBe(2);
  await resolve('turnStart', opponent);
  expect(owner.cp.current).toBe(3);
});
test('デモンズハンターは攻撃成功時に1枚破壊、リトルドラコはドラゴンだけを補充', async () => {
  const { core, owner, opponent, resolve } = setup();
  const hunter = createUnit(owner, '1-1-043'),
    dragon = createUnit(owner, '1-1-075');
  owner.field.push(hunter);
  owner.deck.push(createUnit(owner), dragon);
  opponent.trigger.push(new Trigger(opponent, '1-1-089'));
  await core.drive(owner, createUnit(owner, '1-1-071'));
  expect(owner.hand).toEqual([dragon]);
  await resolve('attack', owner, hunter);
  expect(opponent.trigger).toHaveLength(1);
  await resolve('playerAttack', hunter, opponent);
  expect(opponent.trigger).toHaveLength(0);
});
test('炎鬼イフリートは自身を含む侍2体で4000ダメージ', async () => {
  const { core, owner, opponent } = setup();
  owner.field.push(createUnit(owner, '1-1-073'));
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  await core.drive(owner, createUnit(owner, '1-1-074'));
  expect(enemy.currentBP).toBe(enemy.bp - 4000);
});
test('オデットとアルテミスは行動済のみをそれぞれ手札、消滅領域へ移す', async () => {
  const { core, owner, opponent, resolve } = setup();
  const a = createUnit(opponent, '1-0-009'),
    b = createUnit(opponent, '1-0-009'),
    c = createUnit(opponent, '1-0-009'),
    archer = createUnit(owner, '1-1-079');
  b.active = false;
  c.active = false;
  opponent.field.push(a, b, c);
  await core.drive(owner, createUnit(owner, '1-1-076'));
  expect(opponent.hand).toContain(b);
  await core.drive(owner, archer);
  expect(archer.hasKeyword('次元干渉')).toBe(true);
  await resolve('playerAttack', archer, opponent);
  expect(opponent.delete).toContain(c);
  expect(opponent.field).toEqual([a]);
});
test('陽炎弐式は手札が2枚ある時だけ相手を戻す', async () => {
  const { owner, opponent, resolve } = setup();
  const self = createUnit(owner, '1-1-077'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(self);
  opponent.field.push(enemy);
  owner.hand.push(createUnit(owner));
  await resolve('block', enemy, self);
  expect(owner.hand).toHaveLength(1);
  expect(opponent.hand).toHaveLength(0);
  owner.hand.push(createUnit(owner));
  await resolve('block', enemy, self);
  expect(owner.trash).toHaveLength(2);
  expect(opponent.hand).toContain(enemy);
});
test('ファントムはBP8000以上を破壊', async () => {
  const { owner, opponent, core } = setup();
  const enemy = createUnit(opponent, '1-0-009');
  opponent.field.push(enemy);
  await core.drive(owner, createUnit(owner, '1-1-081'));
  expect(opponent.field).toContain(enemy);
  const stack = new Stack({ type: '_messageReceived', source: owner, core });
  Effect.modifyBP(stack, enemy, enemy, 8000 - enemy.bp, { isBaseBP: true });
  await core.drive(owner, createUnit(owner, '1-1-081'));
  expect(opponent.trash).toContain(enemy);
});
