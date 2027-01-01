import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■阿修羅の如く
  // 対戦相手のターン開始時、対戦相手のユニットを1体選ぶ。それに【狂戦士】を与える。
  checkTurnStart: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },

  onTurnStart: async (stack: StackWithCard): Promise<void> => {
    const owner = stack.processing.owner;
    await System.show(stack, '阿修羅の如く', '【狂戦士】を与える');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【狂戦士】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, stack.processing, target, '狂戦士');
  },
};
