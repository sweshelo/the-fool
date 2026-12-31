import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-068 創造神の涙
export const effects: CardEffects = {
  // ■創造神の涙
  // 対戦相手のターン終了時、あなたのライフが4以上の場合、対戦相手のユニットを1体選ぶ。それの行動権を消費させる。
  // 対戦相手のターン終了時、あなたのライフが3以下の場合、対戦相手のユニットを2体まで選ぶ。それらの行動権を消費する。
  checkTurnEnd: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner.opponent &&
      EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    );
  },
  onTurnEnd: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const count = owner.life.current >= 4 ? 1 : 2;

    await System.show(stack, '創造神の涙', count === 1 ? '行動権を消費' : '2体まで行動権を消費');
    const targets = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください',
      count
    );
    for (const target of targets) Effect.activate(stack, self, target, false);
  },
};
