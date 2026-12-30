import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-100 早撃ち勝負
export const effects: CardEffects = {
  // ■早撃ち勝負
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それらはお互いのユニットに等しいBPダメージを与えあう。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.presence(stack, stack.target) === 'present' &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },

  onDrive: async (stack: StackWithCard) => {
    const { processing, target } = stack;
    if (!(target instanceof Unit)) return;
    const owner = processing.owner;
    await System.show(stack, '早撃ち勝負', 'お互いにBPダメージ');
    const [enemy] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'ダメージを与えあうユニットを選択してください'
    );

    // 先にダメージを受けた側も、受ける前のBPで反撃する。
    const counterDamage = enemy.currentBP;
    Effect.damage(stack, processing, enemy, target.currentBP);
    Effect.damage(stack, processing, target, counterDamage);
  },
};
