import type { CardEffects, StackWithCard } from '../schema/types';
import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate } from '..';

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
      EffectHelper.returningToHand(stack.target)
    );
  },
  onBounce: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    const target = stack.target;
    if (!(target instanceof Unit) || !(stack.source instanceof Card)) return;
    const diff = stack.source.owner === owner ? -1 : -2;
    await EffectHelper.combine(stack, [
      {
        title: '迷子のお知らせ',
        description: 'コスト' + diff,
        effect: () => Effect.modifyCost(target, diff, { permanent: true }),
      },
      // bounce解決後に手札に入る1枚を含める
      {
        title: '迷子のお知らせ',
        description: 'カードを1枚引く',
        condition: owner.hand.length + 1 <= 5,
        effect: () => EffectTemplate.draw(owner, stack.core),
      },
    ]);
  },
};
