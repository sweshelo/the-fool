import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-259 暗愚の報い
export const effects: CardEffects = {
  // ■暗愚の報い
  // 対戦相手のターン開始時、ターン終了時まで対戦相手のユニット全てに【沈黙】を与える。
  // あなたの捨札にあるカードをランダムで1枚手札に加える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      (owner.opponent.field.length > 0 ||
        (owner.trash.length > 0 && owner.hand.length < stack.core.room.rule.player.max.hand))
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '暗愚の報い', '相手全体に【沈黙】を付与\n捨札から1枚回収');
    for (const target of owner.opponent.field)
      Effect.keyword(stack, self, target, '沈黙', { event: 'turnEnd', count: 1 });
    const [card] = EffectHelper.random(owner.trash);
    if (card && owner.hand.length < stack.core.room.rule.player.max.hand)
      Effect.move(stack, self, card, 'hand');
  },
};
