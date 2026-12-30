import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 1-2-027 ホーリードラゴン
export const effects: CardEffects = {
  // ■眠竜の言葉なき詩
  // 対戦相手のターン開始時、このユニットのレベルが2以下の場合、対戦相手のユニットを1体選ぶ。それの行動権を消費する。対戦相手のターン終了時、このユニットのレベルを+1する。
  // ■ホーリーボルト
  // このユニットがフィールドでレベル3にクロックアップした時、対戦相手の全ての行動済ユニットを消滅させる。
  onTurnStart: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.source !== owner.opponent || self.lv > 2) return;
    if (!EffectHelper.isUnitSelectable(stack.core, 'opponents', owner)) return;
    await System.show(stack, '眠竜の言葉なき詩', '行動権を消費');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      'opponents',
      '行動権を消費するユニットを選択してください'
    );
    Effect.activate(stack, self, target, false);
  },

  onTurnEnd: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    if (stack.source !== self.owner.opponent || self.lv >= 3) return;
    await System.show(stack, '眠竜の言葉なき詩', 'レベル+1');
    Effect.clock(stack, self, self, 1);
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const targets = self.owner.opponent.field.filter(unit => !unit.active);
    if (self.lv !== 3 || !targets.length) return;
    await System.show(stack, 'ホーリーボルト', '行動済ユニットを全て消滅');
    for (const unit of targets) Effect.delete(stack, self, unit);
  },
};
