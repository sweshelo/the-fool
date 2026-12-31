import { Card, Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-181 メテオクラッシュ
export const effects: CardEffects = {
  // ■メテオクラッシュ
  // 対戦相手の効果によってあなたのユニットがダメージを受けた時、対戦相手のユニットを1体選ぶ。そのユニットに10000ダメージを与える。
  checkDamage: stack => {
    const owner = stack.processing.owner;
    return (
      stack.option?.type === 'damage' &&
      stack.option.cause === 'effect' &&
      stack.option.value > 0 &&
      stack.source instanceof Card &&
      stack.source.owner === owner.opponent &&
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onDamage: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'メテオクラッシュ', '10000ダメージ');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 10000);
  },
};
