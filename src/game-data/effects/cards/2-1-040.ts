import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-040 スタン・ショック
export const effects: CardEffects = {
  // ■スタン・ショック
  // あなたのユニットが戦闘した時、戦闘中の対戦相手のユニットの行動権を消費する。
  // それがブロック中だった場合、戦闘中の対戦相手のユニットに【呪縛】を与える。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    const blocking = battle.opponent === stack.target;
    await System.show(
      stack,
      'スタン・ショック',
      blocking ? '戦闘相手の行動権を消費\n【呪縛】を与える' : '戦闘相手の行動権を消費'
    );
    Effect.activate(stack, stack.processing, battle.opponent, false);
    if (blocking) Effect.keyword(stack, stack.processing, battle.opponent, '呪縛');
  },
};
