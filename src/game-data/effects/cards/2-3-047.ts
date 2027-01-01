import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-047 忘れられた古城
export const effects: CardEffects = {
  // ■忘れられた古城
  // <span class="font_p">［▲1］</span>あなたがプレイヤーアタックを受けた時、あなたのライフが2以下で、あなたの紫ゲージが1以上の場合、お互いのプレイヤーのライフを+［あなたの紫ゲージ×1］する。あなたの紫ゲージを全て消費する。
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner &&
    stack.processing.owner.life.current <= 2 &&
    (stack.processing.owner.purple ?? 0) >= 1,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '忘れられた古城', 'お互いのライフ+[紫ゲージ×1]\n紫ゲージを全て消費');
    const value = owner.purple ?? 0;
    for (const player of stack.core.players)
      Effect.modifyLife(stack, stack.processing, player, value);
    await Effect.modifyPurple(stack, stack.processing, owner, -value);
  },
};
