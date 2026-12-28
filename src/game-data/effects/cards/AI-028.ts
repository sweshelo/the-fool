import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-028 楽屋裏の忘れ物
// ■楽屋裏の忘れ物
// あなたのユニットが破壊された時、あなたの捨札にあるそのユニットのコスト以下のインターセプトカードを1枚ランダムで手札に加える。
export const effects: CardEffects = {
  checkBreak: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const unit = stack.target;
    return (
      unit instanceof Unit &&
      unit.owner === owner &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      owner.trash.some(
        card => card.catalog.type === 'intercept' && card.catalog.cost <= unit.catalog.cost
      )
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const target = stack.target;
    if (!(target instanceof Unit)) return;
    await System.show(stack, '楽屋裏の忘れ物', '捨札からインターセプトカードを1枚回収');
    EffectHelper.random(
      owner.trash.filter(
        card => card.catalog.type === 'intercept' && card.catalog.cost <= target.catalog.cost
      )
    ).forEach(card => Effect.move(stack, self, card, 'hand'));
  },
};
