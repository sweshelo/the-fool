import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-058 暗殺部隊
export const effects: CardEffects = {
  // ■暗殺部隊
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それに2000ダメージを与える。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '暗殺部隊', '2000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 2000);
  },
};
