import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-0-093 マジックブック
export const effects: CardEffects = {
  // ■マジックブック
  // あなたのユニットがフィールドに出た時、あなたの捨札にあるカードを1枚選ぶ。それを手札に加える。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      owner.trash.length > 0 &&
      owner.hand.length < stack.core.room.rule.player.max.hand
    );
  },
  onDrive: async (stack: StackWithCard) => {
    await System.show(stack, 'マジックブック', '捨札から1枚選んで回収');
    await EffectTemplate.revive(stack);
  },
};
