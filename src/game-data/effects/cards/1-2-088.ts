import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-088 シャイニングアロー
export const effects: CardEffects = {
  // ■シャイニングアロー
  // あなたがプレイヤーアタックを受けた時、あなたのライフが3以下の場合、全てのコスト3以下のユニットを消滅させる。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.processing.owner.life.current <= 3 &&
    stack.core.players.flatMap(player => player.field).some(unit => unit.catalog.cost <= 3),
  onPlayerAttack: async (stack: StackWithCard) => {
    await System.show(stack, 'シャイニングアロー', 'コスト3以下の全ユニットを消滅');
    for (const unit of stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.cost <= 3))
      Effect.delete(stack, stack.processing, unit);
  },
};
