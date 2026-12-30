import { Color } from '@/submodule/suit/constant/color';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-139 黄金色の世界
export const effects: CardEffects = {
  // ■黄金色の世界
  // あなたのターン開始時、フィールドに黄属性ユニットが4体以上いる場合、あなたの全てのユニットに【加護】と【次元干渉／コスト3】を与える。
  checkTurnStart: stack =>
    stack.source === stack.processing.owner &&
    stack.core.players
      .flatMap(player => player.field)
      .filter(unit => unit.catalog.color === Color.YELLOW).length >= 4,
  onTurnStart: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '黄金色の世界', '味方全体に【加護】と【次元干渉／コスト3】を与える');
    for (const unit of owner.field) {
      Effect.keyword(stack, stack.processing, unit, '加護');
      Effect.keyword(stack, stack.processing, unit, '次元干渉', { cost: 3 });
    }
  },
};
