import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-2-146 風凪の太刀
export const effects: CardEffects = {
  // ■選略・風凪の太刀
  // あなたのユニットが戦闘した時、以下の効果から1つを選び発動する。
  // ①：ターン終了時まで戦闘しているあなたのユニットのBPを+3000する。
  // ②：対戦相手の全てのユニットの基本BPを-1000する。
  checkBattle: stack => EffectHelper.battleUnits(stack) !== undefined,
  onBattle: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    const units = EffectHelper.battleUnits(stack);
    if (!units) return;

    const choice = await EffectHelper.choice(stack, owner, '選略・風凪の太刀', [
      { id: '1', description: '戦闘中の自ユニットのBP+3000' },
      { id: '2', description: '相手全体の基本BP-1000' },
    ]);
    switch (choice) {
      case '1': {
        await System.show(stack, '選略・風凪の太刀', '戦闘中の自ユニットのBP+3000');
        Effect.modifyBP(stack, self, units.own, 3000, { event: 'turnEnd', count: 1 });
        break;
      }
      case '2': {
        await System.show(stack, '選略・風凪の太刀', '相手全体の基本BP-1000');
        for (const target of owner.opponent.field)
          Effect.modifyBP(stack, self, target, -1000, { isBaseBP: true });
        break;
      }
    }
  },
};
