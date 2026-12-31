import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-065 無限ループ
export const effects: CardEffects = {
  // ■無限ループ
  // あなたのユニットがフィールドに出た時、全てのユニットからランダムで1体に1000ダメージを与える。この効果を6回繰り返す。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players.some(player => player.field.some(unit => !unit.leaving)),
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, '無限ループ', 'ランダムなユニットに1000ダメージ×6');
    EffectHelper.repeat(6, () => {
      const [target] = EffectHelper.random(
        stack.core.players.flatMap(player => player.field).filter(unit => !unit.leaving)
      );
      if (target) Effect.damage(stack, self, target, 1000);
    });
  },
};
