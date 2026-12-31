import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-072 リミッター解放
export const effects: CardEffects = {
  // ■リミッター解放
  // あなたのユニットが戦闘した時、あなたは手札を全て捨てる。そうした場合、ターン終了時までそれのBPを+5000する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack) && stack.processing.owner.hand.length > 0,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'リミッター解放', '手札を全て捨てる\nBP+5000');
    owner.hand.forEach(card => Effect.handes(stack, self, card));
    Effect.modifyBP(stack, self, battle.own, 5000, { event: 'turnEnd', count: 1 });
  },
};
