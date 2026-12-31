import { Effect, EffectHelper, EffectTemplate, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-231 窈窕たる世界
export const effects: CardEffects = {
  // ■窈窕たる世界
  // あなたのターン開始時、あなたのCPを+3する。あなたはカードを1枚引く。
  // 対戦相手のターン開始時、あなたのユニットを1体選ぶ。それの基本BPを+2000し、【秩序の盾】と【セレクトハック】を与える。
  checkTurnStart: stack => {
    const owner = stack.processing.owner;
    return (
      stack.source === owner ||
      (stack.source === owner.opponent && EffectHelper.isUnitSelectable(stack.core, 'owns', owner))
    );
  },
  onTurnStart: async (stack: StackWithCard) => {
    const self = stack.processing;
    const owner = self.owner;
    switch (stack.source) {
      case owner:
        await System.show(stack, '窈窕たる世界', 'CP+3\nカードを1枚引く');
        Effect.modifyCP(stack, self, owner, 3);
        EffectTemplate.draw(owner, stack.core);
        break;
      case owner.opponent: {
        await System.show(
          stack,
          '窈窕たる世界',
          '基本BP+2000\n【秩序の盾】と【セレクトハック】を付与'
        );
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'owns',
          '基本BPを上げるユニットを選択してください'
        );
        Effect.modifyBP(stack, self, target, 2000, { isBaseBP: true });
        Effect.keyword(stack, self, target, '秩序の盾');
        Effect.keyword(stack, self, target, 'セレクトハック');
        break;
      }
    }
  },
};
