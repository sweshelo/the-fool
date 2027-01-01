import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-042 卒業
export const effects: CardEffects = {
  // ■卒業
  // あなたのターン終了時、あなたのフィールドにユニットが3体以上いる場合、あなたの全てのユニットの基本BPを+2000し、あなたのユニットからランダムで1体を消滅させる。
  checkTurnEnd: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.field.length >= 3,
  onTurnEnd: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '卒業', '味方全体の基本BP+2000\n自ユニットをランダムで消滅');
    for (const unit of owner.field) {
      Effect.modifyBP(stack, stack.processing, unit, 2000, { isBaseBP: true });
    }
    const [target] = EffectHelper.random(owner.field);
    if (target) Effect.delete(stack, stack.processing, target);
  },
};
