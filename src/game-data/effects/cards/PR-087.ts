import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-087 ジェノサイドストーム
export const effects: CardEffects = {
  // ■ジェノサイドストーム
  // あなたのユニットがプレイヤーアタックに成功した時、対戦相手の全てのユニットに4000ダメージを与える。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.length > 0,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ジェノサイドストーム', '敵全体に4000ダメージ');
    for (const unit of owner.opponent.field) Effect.damage(stack, stack.processing, unit, 4000);
  },
};
