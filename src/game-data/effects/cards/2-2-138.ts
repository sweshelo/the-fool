import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-138 救出劇
export const effects: CardEffects = {
  // ■救出劇
  // 対戦相手のユニットがフィールドに出た時、【呪縛】の効果を発動しているあなたの全てのユニットの【呪縛】を取り除く。そうした場合、あなたの【呪縛】を取り除いたユニットの行動権を回復する。
  checkDrive: stack =>
    stack.source === stack.processing.owner.opponent &&
    stack.processing.owner.field.some(unit => unit.hasKeyword('呪縛')),
  onDrive: async (stack: StackWithCard) => {
    const owner = stack.processing.owner;
    await System.show(stack, '救出劇', '味方全体の【呪縛】を解除\n解除した味方の行動権を回復');
    for (const unit of owner.field.filter(unit => unit.hasKeyword('呪縛'))) {
      Effect.removeKeyword(stack, unit, '呪縛');
      Effect.activate(stack, stack.processing, unit, true);
    }
  },
};
