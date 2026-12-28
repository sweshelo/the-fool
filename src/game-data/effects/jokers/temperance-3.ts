import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';
import { pickUpTo } from '../engine/festival';

// イーブン・スケール
// ■イーブン・スケール
// 対戦相手のユニットがあなたのユニットより多い場合、対戦相手のユニットを［お互いのユニット数の差］体まで選ぶ。それらを消滅させる。
export const effects: CardEffects = {
  checkJoker: (owner, core) =>
    owner.opponent.field.length > owner.field.length &&
    EffectHelper.isUnitSelectable(core, 'opponents', owner),
  onJokerSelf: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, 'イーブン・スケール', 'ユニット数の差まで相手を消滅');
    const units = await pickUpTo(
      stack,
      unit => unit.owner === opponent,
      '消滅させるユニット',
      opponent.field.length - owner.field.length
    );
    units.forEach(unit => Effect.delete(stack, self, unit));
  },
};
