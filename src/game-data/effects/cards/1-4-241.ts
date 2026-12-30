import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-4-241 天災の孤島
export const effects: CardEffects = {
  // ■天災の孤島
  // ユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。あなたは［対戦相手のユニット数-1］ライフダメージを受ける。選んだユニット以外の全てのユニットを破壊する。（この効果によって受けたライフダメージでジョーカーゲージは増えない）
  checkDrive: stack =>
    EffectHelper.isUnitSelectable(stack.core, 'opponents', stack.processing.owner),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(
      stack,
      '天災の孤島',
      '[敵ユニット数-1]ライフダメージ\n選んだ敵以外の全ユニットを破壊'
    );
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner.opponent && !unit.leaving,
      '場に残すユニットを選択してください'
    );
    Effect.modifyLife(stack, stack.processing, owner, 1 - owner.opponent.field.length);
    for (const unit of stack.core.players.flatMap(player => player.field)) {
      if (unit !== target) Effect.break(stack, stack.processing, unit);
    }
  },
};
