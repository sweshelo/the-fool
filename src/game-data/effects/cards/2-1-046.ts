import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-046 知識の湖
export const effects: CardEffects = {
  // ■知識の湖
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのターン終了時、あなたの捨札にあるカードが5枚以上の場合、あなたの捨札にあるカードをランダムで4枚デッキに戻す。
  // そうした場合、あなたは捨札からカードを1枚ランダムで手札に加える。
  checkTurnEnd: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.trash.length >= 5,
  onTurnEnd: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '知識の湖',
      '捨札からランダムで4枚デッキに戻す\n捨札からランダムで1枚手札に加える'
    );
    for (const card of EffectHelper.random(owner.trash, 4))
      Effect.move(stack, stack.processing, card, 'deck');
    const [target] = EffectHelper.random(owner.trash);
    if (target) Effect.move(stack, stack.processing, target, 'hand');
  },
};
