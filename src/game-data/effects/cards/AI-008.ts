import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper } from '..';

// AI-008 たき火番
// ■たき火番
// ユニットが戦闘した時、戦闘中のユニットからフィールド効果以外の【沈黙】／【不滅】／【氷結】を取り除く。ターン終了時まで戦闘中のあなたのユニットのBPを+2000する。
export const effects: CardEffects = {
  checkBattle: (stack: StackWithCard) => {
    return !!EffectHelper.battleUnits(stack);
  },
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;

    const pair = EffectHelper.battleUnits(stack);
    if (!pair) return;
    const { own, opponent } = pair;
    await EffectHelper.combine(stack, [
      {
        title: 'たき火番',
        description: '戦闘中の両ユニットの【沈黙】【不滅】【氷結】を除去',
        effect: () => {
          for (const unit of [own, opponent]) {
            Effect.removeKeyword(stack, unit, '沈黙');
            Effect.removeKeyword(stack, unit, '不滅');
            Effect.removeKeyword(stack, unit, '氷結');
          }
        },
      },
      {
        title: 'たき火番',
        description: '味方のBP+2000',
        effect: () => Effect.modifyBP(stack, self, own, 2000, { event: 'turnEnd', count: 1 }),
      },
    ]);
  },
};
