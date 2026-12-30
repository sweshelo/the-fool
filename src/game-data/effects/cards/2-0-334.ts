import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { battleUnits } from './shared/battle';

// 2-0-334 スタートダッシュ
export const effects: CardEffects = {
  // ■スタートダッシュ
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+［あなたのデッキ枚数×100］する。
  checkBattle: stack => !!battleUnits(stack) && stack.processing.owner.deck.length > 0,
  onBattle: async (stack: StackWithCard) => {
    const battle = battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'スタートダッシュ', 'BP+[デッキ枚数×100]');
    Effect.modifyBP(
      stack,
      stack.processing,
      battle.ally,
      stack.processing.owner.deck.length * 100,
      {
        event: 'turnEnd',
        count: 1,
      }
    );
  },
};
