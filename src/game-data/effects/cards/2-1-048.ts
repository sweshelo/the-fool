import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■時間の歪
  // あなたのターン開始時、あなたのユニットを1体選ぶ。それを破壊する。そうした場合、対戦相手のユニットを1体選ぶ。それを破壊する。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return stack.source.id === owner.id && EffectHelper.isUnitSelectable(stack.core, 'owns', owner);
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: '時間の歪',
        description: '味方ユニットを1体破壊',
        effect: async () => {
          const [ownUnit] = await EffectHelper.pickUnit(
            stack,
            owner,
            'owns',
            '破壊するユニットを選択してください'
          );
          Effect.break(stack, self, ownUnit);
        },
      },
      {
        title: '時間の歪',
        description: '相手ユニットを1体破壊',
        effect: async () => {
          const [opponentUnit] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '破壊するユニットを選択してください'
          );
          Effect.break(stack, self, opponentUnit);
        },
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
    ]);
  },
};
