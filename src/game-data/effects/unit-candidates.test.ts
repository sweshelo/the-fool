import { expect, test } from 'bun:test';
import { prepareInterceptTests } from '@/game-data/effects/testing/intercept';
const { createTestContext, createUnit } = await import('@/package/core/testing');
prepareInterceptTests();
const { Effect, EffectHelper } = await import('@/game-data/effects');
const { Intercept } = await import('@/package/core/class/card');
const { Stack } = await import('@/package/core/class/stack');

function setup() {
  const { core, autoResponder } = createTestContext();
  const owner = core.getTurnPlayer();
  const other = owner.opponent;
  const own = createUnit(owner);
  const normal = createUnit(other);
  const priority = createUnit(other);
  owner.field.push(own);
  other.field.push(normal, priority);
  const stack = new Stack({ core, source: owner, type: '_messageReceived' });
  return { core, stack, owner, other, own, normal, priority, autoResponder };
}

test('所有者・離脱予定・加護を個別条件の有無によらず事前判定と実選択に適用する', async () => {
  const { core, stack, owner, other, own, normal, priority, autoResponder } = setup();
  normal.leaving = { destination: 'trash', stackId: stack.id };
  Effect.keyword(stack, own, priority, '加護');
  expect(EffectHelper.isUnitSelectable(core, 'opponents', owner)).toBe(false);
  expect(EffectHelper.isUnitSelectable(core, u => u.owner === other, owner)).toBe(false);
  expect(EffectHelper.isUnitSelectable(core, 'owns', owner)).toBe(true);
  expect(EffectHelper.isUnitSelectable(core, 'all', owner, 2)).toBe(false);
  autoResponder.setHandler('unit', () => [normal.id]);
  expect(await EffectHelper.pickUnit(stack, owner, () => true, '選択', 2)).toEqual([own]);

  const option = { excludeLeaving: false };
  expect(EffectHelper.isUnitSelectable(core, 'opponents', owner, 1, option)).toBe(true);
  expect(EffectHelper.isUnitSelectable(core, 'opponents', owner, 2, option)).toBe(false);
  expect(await EffectHelper.pickUnit(stack, owner, 'opponents', '選択', 1, option)).toEqual([
    normal,
  ]);
});

for (const empty of [true, false])
  test(
    'セレクトハックを優先して提示した候補から確定する ' + (empty ? '空応答' : '対象外'),
    async () => {
      const { core, stack, owner, own, normal, priority, autoResponder } = setup();
      Effect.keyword(stack, own, priority, 'セレクトハック');
      const prompts: string[][] = [];
      autoResponder.setHandler('unit', (_, payload) => {
        prompts.push(payload.choices?.items?.map(u => u.id) ?? []);
        return empty ? [] : [prompts.length === 1 ? normal.id : priority.id];
      });
      expect(EffectHelper.isUnitSelectable(core, 'opponents', owner, 2)).toBe(true);
      const selected = await EffectHelper.pickUnit(stack, owner, 'opponents', '選択', 2);
      expect(prompts).toEqual([[priority.id], [normal.id]]);
      expect(selected).toEqual([priority, normal]);
    }
  );

test('個別条件に合わない敵と味方のセレクトハックには強制されない', async () => {
  const { stack, owner, own, normal, priority, autoResponder } = setup();
  Effect.keyword(stack, own, priority, 'セレクトハック');
  Effect.keyword(stack, own, own, 'セレクトハック');
  autoResponder.setHandler('unit', () => [normal.id]);
  expect(await EffectHelper.pickUnit(stack, owner, u => u !== priority, '選択')).toEqual([normal]);
});

for (const id of ['1-3-223', 'PR-139'])
  test('離脱予定の味方は「2体選ぶ」の必要数に含めない ' + id, async () => {
    const { core, stack, owner, own } = setup();
    const card = createUnit(owner, id);
    const undead = [createUnit(owner, '1-0-028'), createUnit(owner, '1-0-028')];
    owner.field = [own, ...undead, card];
    for (const unit of [own, ...undead.slice(1)])
      unit.leaving = { destination: 'trash', stackId: stack.id };
    const drive = new Stack({ core, type: 'drive', source: owner, target: card });
    await drive.resolve(core);
    expect(undead[0]?.leaving).toBeUndefined();
    expect(card.hasKeyword('不滅')).toBe(false);
    expect(owner.purple ?? 0).toBe(0);
  });

test('【加護】を持つ【道化師】だけでは選択効果を発動できない', async () => {
  const { core, stack, owner, other, own } = setup();
  const boot = createUnit(owner, 'PR-134');
  const clown = createUnit(owner, 'PR-134');
  owner.field = [boot, clown];
  const circus = new Intercept(owner, '2-3-145');
  const attack = new Stack({ core, source: own, target: other, type: 'playerAttack' });
  const check = () =>
    circus.catalog.checkPlayerAttack?.(Object.assign(attack, { processing: circus }));
  expect(boot.canBoot).toBe(true);
  expect(check()).toBe(true);
  for (const unit of [boot, clown]) Effect.keyword(stack, own, unit, '加護');
  expect(boot.canBoot).toBe(false);
  expect(check()).toBe(false);
});

for (const id of ['1-4-314', 'PR-054', '2-2-027', '1-4-310'])
  test('同時に破壊された相手ユニットを破壊・消滅時の効果で選べる ' + id, async () => {
    const { core, owner, other } = setup();
    const self = createUnit(owner, id);
    const enemy = createUnit(other, '1-0-028');
    owner.field = [self];
    other.field = [enemy];
    owner.purple = 3;
    const area = new Stack({ core, source: owner, type: '_messageReceived' });
    if (id === 'PR-054') Effect.delete(area, self, self);
    else Effect.break(area, self, self);
    Effect.break(area, self, enemy);
    await area.resolve(core);
    expect(owner.field).not.toContain(self);
    expect(other.field).toHaveLength(0);
    switch (id) {
      case '1-4-314':
      case 'PR-054':
        expect(other.delete).toContain(enemy);
        break;
      case '2-2-027':
        expect(other.hand).toContain(enemy);
        break;
      case '1-4-310':
        expect(other.trash).toContain(enemy);
        expect(owner.field.map(unit => [unit.catalog.id, unit.leaving])).toEqual([
          ['1-0-028', undefined],
        ]);
        break;
    }
  });

for (const id of ['2-1-043', '1-4-328', '2-3-234'])
  test('離脱予定の相手しかいなくても破壊・消滅時に発動できる ' + id, () => {
    const { core, stack, owner, other, own, normal, priority } = setup();
    core.turn += 1;
    expect(core.getTurnPlayer()).toBe(other);
    other.field = [normal];
    normal.leaving = { destination: 'trash', stackId: stack.id };
    const processing = new Intercept(owner, id);
    const { checkBreak, checkDelete } = processing.catalog;
    const event = new Stack({
      core,
      source: priority,
      target: own,
      type: checkBreak ? 'break' : 'delete',
      option: checkBreak && { type: 'break', cause: 'effect' },
    });
    const check = checkBreak ?? checkDelete;
    expect(check?.(Object.assign(event, { processing }))).toBe(true);
  });
