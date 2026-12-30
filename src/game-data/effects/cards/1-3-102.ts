import type { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-102 ギガンテス
export const effects: CardEffects = {
  // 【固着】
  // ■サポーター／巨人
  // あなたの【巨人】ユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '固着＆サポーター／巨人', '【固着】を得る\n味方の【巨人】のBP+1000');
    Effect.keyword(stack, self, self, '固着');
  },

  fieldEffect: stack => EffectTemplate.supporter(stack, '巨人', 1000),
};
