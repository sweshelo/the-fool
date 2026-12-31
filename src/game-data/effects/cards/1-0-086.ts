import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-086 エンジェルフェザー
export const effects: CardEffects = {
  // ■エンジェルフェザー
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それを対戦相手の手札に戻す。（手札が上限を超える場合、捨札に送られる）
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
    await System.show(stack, 'エンジェルフェザー', '手札に戻す');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '手札に戻すユニットを選択してください'
    );
    Effect.bounce(stack, self, target, 'hand');
  },
};
