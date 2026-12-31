import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-133 光の再構築
export const effects: CardEffects = {
  // ■光の再構築
  // あなたのターン終了時、あなたのユニットを2体まで選ぶ。それの行動権を回復する。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'owns', owner);
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '光の再構築', '味方2体までの行動権を回復');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'owns',
      '行動権を回復するユニットを選択してください',
      2
    );
    targets.forEach(unit => Effect.activate(stack, self, unit, true));
  },
};
