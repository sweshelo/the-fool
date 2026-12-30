import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { battleUnits } from './shared/battle';

// 1-4-321 一揆
export const effects: CardEffects = {
  // ■一揆
  // あなたのユニットが戦闘した時、そのユニットのコストが戦闘中の相手ユニットのコスト以下の場合、戦闘中のあなたのユニットの基本BPを+2000する。
  checkBattle: stack => {
    const battle = battleUnits(stack);
    return battle && battle.ally.catalog.cost <= battle.enemy.catalog.cost;
  },
  onBattle: async (stack: StackWithCard) => {
    const battle = battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '一揆', '基本BP+2000');
    Effect.modifyBP(stack, stack.processing, battle.ally, 2000, { isBaseBP: true });
  },
};
