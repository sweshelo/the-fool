import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-006 キングバクダルマン
export const effects: CardEffects = {
  // ■メガ・ドッカーンッ！
  // あなたのターン終了時、ラウンド数が奇数の場合、対戦相手の全てのユニットに3000ダメージを与える。
  // ■キング・ドッカーンッ！
  // このユニットがアタックした時、対戦相手の全てのユニットに［あなたのフィールドにいる【珍獣】×500］ダメージを与える。自身以外のあなたの【珍獣】ユニットを破壊する。
  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner || stack.core.round % 2 === 0 || !owner.opponent.field.length)
      return;
    await System.show(stack, 'メガ・ドッカーンッ！', '敵全体に3000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, 3000);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(
      stack,
      'キング・ドッカーンッ！',
      '敵全体に[【珍獣】×500]ダメージ\n自身以外の味方の【珍獣】を破壊'
    );
    const beasts = owner.field.filter(unit => unit.catalog.species?.includes('珍獣'));
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, beasts.length * 500);
    for (const unit of beasts) {
      if (unit !== self) Effect.break(stack, self, unit);
    }
  },
};
