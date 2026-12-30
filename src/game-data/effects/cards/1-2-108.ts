import type { Unit } from '@/package/core/class/card';
import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-108 粛清の聖騎士
export const effects: CardEffects = {
  // ■サポーター／戦士
  // あなたのフィールドの【戦士】ユニットのBPを+2000する。
  // ■浄化された魂
  // このユニットがブロックした時、ターン終了時までこのユニットのBPを+［あなたの捨札の数×500］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'サポーター／戦士', '味方の【戦士】のBP+2000');
  },

  fieldEffect: stack => EffectTemplate.supporter(stack, '戦士', 2000),

  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.trash.length) return;
    await System.show(stack, '浄化された魂', 'BP+[捨札枚数×500]');
    Effect.modifyBP(stack, self, self, owner.trash.length * 500, { event: 'turnEnd', count: 1 });
  },
};
