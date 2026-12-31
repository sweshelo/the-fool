import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-230 義勇馬エニフ
export const effects: CardEffects = {
  // ■闘いを呼ぶ者
  // 対戦相手のフィールドにいるユニット数があなたのフィールドにいるユニット数より多い場合、以下の効果が発動する。
  // このユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それにターン終了時まで【強制防御】を与える。
  // このユニットが戦闘に勝利した時、あなたはカードを1枚引く。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      owner.opponent.field.length <= owner.field.length ||
      !EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)
    )
      return;

    await System.show(stack, '闘いを呼ぶ者', '【強制防御】を付与');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '【強制防御】を与えるユニットを選択してください'
    );
    Effect.keyword(stack, self, target, '強制防御', { event: 'turnEnd', count: 1 });
  },

  onWinSelf: async (stack: StackWithCard<Unit>) => {
    const owner = stack.processing.owner;
    if (owner.opponent.field.length <= owner.field.length) return;

    await System.show(stack, '闘いを呼ぶ者', 'カードを1枚引く');
    EffectTemplate.draw(owner, stack.core);
  },
};
