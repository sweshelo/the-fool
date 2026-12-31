import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-001 キリングスネーク
export const effects: CardEffects = {
  // 【貫通】
  // ■アサルトモード
  // 対戦相手のトリガーゾーンにカードがない場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、このユニットは【スピードムーブ】を持つ。
  // このユニットがアタックした時、ターン終了時までこのユニットのBPを+4000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: '貫通',
        description: '【貫通】を得る',
        effect: () => Effect.keyword(stack, self, self, '貫通'),
      },
      {
        title: 'アサルトモード',
        description: '【スピードムーブ】を得る',
        condition: owner.opponent.trigger.length === 0,
        effect: () => Effect.speedMove(stack, self),
      },
    ]);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.opponent.trigger.length) return;

    await System.show(stack, 'アサルトモード', 'BP+4000');
    Effect.modifyBP(stack, self, self, 4000, { event: 'turnEnd', count: 1 });
  },
};
