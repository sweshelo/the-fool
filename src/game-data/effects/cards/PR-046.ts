import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-046 チェーンバインド
export const effects: CardEffects = {
  // ■チェーンバインド
  // あなたがプレイヤーアタックを受けた時、対戦相手のユニットを2体まで選ぶ。それの行動権を消費する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return stack.target === owner && EffectHelper.isUnitSelectable(stack.core, 'opponents', owner);
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'チェーンバインド', '2体まで行動権を消費');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください',
      2
    );
    for (const target of targets) Effect.activate(stack, self, target, false);
  },
};
