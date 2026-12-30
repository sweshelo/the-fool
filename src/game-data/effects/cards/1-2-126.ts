import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-126 力の暴走
export const effects: CardEffects = {
  // ■力の暴走
  // 対戦相手のターン開始時、お互いのユニットを1体ずつ選ぶ。それらのレベルを+1する。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source.id === owner.opponent.id &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner) &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '力の暴走', 'お互いのユニットのレベル+1');
    const [ally] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      'レベルを上げる味方ユニットを選択してください'
    );
    const [enemy] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'レベルを上げる敵ユニットを選択してください'
    );
    Effect.clock(stack, stack.processing, ally, 1);
    Effect.clock(stack, stack.processing, enemy, 1);
  },
};
