import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-008 ヴェルフェゴール
export const effects: CardEffects = {
  // 【固着】
  // ■巨魔の大壷
  // 相手フィールドにいるユニット数が2体以上で、自分フィールドにユニットが0体の場合、手札にあるこのカードのコストを-2する。
  // ■ダメージブレイク
  // あなたのユニットがアタックした時、対戦相手のユニットを1体選ぶ。それに1000ダメージを与える。
  // ■魔穴の激流
  // このユニットが破壊された時、対戦相手のトリガーゾーンにあるカード全てを破壊する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '固着', '手札に戻らない');
    Effect.keyword(stack, self, self, '固着');
  },

  handEffect: (_core: unknown, self: Unit) => {
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '巨魔の大壷',
      condition: () => self.owner.opponent.field.length >= 2 && !self.owner.field.length,
      effect: (target, source) => Effect.modifyCost(target, -2, { source }),
    });
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, 'ダメージブレイク', '1000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 1000);
  },

  onBreakSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.trigger.length) return;
    await System.show(stack, '魔穴の激流', '相手のトリガーゾーンのカードを全て破壊');
    for (const card of owner.opponent.trigger) Effect.break(stack, self, card);
  },
};
