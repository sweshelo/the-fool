import type { CardEffects, StackWithCard } from '../schema/types';
import { Effect, EffectHelper, System } from '..';

// AI-020 門限は日の出まで
// ■門限は日の出まで
// 対戦相手のターン終了時、対戦相手のフィールドに行動済ユニットが3体以上いる場合、対戦相手の行動済ユニットを2体まで選ぶ。それらを対戦相手の手札に戻す。
export const effects: CardEffects = {
  checkTurnEnd: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.source === opponent &&
      opponent.field.filter(unit => !unit.active).length >= 3 &&
      EffectHelper.isUnitSelectable(
        stack.core,
        unit => unit.owner === opponent && !unit.active && !unit.leaving,
        owner
      )
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, '門限は日の出まで', '行動済ユニットを2体まで手札に戻す');
    const units = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === opponent && !unit.active && !unit.leaving,
      '手札に戻すユニットを選んでください。',
      2
    );
    units.forEach(unit => Effect.bounce(stack, self, unit));
  },
};
