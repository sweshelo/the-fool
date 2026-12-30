import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-103 鳥人スパルナ
export const effects: CardEffects = {
  // 【無我の境地】
  // ■ルチャの精神統一
  // このユニットが戦闘した時、ターン終了時までこのユニットのBP+［あなたのデッキ枚数×100］する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '無我の境地', '対戦相手の効果によって行動権を消費しない');
    Effect.keyword(stack, self, self, '無我の境地');
  },

  onBattleSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.deck.length) return;
    await System.show(stack, 'ルチャの精神統一', 'BP+[デッキ枚数×100]');
    Effect.modifyBP(stack, self, self, owner.deck.length * 100, { event: 'turnEnd', count: 1 });
  },
};
