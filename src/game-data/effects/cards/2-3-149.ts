import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-149 リペアプラント
export const effects: CardEffects = {
  // ■リペアプラント
  // あなたの【機械】ユニットが戦闘によって破壊された時、破壊されたユニットを手札に2枚作成する。
  // あなたの【機械】ユニットが効果によって破壊された時、【機械】ユニットのカードを2枚ランダムで手札に加える。
  checkBreak: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      stack.target.catalog.species?.includes('機械') === true &&
      owner.hand.length < stack.core.room.rule.player.max.hand &&
      stack.option?.type === 'break' &&
      (stack.option.cause === 'battle' || EffectHelper.isBreakByEffect(stack))
    );
  },
  onBreak: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    const target = stack.target;
    if (!(target instanceof Unit) || stack.option?.type !== 'break') return;

    switch (stack.option.cause) {
      case 'battle': {
        await System.show(stack, 'リペアプラント', '破壊された【機械】を手札に2枚作成');
        EffectHelper.repeat(2, () => Effect.make(stack, owner, target));
        break;
      }
      case 'effect':
      case 'damage': {
        await System.show(stack, 'リペアプラント', '【機械】を2枚引く');
        EffectHelper.repeat(2, () =>
          EffectTemplate.reinforcements(stack, owner, { species: '機械' })
        );
        break;
      }
    }
  },
};
