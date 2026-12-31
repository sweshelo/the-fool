import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-099 ストームバスター
export const effects: CardEffects = {
  // ■ストームバスター
  // あなたのユニットがフィールドに出た時、対戦相手のユニットを1体選ぶ。それの基本BPを-3000する。あなたのCPを+1する。
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return stack.source === owner && EffectHelper.isUnitSelectable(stack.core, 'opponents', owner);
  },
  onDrive: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ストームバスター', '基本BP-3000\nCP+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '基本BPを下げるユニットを選択してください'
    );
    Effect.modifyBP(stack, self, target, -3000, { isBaseBP: true });
    Effect.modifyCP(stack, self, owner, 1);
  },
};
