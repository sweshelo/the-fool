import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-003 奮迅のレオ
export const effects: CardEffects = {
  // ■エレメント・レオ
  // このユニットがフィールドに出た時、あなたのフィールドに［黄／緑］属性のユニットがいる場合、それぞれ以下の効果が発動する。
  // ●［黄］
  // 対戦相手のユニットを1体選ぶ。それに【呪縛】を与える。
  // ●［緑］
  // あなたのCPを+2する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const colors = owner.field.map(unit => unit.catalog.color);
    const filter = (unit: Unit) => unit.owner === owner.opponent && !unit.leaving;

    await EffectHelper.combine(stack, [
      {
        title: 'エレメント・レオ',
        description: '【呪縛】を与える',
        condition:
          colors.includes(Color.YELLOW) && EffectHelper.isUnitSelectable(stack.core, filter, owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            filter,
            '【呪縛】を与えるユニットを選択してください'
          );
          Effect.keyword(stack, self, target, '呪縛');
        },
      },
      {
        title: 'エレメント・レオ',
        description: 'CP+2',
        condition: colors.includes(Color.GREEN),
        effect: () => Effect.modifyCP(stack, self, owner, 2),
      },
    ]);
  },
};
