import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-044 不撓不屈
export const effects: CardEffects = {
  // ■不撓不屈
  // 対戦相手のユニットがアタックした時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】あなたのユニットを1体選ぶ。それの行動権を回復し、ターン終了時までそれのBPを+1000する。
  // 【レベル2～3】あなたの全てのユニットの行動権を回復し、ターン終了時までBPを+3000する。
  checkAttack: stack =>
    stack.source === stack.processing.owner.opponent &&
    (stack.processing.lv === 1
      ? EffectHelper.isUnitSelectable(stack.core, 'owns', stack.processing.owner)
      : stack.processing.owner.field.length > 0),
  onAttack: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    switch (stack.processing.lv) {
      case 1: {
        await System.show(stack, '不撓不屈', '行動権を回復\nBP+1000');
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          unit => unit.owner === owner && !unit.leaving,
          '行動権を回復するユニットを選択してください'
        );
        Effect.activate(stack, stack.processing, target, true);
        Effect.modifyBP(stack, stack.processing, target, 1000, { event: 'turnEnd', count: 1 });
        break;
      }
      case 2:
      case 3:
        await System.show(stack, '不撓不屈', '味方全体の行動権を回復\nBP+3000');
        for (const unit of owner.field) {
          Effect.activate(stack, stack.processing, unit, true);
          Effect.modifyBP(stack, stack.processing, unit, 3000, { event: 'turnEnd', count: 1 });
        }
        break;
    }
  },
};
