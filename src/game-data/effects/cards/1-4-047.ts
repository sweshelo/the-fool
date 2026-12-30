import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-047 カプセルBOX
export const effects: CardEffects = {
  // ■カプセルBOX
  // （このインターセプトは5回使用すると捨札にいく）
  // あなたのターン開始時、あなたは手札を2枚選んで捨てる。そうした場合、あなたはカードを2枚引く。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner && stack.processing.owner.hand.length >= 2,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'カプセルBOX', '手札を2枚選んで捨てる\nカードを2枚引く');
    const targets = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください',
      2
    );
    if (targets.length !== 2) return;
    for (const card of targets) Effect.break(stack, stack.processing, card);
    EffectHelper.repeat(2, () => EffectTemplate.draw(owner, stack.core));
  },
};
