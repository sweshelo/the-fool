import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-320 アイラ・ブラン
export const effects: CardEffects = {
  // ■あ～そぼっ♪
  // このユニットがアタックした時、あなたのフィールドに【天使】ユニットが3体以上いる場合、あなたのCPを+1し、あなたのユニットを1体選ぶ。それの基本BPを+3000する。
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (owner.field.filter(unit => unit.catalog.species?.includes('天使')).length < 3) return;
    await EffectHelper.combine(stack, [
      {
        title: 'あ～そぼっ♪',
        description: 'CP+1',
        effect: () => Effect.modifyCP(stack, self, owner, 1),
      },
      {
        title: 'あ～そぼっ♪',
        description: '基本BP+3000',
        condition: EffectHelper.isUnitSelectable(stack.core, 'owns', owner),
        effect: async () => {
          const [target] = await EffectHelper.pickUnit(
            stack,
            owner,
            'owns',
            '基本BPを+3000するユニットを選択してください'
          );
          Effect.modifyBP(stack, self, target, 3000, { isBaseBP: true });
        },
      },
    ]);
  },
};
