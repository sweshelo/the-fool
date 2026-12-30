import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-028 残夢のグリーヴァ
export const effects: CardEffects = {
  // 【加護】
  // ■起動・永遠の悪夢
  // あなたは手札を1枚選んで捨てる。そうした場合、対戦相手のユニットを1体選ぶ。それに3000ダメージを与える。（この効果は1ターンに1度発動できる）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(stack, '加護', '【加護】を得る');
    Effect.keyword(stack, self, self, '加護');
  },

  isBootable: (core, self) =>
    self.owner.hand.length > 0 && EffectHelper.isUnitSelectable(core, 'opponents', self.owner),

  onBootSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '起動・永遠の悪夢', '手札を1枚選んで捨てる\n敵1体に3000ダメージ');
    const [discard] = await EffectHelper.selectCard(
      stack,
      owner,
      owner.hand,
      '捨てるカードを選択してください'
    );
    Effect.break(stack, self, discard);
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      'ダメージを与えるユニットを選択してください'
    );
    Effect.damage(stack, self, target, 3000);
  },
};
