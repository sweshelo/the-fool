import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-123 熱愛のフェリア
export const effects: CardEffects = {
  // ■サポーター／緑
  // あなたの緑属性ユニットのBPを+1000する。
  // ■フィーリング・ラブ
  // 対戦相手のユニットがフィールドに出るたび、それの基本BPを-1000し、【スピードムーブ】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／緑', '味方の緑属性ユニットのBP+1000');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['owns'],
      effectCode: 'サポーター／緑',
      condition: unit => unit.catalog.color === Color.GREEN,
      effect: (unit, source) => {
        if (unit instanceof Unit) Effect.modifyBP(stack, self, unit, 1000, { source });
      },
    });
  },

  onDrive: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner.opponent ||
      !(stack.target instanceof Unit) ||
      EffectHelper.presence(stack, stack.target) !== 'present'
    )
      return;
    await System.show(stack, 'フィーリング・ラブ', '基本BP-1000\n【スピードムーブ】を与える');
    Effect.modifyBP(stack, self, stack.target, -1000, { isBaseBP: true });
    Effect.speedMove(stack, stack.target);
  },
};
