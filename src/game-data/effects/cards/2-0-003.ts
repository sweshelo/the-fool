import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-003 デモンフィスト
export const effects: CardEffects = {
  // ■サポーター／赤
  // あなたの赤属性ユニットのBPを+1000する。
  // ■獄炎の拳
  // このユニットがアタックした時、対戦相手のトリガーゾーンにあるカードを1枚ランダムで破壊する。対戦相手の全てのユニットに2000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／赤', '味方の赤属性ユニットのBP+1000');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'サポーター／赤',
      condition: unit => unit.catalog.color === Color.RED,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 1000, { source });
      },
    });
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const [card] = EffectHelper.random(owner.opponent.trigger);
    if (!card && !owner.opponent.field.length) return;
    await System.show(
      stack,
      '獄炎の拳',
      '相手のトリガーゾーンのカードをランダムで1枚破壊\n敵全体に2000ダメージ'
    );
    if (card) Effect.break(stack, self, card);
    for (const unit of owner.opponent.field) Effect.damage(stack, self, unit, 2000);
  },
};
