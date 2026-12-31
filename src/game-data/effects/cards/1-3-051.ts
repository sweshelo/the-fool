import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-051 暴走する魔剣
export const effects: CardEffects = {
  // ■暴走する魔剣
  // あなたのユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それを破壊する。そうした場合、対戦相手のトリガーゾーンにあるカードを2枚までランダムで破壊する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner) &&
      owner.opponent.trigger.length > 0
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '暴走する魔剣', '自ユニットを破壊\n相手のトリガーゾーンを2枚まで破壊');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);
    if (target.leaving?.destination === 'trash') {
      for (const card of EffectHelper.random(owner.opponent.trigger, 2))
        Effect.break(stack, self, card);
    }
  },
};
