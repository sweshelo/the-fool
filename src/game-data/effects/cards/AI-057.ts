import { returningToHand } from '../engine/festival';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Card, Unit } from '@/package/core/class/card';
import { Effect, System, EffectTemplate } from '..';

// AI-057 迷子のお知らせ
// ■迷子のお知らせ
// あなたのユニットが効果によって手札に戻された時、そのカードのコストを-1する。対戦相手の効果だった場合、代わりに-2する。あなたの手札が5枚以下の場合、あなたはカードを1枚引く。
export const effects: CardEffects = {
  checkBounce: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      stack.source instanceof Card &&
      returningToHand(stack.target)
    );
  },
  onBounce: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(
      stack,
      '迷子のお知らせ',
      '戻るカードのコストを下げ、戻った後の手札5枚以下なら1枚引く'
    );
    Effect.modifyCost(
      target,
      stack.source instanceof Card && stack.source.owner !== owner ? -2 : -1,
      { permanent: true }
    );
    // bounce 解決後に対象が手札に入る分を含める。
    if (owner.hand.length + 1 <= 5) EffectTemplate.draw(owner, stack.core);
  },
};
