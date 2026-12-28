import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper } from '..';

// AI-005 爆走山車ゴウライ
// 【スピードムーブ】【狂戦士】
// ■ブレーキ故障中！
// このユニットがフィールドに出た時、可能ならば即時アタックする。
// このユニットがアタックした時、あなたのトリガーゾーンにあるカードをランダムで1枚破壊し、対戦相手のユニットからランダムで1体に4000ダメージを与える。
// あなたのトリガーゾーンにカードがない場合、代わりに戦闘終了時までこのユニットのBPを-4000する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await EffectHelper.combine(stack, [
      {
        title: 'スピードムーブ',
        description: '行動制限の影響を受けない',
        effect: () => Effect.speedMove(stack, self),
      },
      {
        title: '狂戦士',
        description: 'ターン開始時に強制的にアタックする',
        effect: () => Effect.keyword(stack, self, self, '狂戦士'),
      },
      {
        title: 'ブレーキ故障中！',
        description: '可能ならば即時アタック',
        effect: () => stack.core.attack(self),
      },
    ]);
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const hasFuel = owner.trigger.length > 0;
    await EffectHelper.combine(stack, [
      {
        title: 'ブレーキ故障中！',
        description: '戦闘終了時までBP-4000',
        condition: !hasFuel,
        effect: () => Effect.modifyBP(stack, self, self, -4000, { event: '_postBattle', count: 1 }),
      },
      {
        title: 'ブレーキ故障中！',
        description: 'トリガーゾーンのカードを1枚破壊',
        condition: hasFuel,
        effect: () =>
          EffectHelper.random(owner.trigger).forEach(card => Effect.break(stack, self, card)),
      },
      {
        title: 'ブレーキ故障中！',
        description: 'ランダムで4000ダメージ',
        condition: hasFuel && opponent.field.length > 0,
        effect: () =>
          EffectHelper.random(opponent.field).forEach(unit =>
            Effect.damage(stack, self, unit, 4000)
          ),
      },
    ]);
  },
};
