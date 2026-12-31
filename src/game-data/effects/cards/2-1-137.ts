import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-137 アシッドストーム
export const effects: CardEffects = {
  // ■アシッドストーム
  // あなたのユニットがフィールドに出た時、あなたのトリガーゾーンにカードが3枚以上ある場合、あなたのトリガーゾーンにあるカードを全て破壊する。そうした場合、対戦相手の全てのユニットに4000ダメージを与える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.trigger.length >= 3 && owner.opponent.field.length > 0;
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      'アシッドストーム',
      '自分のトリガーゾーンを全て破壊\n相手全体に4000ダメージ'
    );
    for (const card of owner.trigger) Effect.break(stack, self, card);
    for (const target of owner.opponent.field) Effect.damage(stack, self, target, 4000);
  },
};
