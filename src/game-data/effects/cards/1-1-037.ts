import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-037 ダークネス
export const effects: CardEffects = {
  // ■ダークネス
  // あなたがプレイヤーアタックを受けた時、対戦相手のユニットを1体選ぶ。それを破壊する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return stack.target === owner && EffectHelper.isUnitSelectable(stack.core, 'opponents', owner);
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ダークネス', '敵1体を破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
  },
};
