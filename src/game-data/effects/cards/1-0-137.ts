import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-137 ソウルリーパー
export const effects: CardEffects = {
  // ■ソウルリーパー
  // あなたのユニットが戦闘した時、それがアタック中だった場合、戦闘中の相手ユニットを破壊する。
  checkBattle: stack => EffectHelper.battleUnits(stack)?.own === stack.source,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'ソウルリーパー', '戦闘相手を破壊');
    Effect.break(stack, self, battle.opponent);
  },
};
