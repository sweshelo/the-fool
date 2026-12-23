import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■アグレッシブモンキーズ
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたの【獣】ユニットが戦闘した時、それがアタック中だった場合、それぞれ戦闘中の相手ユニットのBP分の基本BPを下げる。
  checkBattle: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.source instanceof Unit &&
      stack.source.owner.id === owner.id &&
      (stack.source.catalog.species?.includes('獣') ?? false) &&
      stack.target instanceof Unit &&
      EffectHelper.presence(stack, stack.source) === 'present'
    );
  },

  onBattle: async (stack: StackWithCard): Promise<void> => {
    const attacker = stack.source;
    const blocker = stack.target;
    if (!(attacker instanceof Unit) || !(blocker instanceof Unit)) return;

    await System.show(stack, 'アグレッシブモンキーズ', '戦闘中の相手ユニットのBP分基本BP-');

    // 下げる前のBPを保持
    const attackerBP = attacker.currentBP;
    const blockerBP = blocker.currentBP;

    Effect.modifyBP(stack, stack.processing, attacker, -blockerBP, { isBaseBP: true });
    Effect.modifyBP(stack, stack.processing, blocker, -attackerBP, { isBaseBP: true });
  },
};
