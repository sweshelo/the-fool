import { EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-350 ブリッツ・クリーク
export const effects: CardEffects = {
  // ■ブリッツ・クリーク
  // あなたのユニットがフィールドに出た時、［対戦相手の行動済ユニットの数×1］枚あなたはカードを引く。
  checkDrive: stack =>
    stack.source === stack.processing.owner &&
    stack.processing.owner.opponent.field.some(unit => !unit.active) &&
    stack.processing.owner.hand.length < stack.core.room.rule.player.max.hand,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, 'ブリッツ・クリーク', '[敵の行動済ユニット数×1]枚引く');
    const count = owner.opponent.field.filter(unit => !unit.active).length;
    EffectHelper.repeat(count, () => EffectTemplate.draw(owner, stack.core));
  },
};
