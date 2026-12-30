import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-035 安らぎの炎
export const effects: CardEffects = {
  // ■安らぎの炎
  // あなたのターン開始時、対戦相手の全てのユニットに、BPが3000になるようにそれぞれダメージを与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.field.some(unit => unit.currentBP > 3000),
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '安らぎの炎', '敵全体にBP3000になるようダメージ');
    for (const unit of owner.opponent.field.filter(unit => unit.currentBP > 3000))
      Effect.damage(stack, stack.processing, unit, unit.currentBP - 3000);
  },
};
