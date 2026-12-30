import type { Unit } from '@/package/core/class/card';
import { Color } from '@/submodule/suit/constant/color';
import { Effect, EffectHelper, EffectTemplate } from '..';
import type { CardEffects, StackWithCard } from '../schema/types';

// PR-060 奉仕少女セツナ
export const effects: CardEffects = {
  // ■サポーター／舞姫
  // あなたのフィールドの【舞姫】ユニットのBPを+1000する。
  // ■ドジッ娘のおせっかい
  // このユニットがフィールドに出た時、あなたのフィールドに黄属性ユニットが3体以上いる場合、自身以外のあなたのユニットを2体選ぶ。そうした場合、それらの行動権を消費し、あなたのライフを+1する。（ライフは9以上にはならない）
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;

    const filter = (unit: Unit) => unit.owner === owner && unit !== self && !unit.leaving;
    await EffectHelper.combine(stack, [
      { title: 'サポーター／舞姫', description: '味方の【舞姫】のBP+1000', effect: () => {} }, // BP補正はfieldEffectで適用
      {
        title: 'ドジッ娘のおせっかい',
        description: '自身以外の味方2体の行動権を消費\nライフ+1',
        condition:
          owner.field.filter(unit => unit.catalog.color === Color.YELLOW).length >= 3 &&
          EffectHelper.isUnitSelectable(stack.core, filter, owner, 2),
        effect: async () => {
          const targets = await EffectHelper.pickUnit(
            stack,
            owner,
            filter,
            '行動権を消費するユニットを選択してください',
            2
          );
          if (targets.length !== 2) return;
          for (const unit of targets) Effect.activate(stack, self, unit, false);
          if (owner.life.current < 8) Effect.modifyLife(stack, self, owner, 1);
        },
      },
    ]);
  },

  fieldEffect: stack => EffectTemplate.supporter(stack, '舞姫', 1000),
};
