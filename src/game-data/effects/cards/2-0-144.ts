import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-144 ラベンダーの大地
export const effects: CardEffects = {
  // ■ラベンダーの大地
  // <span class="font_p">［▼2］</span>対戦相手のユニットがアタックした時、あなたの紫ゲージが2以下の場合、あなたのユニットを1体選ぶ。それの行動権を回復する。
  // <span class="font_p">［▲3］</span>対戦相手のユニットがアタックした時、あなたの紫ゲージが3以上の場合、あなたの全てのユニットの行動権を回復する。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    ((stack.processing.owner.purple ?? 0) >= 3
      ? stack.processing.owner.field.length > 0
      : EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner)),
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    const all = (owner.purple ?? 0) >= 3;
    await System.show(
      stack,
      'ラベンダーの大地',
      all ? '味方全体の行動権を回復' : '味方1体の行動権を回復'
    );
    const targets = all
      ? owner.field
      : await EffectHelper.pickUnit(
          stack,
          owner,
          unit => unit.owner === owner && !unit.leaving,
          '行動権を回復するユニットを選択してください'
        );
    for (const unit of targets) Effect.activate(stack, stack.processing, unit, true);
  },
};
