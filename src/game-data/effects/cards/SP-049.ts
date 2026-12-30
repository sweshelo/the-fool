import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-049 レリックレイダー
export const effects: CardEffects = {
  // ■レリックレイダー
  // あなたのユニットが戦闘した時、戦闘中の相手のユニットに1000ダメージを与える。それがアタック中だった場合、ターン終了時まであなたの戦闘ユニットのBPを+3000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    const attacking = battle.opponent === stack.source;
    await System.show(
      stack,
      'レリックレイダー',
      attacking ? '戦闘相手に1000ダメージ\nBP+3000' : '戦闘相手に1000ダメージ'
    );
    Effect.damage(stack, stack.processing, battle.opponent, 1000);
    if (attacking)
      Effect.modifyBP(stack, stack.processing, battle.own, 3000, { event: 'turnEnd', count: 1 });
  },
};
