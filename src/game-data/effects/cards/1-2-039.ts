import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび
  onPlayerAttack: async (stack: StackWithCard): Promise<void> => {
    if (stack.target?.id === stack.processing.owner.id) {
      const filter = (unit: Unit) => unit.lv < 3;

      if (EffectHelper.isUnitSelectable(stack.core, filter, stack.processing.owner)) {
        await System.show(stack, 'カウンター・クロック', 'レベル+1');
        const [target] = await EffectHelper.pickUnit(
          stack,
          stack.processing.owner,
          filter,
          'レベルを上げるユニットを選択してください'
        );
        Effect.clock(stack, stack.processing, target, 1);
      }
    }
  },

  // ■極楽浄土
  // このユニットがクロックアップするたび
  onClockupSelf: async (stack: StackWithCard<Unit>): Promise<void> => {
    const trashUnits = stack.processing.owner.trash.filter(card => card instanceof Unit);

    const [reviveCard] = EffectHelper.random(trashUnits, 1);
    const isUnitSelectable = EffectHelper.isUnitSelectable(
      stack.core,
      'owns',
      stack.processing.owner
    );

    await EffectHelper.combine(stack, [
      {
        title: '極楽浄土',
        description: '捨札から1枚回収',
        effect: () => {
          if (reviveCard) Effect.move(stack, stack.processing, reviveCard, 'hand');
        },
        condition: reviveCard ? true : false,
      },
      {
        title: '極楽浄土',
        description: 'ユニットを1体破壊',
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            stack.processing.owner,
            'owns',
            '破壊するユニットを選択してください'
          );
          Effect.break(stack, stack.processing, target);
        },
        condition: isUnitSelectable,
      },
    ]);
  },
};
