import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-059 異端審問
export const effects: CardEffects = {
  // ■異端審問
  // <span class="font_p">［▲4］</span>あなたのユニットがフィールドに出た時、あなたの紫ゲージが4以上の場合、フィールドで最も多い属性以外のユニットを全て破壊する。あなたの紫ゲージを-4する。
  checkDrive: stack =>
    stack.source === stack.processing.owner && (stack.processing.owner.purple ?? 0) >= 4,
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '異端審問', '最も多い属性以外の全ユニットを破壊\n紫ゲージ-4');
    const groups = Map.groupBy(
      stack.core.players.flatMap(player => player.field),
      unit => unit.catalog.color
    );
    const most = Math.max(...Array.from(groups.values(), units => units.length));
    for (const units of groups.values()) {
      if (units.length === most) continue;
      for (const unit of units) Effect.break(stack, stack.processing, unit);
    }
    await Effect.modifyPurple(stack, stack.processing, owner, -4);
  },
};
