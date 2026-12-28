import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';

// AI-041 豆忍こつぶ
// 【隠密】
// ■屋根裏の偵察
// このユニットがプレイヤーアタックに成功した時、あなたの紫ゲージを+2する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, '隠密', '対戦相手の効果によって可能な限りランダムに選ばれない');
    Effect.keyword(stack, self, self, '隠密');
  },
  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '屋根裏の偵察', '紫ゲージ+2');
    await Effect.modifyPurple(stack, self, owner, 2);
  },
};
