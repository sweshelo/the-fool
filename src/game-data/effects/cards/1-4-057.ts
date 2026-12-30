import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-057 マジカルハット
export const effects: CardEffects = {
  // ■マジカルハット
  // あなたのターン開始時、対戦相手のフィールドに行動済ユニットが2体以上いる場合、あなたはトリガーカードを2枚引く。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.field.filter(unit => !unit.active).length >= 2 &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'マジカルハット', 'トリガーカードを2枚引く');
    EffectHelper.repeat(2, () =>
      EffectTemplate.reinforcements(stack, owner, { type: ['trigger'] })
    );
  },
};
