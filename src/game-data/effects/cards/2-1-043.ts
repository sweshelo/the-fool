import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-043 ヴァルキリーの祈り
export const effects: CardEffects = {
  // ■ヴァルキリーの祈り
  // 対戦相手のターン時、効果によってあなたのユニットが破壊された時、対戦相手のコスト4以下のユニットを1体選ぶ。それを消滅させる。
  checkBreak: stack =>
    stack.target instanceof Unit &&
    stack.target.owner === stack.processing.owner &&
    EffectHelper.presence(stack, stack.target) === 'leaving' &&
    stack.core.getTurnPlayer() === stack.processing.owner.opponent &&
    EffectHelper.isBreakByEffect(stack) &&
    EffectHelper.isUnitSelectable(
      stack.core,
      unit =>
        unit.owner === stack.processing.owner.opponent && !unit.leaving && unit.catalog.cost <= 4,
      stack.processing.owner
    ),
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ヴァルキリーの祈り', 'コスト4以下の敵1体を消滅');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving && unit.catalog.cost <= 4,
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, stack.processing, target);
  },
};
