import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-124 静かな夜
export const effects: CardEffects = {
  // ■静かな夜
  // あなたのターン開始時、フィールドにユニットが6体以上いる場合、全てのユニットに【沈黙】を与える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source.id === owner.id && owner.field.length + owner.opponent.field.length >= 6;
  },
  onTurnStart: async (stack: StackWithCard) => {
    await System.show(stack, '静かな夜', '全ユニットに【沈黙】を付与');
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      Effect.keyword(stack, stack.processing, unit, '沈黙');
    }
  },
};
