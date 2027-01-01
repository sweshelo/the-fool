import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-080 境地・修羅無双
export const effects: CardEffects = {
  // ■境地・修羅無双
  // あなたのユニットがブロックした時、ターン終了時までそれのBPを+3000する。
  checkBlock: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onBlock: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '境地・修羅無双', 'BP+3000');
    Effect.modifyBP(stack, self, stack.target, 3000, { event: 'turnEnd', count: 1 });
  },

  // あなたのユニットが戦闘した時、それがアタック中だった場合、戦闘終了時までそれに【貫通】を与える。
  checkBattle: stack => EffectHelper.battleUnits(stack)?.own === stack.source,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.source instanceof Unit)) return;
    await System.show(stack, '境地・修羅無双', '【貫通】を与える');
    Effect.keyword(stack, self, stack.source, '貫通', { event: '_postBattle', count: 1 });
  },
};
