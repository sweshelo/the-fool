import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-038 生誕祭
export const effects: CardEffects = {
  // ■生誕祭
  // 対戦相手のユニットがフィールドに出た時、対戦相手のフィールドにユニットが4体以上いる場合、あなたはカードを2枚引く。
  checkDrive: stack => {
    const opponent = stack.processing.owner.opponent;
    return stack.source.id === opponent.id && opponent.field.length >= 4;
  },
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, '生誕祭', 'カードを2枚引く');
    EffectTemplate.draw(stack.processing.owner, stack.core);
    EffectTemplate.draw(stack.processing.owner, stack.core);
  },
};
