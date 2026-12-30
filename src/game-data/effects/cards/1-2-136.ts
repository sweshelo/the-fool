import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-136 黒影王の巨手
export const effects: CardEffects = {
  // ■黒影王の巨手
  // あなたのユニットが戦闘した時、あなたのユニットを1体選ぶ。それを消滅させる。そうした場合、ターン終了時まで戦闘中の相手ユニットのBPを-4000する。
  checkBattle: stack =>
    !!EffectHelper.battleUnits(stack) &&
    EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, '黒影王の巨手', '味方1体を消滅\n戦闘相手のBP-4000');
    const owner = stack.processing.owner;
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      unit => unit.owner === owner && !unit.leaving,
      '消滅させるユニットを選択してください'
    );
    Effect.delete(stack, stack.processing, target);
    Effect.modifyBP(stack, stack.processing, battle.opponent, -4000, {
      event: 'turnEnd',
      count: 1,
    });
  },
};
