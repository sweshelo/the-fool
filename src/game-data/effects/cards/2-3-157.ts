import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

const getOwnBattleUnit = (stack: StackWithCard): Unit | undefined =>
  [stack.source, stack.target].find(
    (object): object is Unit =>
      object instanceof Unit &&
      object.owner.id === stack.processing.owner.id &&
      stack.processing.owner.field.some(unit => unit.id === object.id)
  );

export const effects: CardEffects = {
  // ■恋残暑
  // あなたのユニットが戦闘した時、このカードのレベルによって以下の効果が発動する。
  // 【レベル1】ターン終了時まで戦闘中のあなたのユニットのBPを+2000する。あなたの紫ゲージを+1する。
  // 【レベル2】ターン終了時まで戦闘中のあなたのユニットのBPを+3000する。あなたの紫ゲージを+2する。
  // 【レベル3】ターン終了時まで戦闘中のあなたのユニットのBPを+4000する。あなたの紫ゲージを+3する。
  checkBattle: (stack: StackWithCard): boolean => getOwnBattleUnit(stack) !== undefined,

  onBattle: async (stack: StackWithCard): Promise<void> => {
    const self = stack.processing;
    const target = getOwnBattleUnit(stack);
    if (!target) return;

    const lv = Math.min(Math.max(self.lv, 1), 3);
    const bp = (lv + 1) * 1000;
    await System.show(stack, '恋残暑', `BP+${bp}\n紫ゲージ+${lv}`);
    Effect.modifyBP(stack, self, target, bp, { event: 'turnEnd', count: 1 });
    await Effect.modifyPurple(stack, self, self.owner, lv);
  },
};
