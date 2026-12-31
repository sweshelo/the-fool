import type { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

async function setInTrigger(stack: StackWithCard<Unit>) {
  await System.show(stack, 'オウス・オブ・リベンジャー', 'トリガーゾーンにセット');
  Effect.bounce(stack, stack.processing, stack.processing, 'trigger');
}

// 2-3-008 ジェシカ・ザ・スレイヤー
export const effects: CardEffects = {
  // 【スピードムーブ】
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    await System.show(stack, 'スピードムーブ', '行動制限の影響を受けない');
    Effect.speedMove(stack, stack.processing);
  },

  // ■オウス・オブ・リベンジャー
  // このユニットが破壊または消滅した時、このユニットは捨札に送られる代わりにあなたのトリガーゾーンにセットされる。
  onBreakSelf: setInTrigger,
  onDeleteSelf: setInTrigger,
};
