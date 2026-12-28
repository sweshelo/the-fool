import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-036 百角獣バロック
// 【不屈】
// ■百の角、千の枝
// このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。あなたのフィールドにあるユニットのコスト1種類につき、それの基本BPを-1500する。
// ■森の分け前
// このユニットが戦闘に勝利した時、あなたの全てのユニットの基本BPを+1000する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await EffectHelper.combine(stack, [
      {
        title: '不屈',
        description: 'ターン終了時に行動権を回復',
        effect: () => Effect.keyword(stack, self, self, '不屈'),
      },
      {
        title: '百の角、千の枝',
        description: '基本BP-[味方のコストの種類数×1500]',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
        effect: async () => {
          const [unit] = await EffectHelper.pickUnit(
            stack,
            owner,
            'opponents',
            '基本BPを下げるユニットを選んでください。'
          );
          const costs = new Set(owner.field.map(unit => unit.catalog.cost));
          Effect.modifyBP(stack, self, unit, -1500 * costs.size, { isBaseBP: true });
        },
      },
    ]);
  },
  onWinSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, '森の分け前', '味方全体の基本BP+1000');
    owner.field.forEach(unit => Effect.modifyBP(stack, self, unit, 1000, { isBaseBP: true }));
  },
};
