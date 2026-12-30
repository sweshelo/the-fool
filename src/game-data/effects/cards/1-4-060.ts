import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-060 終末の日
export const effects: CardEffects = {
  // ■終末の日
  // ユニットがフィールドに出た時、全てのユニットを消滅させる。あなたは3ライフダメージを受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: stack => stack.core.players.flatMap(player => player.field).length > 0,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '終末の日', '全ユニットを消滅\n3ライフダメージ');
    for (const unit of stack.core.players.flatMap(player => player.field))
      Effect.delete(stack, stack.processing, unit);
    Effect.modifyLife(stack, stack.processing, owner, -3);
  },
};
