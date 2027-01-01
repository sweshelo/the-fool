import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-259 死出の冥銭
export const effects: CardEffects = {
  // ■死出の冥銭
  // 対戦相手のユニットがフィールドに出た時、対戦相手のCPを+［フィールドに出たユニットのコスト×2］する。そのユニットを破壊する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.target instanceof Unit &&
    EffectHelper.presence(stack, stack.target) === 'present',
  onDrive: async (stack: StackWithCard) => {
    if (!(stack.target instanceof Unit)) return;
    await System.show(stack, '死出の冥銭', '対戦相手のCP+[コスト×2]\nユニットを破壊');
    Effect.modifyCP(
      stack,
      stack.processing,
      stack.processing.owner.opponent,
      stack.target.catalog.cost * 2
    );
    Effect.break(stack, stack.processing, stack.target);
  },
};
