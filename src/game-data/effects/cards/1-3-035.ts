import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-035 獅子王
export const effects: CardEffects = {
  // 【王の治癒力】
  // ■援軍／獣
  // このユニットがフィールドに出た時、【獣】ユニットのカードを1枚ランダムで手札に加える。
  // ■闘魂の呼応
  // このユニットがアタックした時、対戦相手のユニットを1体選ぶ。それにターン終了時まで【強制防御】（可能ならばブロックしなければならない）を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await EffectHelper.combine(stack, [
      {
        title: '王の治癒力',
        description: '自身のBP未満のダメージを受けない',
        effect: () => Effect.keyword(stack, self, self, '王の治癒力'),
      },
      {
        title: '援軍／獣',
        description: '【獣】を1枚引く',
        effect: () => EffectTemplate.reinforcements(stack, owner, { species: '獣' }),
      },
    ]);
  },

  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;

    await System.show(stack, '闘魂の呼応', '【強制防御】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【強制防御】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '強制防御', { event: 'turnEnd', count: 1 });
  },
};
