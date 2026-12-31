import { Effect, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-230 自由への先導者
export const effects: CardEffects = {
  // ■自由への先導者
  // 対戦相手のユニットがフィールドに出た時、対戦相手のCPを+1する。あなたのCPを+2する。あなたはカードを1枚引く。
  checkDrive: stack => stack.source === stack.processing.owner.opponent,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '自由への先導者', '対戦相手のCP+1\nCP+2\nカードを1枚引く');
    Effect.modifyCP(stack, stack.processing, owner.opponent, 1);
    Effect.modifyCP(stack, stack.processing, owner, 2);
    EffectTemplate.draw(owner, stack.core);
  },
};
