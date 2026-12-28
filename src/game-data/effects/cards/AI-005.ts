import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-005 爆走山車ゴウライ
// 【スピードムーブ】【狂戦士】
// ■ブレーキ故障中！
// このユニットがフィールドに出た時、可能ならば即時アタックする。
// このユニットがアタックした時、あなたのトリガーゾーンにあるカードをランダムで1枚破壊し、対戦相手のユニットからランダムで1体に4000ダメージを与える。
// あなたのトリガーゾーンにカードがない場合、代わりに戦闘終了時までこのユニットのBPを-4000する。
export const effects: CardEffects = {
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'ブレーキ故障中！', '【スピードムーブ】【狂戦士】即時アタック');
    Effect.speedMove(stack, self);
    Effect.keyword(stack, self, self, '狂戦士');
    await stack.core.attack(self);
  },
  onAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    const [fuel] = EffectHelper.random(owner.trigger);
    if (!fuel) {
      await System.show(stack, 'ブレーキ故障中！', '戦闘終了時までBP-4000');
      Effect.modifyBP(stack, self, self, -4000, { event: '_postBattle', count: 1 });
      return;
    }
    await System.show(stack, 'ブレーキ故障中！', '伏せ札を破壊し4000ダメージ');
    Effect.break(stack, self, fuel);
    EffectHelper.random(opponent.field).forEach(unit => Effect.damage(stack, self, unit, 4000));
  },
};
