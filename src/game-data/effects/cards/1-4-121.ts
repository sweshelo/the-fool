import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-121 造反劇
export const effects: CardEffects = {
  // ■造反劇
  // 対戦相手のコスト1以下のユニットからプレイヤーアタックを受けた時、対戦相手は手札を2枚ランダムで捨てる。
  // あなたのターン開始時、あなたはカードを1枚引く。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner &&
      stack.source instanceof Unit &&
      stack.source.catalog.cost <= 1 &&
      owner.opponent.hand.length > 0
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '造反劇', '相手は手札をランダムで2枚捨てる');
    for (const card of EffectHelper.random(owner.opponent.hand, 2)) Effect.break(stack, self, card);
  },

  checkTurnStart: stack => stack.source === stack.processing.owner,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;

    await System.show(stack, '造反劇', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
