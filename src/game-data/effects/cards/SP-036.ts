import { type Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// SP-036 上忍炎威
export const effects: CardEffects = {
  // 【スピードムーブ】
  // ■上忍法・修羅壊炎
  // このユニットがプレイヤーアタックに成功した時、対戦相手のトリガーゾーンにあるカードを全て破壊する。そうした場合、このユニットを手札に戻す。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    await System.show(stack, 'スピードムーブ', '行動制限の影響を受けない');
    Effect.speedMove(stack, self);
  },

  onPlayerAttackSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (!owner.opponent.trigger.length) return;

    await System.show(
      stack,
      '上忍法・修羅壊炎',
      '相手のトリガーゾーンを全て破壊\n自身を手札に戻す'
    );
    for (const card of owner.opponent.trigger) Effect.break(stack, self, card);
    Effect.bounce(stack, self, self, 'hand');
  },
};
