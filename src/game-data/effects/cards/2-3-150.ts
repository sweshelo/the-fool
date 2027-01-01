import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-150 ダミーギャラリー
export const effects: CardEffects = {
  // ■ダミーギャラリー
  // あなたのユニットがフィールドに出た時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】フィールドのユニットを1体選ぶ。それをあなたの手札に作成する。
  // 【レベル2～3】フィールドのユニットを1体選ぶ。それをあなたの手札に作成し、あなたのフィールドに【複製】する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      EffectHelper.isUnitSelectable(stack.core, 'all', owner) &&
      (owner.hand.length < stack.core.room.rule.player.max.hand ||
        (stack.processing.lv >= 2 && owner.field.length < stack.core.room.rule.player.max.field))
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    switch (self.lv) {
      case 1: {
        await System.show(stack, 'ダミーギャラリー', 'ユニットを手札に作成');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'all',
          '手札に作成するユニットを選択してください'
        );
        Effect.make(stack, owner, target);
        break;
      }
      case 2:
      case 3: {
        await System.show(stack, 'ダミーギャラリー', 'ユニットを手札に作成\nユニットを【複製】');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'all',
          '手札に作成し【複製】するユニットを選択してください'
        );
        Effect.make(stack, owner, target);
        await Effect.clone(stack, self, target, owner);
        break;
      }
    }
  },
};
