import { type Card, Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const isPurpleIntercept = (card: Card) =>
  card.catalog.type === 'intercept' && card.catalog.color === Color.PURPLE;

// PR-161 逢魔が時
export const effects: CardEffects = {
  // ■逢魔が時
  // （このインターセプトは5回使用すると捨札にいく）
  // 対戦相手のターン時、あなたの紫属性ユニットが破壊された時、あなたの捨札から紫属性のインターセプトカードを1枚ランダムで手札に加える。
  checkBreak: stack =>
    stack.core.getTurnPlayer() === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    stack.target.catalog.color === Color.PURPLE &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.processing.owner.trash.some(isPurpleIntercept),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '逢魔が時', '捨札の紫属性インターセプトをランダムで1枚手札に加える');
    const [target] = EffectHelper.random(owner.trash.filter(isPurpleIntercept));
    if (target) Effect.move(stack, stack.processing, target, 'hand');
  },
};
