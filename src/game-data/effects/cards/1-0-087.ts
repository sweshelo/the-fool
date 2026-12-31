import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-087 ハッピーキャット
export const effects: CardEffects = {
  // ■ハッピーキャット
  // あなたのターン開始時、対戦相手の全てのレベル2以上のユニットの行動権を消費する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.field.some(unit => unit.lv >= 2 && unit.active);
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ハッピーキャット', 'レベル2以上の敵全体の行動権を消費');
    owner.opponent.field
      .filter(unit => unit.lv >= 2)
      .forEach(unit => Effect.activate(stack, self, unit, false));
  },
};
