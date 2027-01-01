import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-021 勇戦の騎士
export const effects: CardEffects = {
  // 【不屈】
  // ■逆境ソウル
  // このユニットがフィールドに出た時、このユニットの基本BPを+［あなたの受けているライフダメージ×1000］し、あなたのライフによって以下の効果が発動する。
  // 【5以下】このユニットに【秩序の盾】を与える。
  // 【3以下】あなたの全てのユニットに【貫通】を与える。
  // 【1以下】対戦相手の全てのユニットに【攻撃禁止】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const { max, current } = owner.life;

    await EffectHelper.combine(stack, [
      {
        title: '【不屈】',
        description: 'ターン終了時に行動権を回復',
        effect: () => Effect.keyword(stack, self, self, '不屈'),
      },
      {
        title: '逆境ソウル',
        description: '基本BP+[ライフダメージ×1000]',
        condition: current < max,
        effect: () =>
          Effect.modifyBP(stack, self, self, (max - current) * 1000, { isBaseBP: true }),
      },
      {
        title: '逆境ソウル',
        description: '自身に【秩序の盾】を与える',
        condition: current <= 5,
        effect: () => Effect.keyword(stack, self, self, '秩序の盾'),
      },
      {
        title: '逆境ソウル',
        description: '味方全体に【貫通】を与える',
        condition: current <= 3,
        effect: () => owner.field.forEach(unit => Effect.keyword(stack, self, unit, '貫通')),
      },
      {
        title: '逆境ソウル',
        description: '敵全体に【攻撃禁止】を与える',
        condition: current <= 1 && owner.opponent.field.length > 0,
        effect: () =>
          owner.opponent.field.forEach(unit => Effect.keyword(stack, self, unit, '攻撃禁止')),
      },
    ]);
  },
};
