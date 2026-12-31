import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-091 ダーク・アーマー
export const effects: CardEffects = {
  // ■ダーク・アーマー
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+7000する。あなたは1ライフダメージを受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'ダーク・アーマー', 'BP+7000\n1ライフダメージ');
    Effect.modifyBP(stack, self, battle.own, 7000, { event: 'turnEnd', count: 1 });
    Effect.modifyLife(stack, self, owner, -1);
  },
};
