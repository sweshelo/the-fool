import type { Player } from '@/package/core/class/Player';
import { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const canRecover = (owner: Player) => (unit: Unit) =>
  !unit.leaving && !unit.active && unit.owner === owner && unit.catalog.color === Color.YELLOW;
const canReturn = (owner: Player) => (unit: Unit) =>
  !unit.leaving && !unit.active && unit.owner === owner.opponent;

// 2-2-047 ライト・カーテン
export const effects: CardEffects = {
  // ■選略・ライト・カーテン
  // あなたの黄属性ユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：あなたのCPを-1する。そうした場合、あなたの黄属性ユニットを1体選ぶ。行動権を回復する。
  // ②：対戦相手の行動済ユニットを1体選ぶ。それを対戦相手の手札に戻す。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner &&
      stack.target instanceof Unit &&
      stack.target.catalog.color === Color.YELLOW &&
      ((owner.cp.current > Math.max(0, stack.processing.currentCost) &&
        EffectHelper.isUnitSelectable(stack.core, canRecover(owner), owner)) ||
        EffectHelper.isUnitSelectable(stack.core, canReturn(owner), owner))
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const choice = await EffectHelper.choice(stack, owner, '選略・ライト・カーテン', [
      {
        id: '1',
        description: 'CP-1\n黄属性の自ユニットの行動権を回復',
        condition:
          owner.cp.current >= 1 &&
          EffectHelper.isUnitSelectable(stack.core, canRecover(owner), owner),
      },
      {
        id: '2',
        description: '相手の行動済ユニットを手札に戻す',
        condition: EffectHelper.isUnitSelectable(stack.core, canReturn(owner), owner),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・ライト・カーテン',
          'CP-1\n黄属性の自ユニットの行動権を回復'
        );
        Effect.modifyCP(stack, self, owner, -1);
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          canRecover(owner),
          '行動権を回復するユニットを選択してください'
        );
        Effect.activate(stack, self, target, true);
        break;
      }
      case '2': {
        await System.show(stack, '選略・ライト・カーテン', '相手の行動済ユニットを手札に戻す');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          canReturn(owner),
          '手札に戻すユニットを選択してください'
        );
        Effect.bounce(stack, self, target, 'hand');
        break;
      }
    }
  },
};
