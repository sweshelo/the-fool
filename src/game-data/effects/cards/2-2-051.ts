import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

export const effects: CardEffects = {
  // ■選略・腐食する大地
  // あなたの青属性ユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手は自分の手札を1枚選ぶ。それを捨てる。
  // ②：対戦相手のレベル2以上のユニットを1体選ぶ。それを破壊する。
  checkDrive: (stack: StackWithCard): boolean => {
    const owner = stack.processing.owner;
    const filter = (unit: Unit) => unit.owner.id === owner.opponent.id && unit.lv >= 2;
    return (
      stack.target instanceof Unit &&
      stack.target.owner.id === owner.id &&
      stack.target.catalog.color === Color.BLUE &&
      (owner.opponent.hand.length > 0 || EffectHelper.isUnitSelectable(stack.core, filter, owner))
    );
  },

  onDrive: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const filter = (unit: Unit) => unit.owner.id === opponent.id && unit.lv >= 2;

    const choice = await EffectHelper.choice(stack, owner, '選略・腐食する大地', [
      { id: '1', description: '手札を1枚破壊', condition: opponent.hand.length > 0 },
      {
        id: '2',
        description: 'レベル2以上のユニットを破壊',
        condition: EffectHelper.isUnitSelectable(stack.core, filter, owner),
      },
    ]);

    switch (choice) {
      case '1': {
        await System.show(stack, '選略・腐食する大地', '手札を1枚破壊');
        const [card] = await EffectHelper.selectCard(
          stack,
          opponent,
          opponent.hand,
          '捨てるカードを選択してください'
        );
        Effect.break(stack, self, card);
        break;
      }
      case '2': {
        await System.show(stack, '選略・腐食する大地', 'レベル2以上のユニットを破壊');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          filter,
          '破壊するユニットを選択してください'
        );
        Effect.break(stack, self, target);
        break;
      }
    }
  },
};
