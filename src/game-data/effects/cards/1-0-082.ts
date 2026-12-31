import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-082 アースクエイク
export const effects: CardEffects = {
  // ■アースクエイク
  // あなたのユニットが戦闘した時、対戦相手の全てのユニットに2000ダメージを与える。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'アースクエイク', '敵全体に2000ダメージ');
    owner.opponent.field.forEach(unit => Effect.damage(stack, self, unit, 2000));
  },
};
