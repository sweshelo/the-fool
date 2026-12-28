import type { CardEffects, StackWithCard } from '../schema/types';
import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';

// AI-060 祭りのあとさき
// ■祭りのあとさき
// 対戦相手のターン終了時、あなたのライフが対戦相手のライフより3以上少ない場合、お互いのプレイヤーはそれぞれ自分のユニットを1体選ぶ。選ばれたユニット以外の全てのユニットを持ち主の手札に戻す。
export const effects: CardEffects = {
  checkTurnEnd: (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    return (
      stack.source === opponent &&
      opponent.life.current - owner.life.current >= 3 &&
      (owner.field.length > 1 || opponent.field.length > 1)
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const opponent = owner.opponent;
    await System.show(stack, '祭りのあとさき', 'お互いに1体ずつ残して全てのユニットを手札に戻す');
    const keep = new Set<Unit>();
    for (const player of [owner, opponent]) {
      if (!EffectHelper.isUnitSelectable(stack.core, 'owns', player)) continue;
      const [unit] = await EffectHelper.pickUnit(
        stack,
        player,
        'owns',
        '場に残すユニットを選んでください。'
      );
      keep.add(unit);
    }
    for (const unit of [...owner.field, ...opponent.field])
      if (!keep.has(unit)) Effect.bounce(stack, self, unit);
  },
};
