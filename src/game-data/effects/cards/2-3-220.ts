import { type Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-3-220 春草のミラベル
export const effects: CardEffects = {
  // ■選略・穏やかな春風
  // このユニットがフィールドに出た時、以下の効果から1つを選び発動する。
  // ①：対戦相手のユニットを1体選ぶ。それの基本BPを-1000し、対戦相手のターン終了時まで【攻撃禁止】を与える。
  // ②：あなたのCPを-3する。そうした場合、対戦相手の全てのユニットの基本BPを-1000し、対戦相手のターン終了時まで【攻撃禁止】を与える。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    const weaken = (target: Unit) => {
      Effect.modifyBP(stack, self, target, -1000, { isBaseBP: true });
      Effect.keyword(stack, self, target, '攻撃禁止', {
        event: 'turnEnd',
        count: 1,
        onlyForOwnersTurn: true,
      });
    };

    const choice = await EffectHelper.choice(stack, owner, '選略・穏やかな春風', [
      {
        id: '1',
        description: '相手ユニットの基本BP-1000\n【攻撃禁止】を付与',
        condition: EffectHelper.isUnitSelectable(stack.core, 'opponents', owner),
      },
      {
        id: '2',
        description: 'CP-3\n相手全体の基本BP-1000、【攻撃禁止】を付与',
        condition: owner.cp.current >= 3 && owner.opponent.field.some(unit => !unit.leaving),
      },
    ]);
    switch (choice) {
      case '1': {
        await System.show(
          stack,
          '選略・穏やかな春風',
          '相手ユニットの基本BP-1000\n【攻撃禁止】を付与'
        );
        const [target] = await EffectHelper.pickUnit(
          stack,
          owner,
          'opponents',
          '基本BPを下げるユニットを選択してください'
        );
        weaken(target);
        break;
      }
      case '2': {
        await System.show(
          stack,
          '選略・穏やかな春風',
          'CP-3\n相手全体の基本BP-1000、【攻撃禁止】を付与'
        );
        Effect.modifyCP(stack, self, owner, -3);
        owner.opponent.field.forEach(weaken);
        break;
      }
    }
  },
};
