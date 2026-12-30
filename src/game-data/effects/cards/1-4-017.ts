import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const colors = owner.field.map(unit => unit.catalog.color);
    await EffectHelper.combine(stack, [
      {
        title: 'エレメント・キャンサー',
        description: '4000ダメージ',
        condition:
          colors.includes(Color.RED) &&
          EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '4000ダメージを与えるユニットを選択してください'
          );
          Effect.damage(stack, self, target, 4000);
        },
      },
      {
        title: 'エレメント・キャンサー',
        description: 'カードを1枚引く',
        condition:
          colors.includes(Color.GREEN) && owner.hand.length < stack.core.room.rule.player.max.hand,
        effect: () => EffectTemplate.draw(owner, stack.core),
      },
    ]);
  },
};
