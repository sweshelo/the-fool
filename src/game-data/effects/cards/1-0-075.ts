import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-075 音速の槍
export const effects: CardEffects = {
  // ■音速の槍
  // あなたのユニットが戦闘に勝利した時、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。
  checkWin: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onWin: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '音速の槍', '3000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 3000);
  },
};
