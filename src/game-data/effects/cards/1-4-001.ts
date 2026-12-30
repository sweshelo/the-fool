import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';
import { Color } from '@/submodule/suit/constant/color';

export const effects: CardEffects = {
  async onDriveSelf(stack: StackWithCard<Unit>) {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.some(unit => unit.catalog.color === Color.YELLOW)) {
      await System.show(stack, 'エレメント・アリエス', '【次元干渉／コスト3】を得る');
      Effect.keyword(stack, self, self, '次元干渉', { cost: 3 });
    }
    if (
      owner.field.some(unit => unit.catalog.color === Color.BLUE) &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    ) {
      await System.show(stack, 'エレメント・アリエス', '【沈黙】を付与');
      const [target] = await EffectHelper.pickUnit(
        stack,
        owner,
        'opponents',
        '沈黙を与えるユニットを選択してください'
      );
      Effect.keyword(stack, self, target, '沈黙');
    }
  },
};
