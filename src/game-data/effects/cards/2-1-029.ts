import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-029 秘密のおもちゃ箱
export const effects: CardEffects = {
  // ■秘密のおもちゃ箱
  // あなたのターン開始時、対戦相手のトリガーゾーンの枚数があなたのトリガーゾーンの枚数より多い場合、あなたはカードを2枚引く。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && owner.opponent.trigger.length > owner.trigger.length;
  },
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '秘密のおもちゃ箱', 'カードを2枚引く');
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
