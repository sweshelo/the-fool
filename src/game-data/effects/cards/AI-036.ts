import type { CardEffects, StackWithCard } from '../schema/types';
import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-036 百角獣バロック
// 【不屈】
// ■百の角、千の枝
// このユニットがフィールドに出た時、対戦相手の全てのユニットの基本BPを、あなたのフィールドにあるユニットのコスト1種類につき1500下げる。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const types = new Set(owner.field.map(unit => unit.catalog.cost));
    const reduction = types.size * 1500;
    await EffectHelper.combine(stack, [
      {
        title: '不屈',
        description: 'ターン終了時に行動権を回復',
        effect: () => Effect.keyword(stack, self, self, '不屈'),
      },
      {
        title: '百の角、千の枝',
        description: '敵全体の基本BP-' + reduction,
        condition: owner.opponent.field.length > 0,
        effect: () => {
          for (const enemy of [...owner.opponent.field])
            Effect.modifyBP(stack, self, enemy, -reduction, { isBaseBP: true });
        },
      },
    ]);
  },
};
