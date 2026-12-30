import type { Unit } from '@/package/core/class/card';
import { Effect, EffectHelper, System } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-0-036 狂鬼イフリート
export const effects: CardEffects = {
  // ■歌舞伎閻舞
  // このユニットがフィールドに出た時、あなたの紫ゲージを+1する。対戦相手のフィールドにレベル2以上のユニットがいる場合、あなたの紫ゲージを追加で+1する。
  // ■カウンター・クロック
  // あなたがプレイヤーアタックを受けるたび、ユニットを1体選ぶ。それのレベルを+1する。
  // ■大見得斬り
  // このユニットのレベルが上がった時、あなたの紫ゲージを+1する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const bonus = owner.opponent.field.some(unit => unit.lv >= 2);
    await System.show(stack, '歌舞伎閻舞', bonus ? '紫ゲージ+2' : '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
    if (bonus) await Effect.modifyPurple(stack, self, owner, 1);
  },

  onPlayerAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (stack.target !== owner) return;
    const filter = (unit: Unit) => !unit.leaving;
    if (!EffectHelper.isUnitSelectable(stack.core, filter, owner)) return;
    await System.show(stack, 'カウンター・クロック', 'ユニット1体のレベル+1');
    const [target] = await EffectHelper.pickUnit(
      stack,
      owner,
      filter,
      'レベルを上げるユニットを選択してください'
    );
    Effect.clock(stack, self, target, 1);
  },

  onClockupSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    await System.show(stack, '大見得斬り', '紫ゲージ+1');
    await Effect.modifyPurple(stack, self, owner, 1);
  },
};
