import { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Color } from '@/submodule/suit/constant/color';
import { PermanentEffect } from '../engine/permanent';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    await System.show(
      stack,
      '停滞の秘術＆サポーター／魔導士・舞姫',
      'コスト1以下に【進化禁止】を付与\n味方の【魔導士】【舞姫】のBP+1000'
    );
  },
  fieldEffect(stack) {
    PermanentEffect.mount(stack.processing, {
      targets: ['both'],
      effectCode: '停滞の秘術',
      condition: unit => unit.catalog.cost <= 1,
      effect: (unit, source) => {
        if (unit instanceof Unit)
          Effect.keyword(stack, stack.processing, unit, '進化禁止', { source });
      },
    });
    PermanentEffect.mount(stack.processing, {
      targets: ['owns'],
      effectCode: 'サポーター／魔導士・舞姫',
      condition: unit =>
        unit.catalog.species?.some(species => species === '魔導士' || species === '舞姫'),
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, stack.processing, unit, 1000, { source });
      },
    });
  },
  async onBreakSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.filter(unit => !unit.leaving && unit.catalog.color === Color.YELLOW).length < 2)
      return;
    await System.show(stack, '希望の吟唱', '【舞姫】を1枚引く');
    EffectTemplate.reinforcements(stack, owner, { species: '舞姫' });
  },
};
