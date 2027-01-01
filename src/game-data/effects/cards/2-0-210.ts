import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-210 エンパイアソルジャー
export const effects: CardEffects = {
  // ■騎士の忠心
  // あなたの【戦士】ユニットがアタックした時、戦闘終了時までそれに【不滅】を与える。
  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const attacker = stack.target;
    if (
      stack.source !== self.owner ||
      !(attacker instanceof Unit) ||
      !attacker.catalog.species?.includes('戦士') ||
      EffectHelper.presence(stack, attacker) !== 'present'
    )
      return;
    await System.show(stack, '騎士の忠心', '【不滅】を与える');
    Effect.keyword(stack, self, attacker, '不滅', { event: '_postBattle', count: 1 });
  },
};
