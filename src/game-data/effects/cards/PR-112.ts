import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-112 イグニッションバースト
export const effects: CardEffects = {
  // ■イグニッションバースト
  // あなたのユニットがアタックした時、あなたは手札を全て捨てる。そうした場合、対戦相手の全てのユニットに［捨てたカードの枚数×1000］ダメージを与える。
  // 対戦相手のユニットがフィールドに出た時、対戦相手の全てのコスト1以下のユニットに3000ダメージを与える。
  checkAttack: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.hand.length > 0 && owner.opponent.field.length > 0;
  },
  onAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(
      stack,
      'イグニッションバースト',
      '手札を全て捨てる\n相手全体に捨てた枚数×1000ダメージ'
    );
    const cards = [...owner.hand];
    for (const card of cards) Effect.break(stack, self, card);
    for (const target of owner.opponent.field)
      Effect.damage(stack, self, target, cards.length * 1000);
  },

  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent && owner.opponent.field.some(unit => unit.catalog.cost <= 1)
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(
      stack,
      'イグニッションバースト',
      '相手のコスト1以下の全ユニットに3000ダメージ'
    );
    for (const target of owner.opponent.field) {
      if (target.catalog.cost <= 1) Effect.damage(stack, self, target, 3000);
    }
  },
};
