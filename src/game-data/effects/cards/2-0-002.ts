import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-002 ケロール・レッド
export const effects: CardEffects = {
  // 【狂戦士】
  // （このユニットは可能ならば、あなたのターン開始時に強制的にアタックする）
  // ■流浪のガンマン
  // このユニットがアタックした時、対戦相手のユニット1体を選ぶ。それに2000ダメージを与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '狂戦士', 'ターン開始時に強制的にアタックする');
    Effect.keyword(stack, self, self, '狂戦士');
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '流浪のガンマン', '2000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '2000ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 2000);
  },
};
