import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-183 接待
export const effects: CardEffects = {
  // ■接待
  // 対戦相手のターン開始時、対戦相手全てのユニットのレベルを+1する。そうした場合、あなたの捨札にあるカードを1枚ランダムで手札に加える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner.opponent && owner.opponent.field.some(unit => unit.lv < 3);
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '接待', '相手全体のレベル+1\n捨札から1枚回収');
    for (const target of owner.opponent.field) Effect.clock(stack, self, target, 1);
    const [card] = EffectHelper.random(owner.trash);
    if (card && owner.hand.length < stack.core.room.rule.player.max.hand)
      Effect.move(stack, self, card, 'hand');
  },
};
