import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-090 大寒波
export const effects: CardEffects = {
  // ■大寒波
  // 対戦相手のユニットがフィールドに出た時、対戦相手のフィールドにユニットが4体以上いる場合、全てのユニットを破壊する。あなたは1ライフダメージを受ける。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.opponent.field.length >= 4,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '大寒波', '全ユニットを破壊\n1ライフダメージ');
    for (const unit of [...owner.opponent.field, ...owner.field])
      Effect.break(stack, stack.processing, unit);
    Effect.modifyLife(stack, stack.processing, owner, -1);
  },
};
