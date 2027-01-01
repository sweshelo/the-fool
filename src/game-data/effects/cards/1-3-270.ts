import { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-3-270 スピリットアックス
export const effects: CardEffects = {
  // ■スピリットアックス
  // あなたのユニットが戦闘した時、ターン終了時までそれのBPを+［あなたのライフ×1000］する。
  // あなたのユニットがフィールドに出た時、それの基本BPを+［あなたの受けているライフダメージ×1000］する。
  checkBattle: stack => !!EffectHelper.battleUnits(stack),
  onBattle: async (stack: StackWithCard) => {
    const battle = EffectHelper.battleUnits(stack);
    if (!battle) return;

    await System.show(stack, 'スピリットアックス', 'BP+[ライフ×1000]');
    Effect.modifyBP(stack, stack.processing, battle.own, battle.own.owner.life.current * 1000, {
      event: 'turnEnd',
      count: 1,
    });
  },
  checkDrive: stack => {
    const owner = stack.processing.owner;
    return (
      stack.target instanceof Unit &&
      stack.target.owner === owner &&
      owner.life.current < owner.life.max &&
      EffectHelper.presence(stack, stack.target) === 'present'
    );
  },
  onDrive: async (stack: StackWithCard) => {
    const { processing, target } = stack;
    if (!(target instanceof Unit)) return;
    const life = processing.owner.life;
    await System.show(stack, 'スピリットアックス', '基本BP+[ライフダメージ×1000]');
    Effect.modifyBP(stack, processing, target, (life.max - life.current) * 1000, {
      isBaseBP: true,
    });
  },
};
