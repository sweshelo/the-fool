import { Effect, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-1-070 ゾーントラップ
export const effects: CardEffects = {
  // ■ゾーントラップ
  // あなたがプレイヤーアタックを受けた時、対戦相手の全てのユニットの基本BPを-1000する。対戦相手のCPを-3する。
  checkPlayerAttack: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target === owner && (owner.opponent.field.length > 0 || owner.opponent.cp.current > 0)
    );
  },
  onPlayerAttack: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    await System.show(stack, 'ゾーントラップ', '敵全体の基本BP-1000\n対戦相手のCP-3');
    owner.opponent.field.forEach(unit =>
      Effect.modifyBP(stack, self, unit, -1000, { isBaseBP: true })
    );
    Effect.modifyCP(stack, self, owner.opponent, -3);
  },
};
