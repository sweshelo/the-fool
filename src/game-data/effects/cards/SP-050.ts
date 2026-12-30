import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-050 ホーリーブラッド
export const effects: CardEffects = {
  // ■ホーリーブラッド
  // あなたのユニットがプレイヤーアタックに成功した時、あなたのライフを+1する。（ライフは9以上にはならない）
  checkPlayerAttack: stack =>
    stack.target === stack.processing.owner.opponent &&
    stack.processing.owner.life.current < stack.processing.owner.life.max,
  onPlayerAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ホーリーブラッド', 'ライフ+1');
    Effect.modifyLife(stack, stack.processing, owner, 1);
  },
};
