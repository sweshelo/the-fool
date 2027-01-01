import { expect, test } from 'bun:test';
import { prepareInterceptTests } from './testing/intercept';
const { createUnit, createTestContext } = await import('@/package/core/testing');
const { Stack } = await import('@/package/core/class/stack');
const { Trigger } = await import('@/package/core/class/card');
prepareInterceptTests();

function setup() {
  const { core, autoResponder } = createTestContext();
  autoResponder.setAutoSelectFirst();
  autoResponder.setHandler('card', (_, payload) =>
    payload.choices?.items?.slice(0, 1).map(item => item.id)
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

test('ソードファイターの攻撃と味方の攻撃でビルドアップが重なり、敵の攻撃は数えない', async () => {
  const { core, owner, opponent, resolve } = setup();
  const sword = createUnit(owner, '1-0-002'),
    devil = createUnit(owner, '1-0-103'),
    enemy = createUnit(opponent);
  owner.field.push(sword);
  opponent.field.push(enemy);
  await core.drive(owner, devil);
  expect(devil.hasKeyword('貫通')).toBe(true);
  await resolve('attack', owner, sword);
  await resolve('attack', owner, devil);
  await resolve('attack', opponent, enemy);
  expect(sword.currentBP).toBe(sword.bp + 2000);
  expect(devil.currentBP).toBe(devil.bp + 4000);
  await resolve('turnEnd', owner);
  expect(devil.currentBP).toBe(devil.bp);
  expect(sword.currentBP).toBe(sword.bp);
});
test('ランサーは未行動でも選べ、九尾の妖狐は行動権を消費し、アークドラゴンは登場時に大ダメージ', async () => {
  const { core, owner, opponent, resolve } = setup();
  const spear = createUnit(owner, '1-0-004'),
    fox = createUnit(owner, '1-0-025'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(spear, fox);
  await resolve('attack', owner, spear);
  opponent.field.push(enemy);
  await resolve('attack', owner, spear);
  expect(enemy.currentBP).toBe(enemy.bp - 1000);
  await resolve('attack', owner, fox);
  expect(enemy.active).toBe(false);
  await core.drive(owner, createUnit(owner, '1-0-104'));
  expect(opponent.trash).toContain(enemy);
});
test('ヘルハウンドと不知火伍式は伏せ札を1枚、2枚破壊し、地獄剣は手札が必要', async () => {
  const { core, owner, opponent, resolve } = setup();
  opponent.trigger.push(...Array.from({ length: 3 }, () => new Trigger(opponent, '1-1-089')));
  await core.drive(owner, createUnit(owner, '1-0-005'));
  expect(opponent.trigger).toHaveLength(2);
  const unit = createUnit(owner, '1-0-010');
  owner.field.push(unit);
  await resolve('attack', owner, unit);
  expect(unit.currentBP).toBe(unit.bp);
  const card = createUnit(owner);
  owner.hand.push(card);
  await resolve('attack', owner, unit);
  expect(owner.trash).toContain(card);
  expect(unit.currentBP).toBe(unit.bp + 4000);
  await resolve('playerAttack', unit, opponent);
  expect(opponent.trigger).toHaveLength(0);
});
test('ベヒーモスドラゴンは捨札枚数を攻撃時に参照しホーローセンはトリガーだけ引く', async () => {
  const { owner, resolve } = setup();
  const dragon = createUnit(owner, '1-0-011'),
    draw = createUnit(owner, '1-0-105'),
    trigger = new Trigger(owner, '1-1-089');
  owner.field.push(dragon, draw);
  owner.trash.push(createUnit(owner), createUnit(owner));
  owner.deck.push(createUnit(owner), trigger);
  await resolve('attack', owner, dragon);
  expect(dragon.currentBP).toBe(dragon.bp + 1000);
  await resolve('attack', owner, draw);
  expect(owner.hand).toEqual([trigger]);
});
test('アワだっくんは黄の味方を選び、クマゴロウは自ターンだけ強化する', async () => {
  const { core, owner, opponent, resolve } = setup();
  const bear = createUnit(owner, '1-0-101'),
    ally = createUnit(owner, '1-0-014');
  bear.active = false;
  ally.active = false;
  owner.field.push(bear, ally);
  await core.drive(owner, createUnit(owner, '1-0-014'));
  expect(bear.active).toBe(false);
  expect(ally.active).toBe(true);
  await resolve('turnStart', opponent);
  expect(bear.currentBP).toBe(bear.bp);
  await resolve('turnStart', owner);
  expect(bear.currentBP).toBe(bear.bp + 1000);
});
test('ラグエルは行動済全体、雷龍は行動済の1体に限る', async () => {
  const { core, owner, opponent } = setup();
  const active = createUnit(opponent, '1-0-009'),
    a = createUnit(opponent, '1-0-009'),
    b = createUnit(opponent, '1-0-009');
  a.active = false;
  b.active = false;
  opponent.field.push(active, a, b);
  await core.drive(owner, createUnit(owner, '1-0-023'));
  expect(opponent.field.map(unit => unit.currentBP)).toEqual([active.bp, a.bp - 3000, b.bp - 3000]);
  await core.drive(owner, createUnit(owner, '1-0-024'));
  expect(opponent.field).toEqual([active, b]);
});
test('シルフの戦士はレベル2以上だけを戻す', async () => {
  const { owner, opponent, resolve } = setup();
  const unit = createUnit(owner, '1-0-106'),
    enemy = createUnit(opponent, '1-0-009');
  owner.field.push(unit);
  opponent.field.push(enemy);
  await resolve('playerAttack', unit, opponent);
  expect(opponent.hand).toHaveLength(0);
  enemy.lv = 2;
  await resolve('playerAttack', unit, opponent);
  expect(opponent.hand).toContain(enemy);
});
