import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-055 タイムブレイク
export const effects: CardEffects = {
  // ■タイムブレイク
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手のユニットを1体選ぶ。それの行動権を消費する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, 'タイムブレイク', '行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      self.owner,
      'opponents',
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
  },
};
