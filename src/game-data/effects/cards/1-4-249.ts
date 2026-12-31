import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-249 真の力を見せてやろう
export const effects: CardEffects = {
  // ■真の力を見せてやろう
  // あなたのユニットが戦闘した時、それがアタック中で対戦相手のトリガーゾーンにカードがない場合、ターン終了時までそれのBPを+5000する。
  checkBattle: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Unit &&
      stack.source.owner === owner &&
      owner.opponent.trigger.length === 0 &&
      EffectHelper.battleUnits(stack) !== undefined
    );
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    if (!(stack.source instanceof Unit)) return;

    await System.show(stack, '真の力を見せてやろう', 'アタック中の自ユニットのBP+5000');
    Effect.modifyBP(stack, self, stack.source, 5000, { event: 'turnEnd', count: 1 });
  },
};
