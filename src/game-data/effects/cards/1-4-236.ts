import { Unit } from '@/package/core/class/card';
import { EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-236 ジャックポット
export const effects: CardEffects = {
  // ■ジャックポット
  // 対戦相手のユニットがフィールドに出た時、そのユニットがコスト2以下の場合、対戦相手はカードを1枚引く。
  // 対戦相手のユニットがフィールドに出た時、そのユニットがコスト3以上の場合、あなたはカードを2枚引く。
  checkDrive: stack => stack.source.id === stack.processing.owner.opponent.id,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    if (!(stack.target instanceof Unit)) return;

    switch (stack.target.catalog.cost) {
      case 0:
      case 1:
      case 2:
        await System.show(stack, 'ジャックポット', '相手はカードを1枚引く');
        EffectTemplate.draw(owner.opponent, stack.core);
        break;
      default:
        await System.show(stack, 'ジャックポット', 'カードを2枚引く');
        EffectTemplate.draw(owner, stack.core);
        EffectTemplate.draw(owner, stack.core);
        break;
    }
  },
};
