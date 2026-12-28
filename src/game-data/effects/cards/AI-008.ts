import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, System } from '..';
import { battlePair } from '../engine/festival';

// AI-008 たき火番
// ■たき火番
// ユニットが戦闘した時、戦闘中のユニットからフィールド効果以外の【沈黙】／【不滅】／【氷結】を取り除く。ターン終了時まで戦闘中のあなたのユニットのBPを+2000する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!battlePair(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const pair = battlePair(stack);
    if (!pair) return;
    const { ally, enemy } = pair;
    await System.show(stack, 'たき火番', '沈黙・不滅・氷結を解除しBP+2000');
    for (const unit of [ally, enemy]) {
      Effect.removeKeyword(stack, unit, '氷結');
      Effect.removeKeyword(stack, unit, '沈黙');
      Effect.removeKeyword(stack, unit, '不滅');
    }
    Effect.modifyBP(stack, self, ally, 2000, { event: 'turnEnd', count: 1 });
  },
};
