import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■幽天の鎮魂歌
  // あなたのユニットがフィールドに出た時、あなたのユニットを1体選ぶ。それを破壊する。そうした場合、あなたの捨札にあるインターセプトカードを1枚選ぶ。それを手札に加える。あなたの紫ゲージを+1する。
  checkDrive: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner.id === owner.id &&
      EffectHelper.isUnitSelectable(stack.core, 'owns', owner)
    );
  },

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(
      stack,
      '幽天の鎮魂歌',
      '味方を破壊\n捨札からインターセプトを回収\n紫ゲージ+1'
    );

    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '破壊するユニットを選択してください'
    );
    Effect.break(stack, self, target);

    const intercepts = owner.trash.filter(card => card.catalog.type === 'intercept');
    if (intercepts.length > 0) {
      const [card] = await EffectHelper.selectCard(
        stack,
        owner,
        intercepts,
        '手札に加えるインターセプトカードを選択してください'
      );
      Effect.move(stack, self, card, 'hand');
    }

    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
