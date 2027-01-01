import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-095 タックル
export const effects: CardEffects = {
  // ■タックル
  // あなたのユニットが戦闘した時、それがアタック中だった場合、それの基本BPを+1000し、戦闘終了時まで【貫通】（このユニットの攻撃は対戦相手のユニットを貫通して対戦相手にライフダメージを与える）を与える。
  checkBattle: stack => EffectHelper.battleUnits(stack)?.own === stack.source,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.source instanceof Unit)) return;
    await System.show(stack, 'タックル', '基本BP+1000\n【貫通】を与える');
    Effect.modifyBP(stack, self, stack.source, 1000, { isBaseBP: true });
    Effect.keyword(stack, self, stack.source, '貫通', { event: '_postBattle', count: 1 });
  },
};
