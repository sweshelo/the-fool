import { Card } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-131 パッシブスキル
export const effects: CardEffects = {
  // ■パッシブスキル
  // 対戦相手の効果によって対戦相手のCPが増加した時、対戦相手の全てのユニットの基本BPを1／2にする。そうした場合、ターン終了時まであなたの全てのユニットのBPを+10000する。
  checkModifyCP: stack => {
    const opponent = stack.processing.owner.opponent;
    return (
      stack.option?.type === 'cp' &&
      stack.option.value > 0 &&
      stack.source instanceof Card &&
      stack.source.owner === opponent &&
      stack.target === opponent &&
      opponent.field.some(unit => !unit.leaving)
    );
  },
  onModifyCP: async (stack: StackWithCard) => {
    const self = stack.processing;
    await System.show(stack, 'パッシブスキル', '敵全体の基本BPを1/2に\n味方全体のBP+10000');
    for (const unit of self.owner.opponent.field)
      Effect.modifyBP(stack, self, unit, -unit.bp / 2, { isBaseBP: true });
    for (const unit of self.owner.field)
      Effect.modifyBP(stack, self, unit, 10000, { event: 'turnEnd', count: 1 });
  },
};
