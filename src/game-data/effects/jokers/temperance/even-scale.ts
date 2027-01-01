import type { CardEffects, StackWithCard } from '../../schema/types';
import { Effect, EffectHelper, System } from '../..';

// イーブン・スケール
// ■イーブン・スケール
// 対戦相手のユニットがあなたのユニットより多い場合、対戦相手のユニットを［お互いのユニット数の差］体まで選ぶ。それらを対戦相手のデッキに戻す。
export const effects: CardEffects = {
  canUseJoker: (owner, core) =>
    owner.opponent.field.length > owner.field.length &&
    EffectHelper.isUnitSelectable(core, 'opponents', owner),
  onJokerSelf: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(
      stack,
      'イーブン・スケール',
      '敵ユニットを[ユニット数の差]体までデッキに戻す'
    );
    const units = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'デッキに戻すユニットを選んでください。',
      opponent.field.length - owner.field.length
    );
    units.forEach(unit => Effect.bounce(stack, self, unit, 'deck'));
  },
};
