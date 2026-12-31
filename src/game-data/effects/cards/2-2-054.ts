import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-054 森の演奏会
export const effects: CardEffects = {
  // ■森の演奏会
  // 対戦相手のユニットがフィールドに出た時、対戦相手の全てのユニットにターン終了時まで【攻撃禁止】を与える。あなたはカードを1枚引く。
  checkDrive: stack => stack.source === stack.processing.owner.opponent,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '森の演奏会', '敵全体に【攻撃禁止】を与える\nカードを1枚引く');
    for (const unit of owner.opponent.field)
      Effect.keyword(stack, stack.processing, unit, '攻撃禁止', { event: 'turnEnd', count: 1 });
    EffectTemplate.draw(owner, stack.core);
  },
};
