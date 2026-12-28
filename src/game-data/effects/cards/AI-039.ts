import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, System } from '..';

// AI-039 森の長いす
// ■森の長いす
// あなたのターン終了時、あなたのフィールドにコストの異なるユニットが3体以上いる場合、あなたの全てのユニットの行動権を回復する。
export const effects: CardEffects = {
  checkTurnEnd: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    return stack.source === owner && new Set(owner.field.map(unit => unit.catalog.cost)).size >= 3;
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '森の長いす', '味方全体の行動権を回復');
    owner.field.forEach(unit => Effect.activate(stack, self, unit, true));
  },
};
