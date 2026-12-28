import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';

// AI-032 苔むす大イノシシ
// 【強制防御】
// ■縄張り意識
// このユニットがブロックした時、戦闘終了時までこのユニットのBPを+3000する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '強制防御', '可能な限りブロックしなければならない');
    Effect.keyword(stack, self, self, '強制防御');
  },
  onBlockSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '縄張り意識', '戦闘終了時までBP+3000');
    Effect.modifyBP(stack, self, self, 3000, { event: '_postBattle', count: 1 });
  },
};
