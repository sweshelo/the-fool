import { Unit } from '@/package/core/class/card';
import { Effect, System } from '..';
import { PermanentEffect } from '../engine/permanent';
import type { CardEffects, StackWithCard } from '../schema/types';

// 2-1-102 炎将アンドラス
export const effects: CardEffects = {
  // 【消滅効果耐性】
  // ■闘士／巨人
  // このユニットのBPはあなたの【巨人】ユニット1体につき+1000される。
  // ■呼応する闘志
  // あなたの【巨人】ユニットがアタックした時、ターン終了時まであなたの全ての【巨人】ユニットのBPを+1000する。
  onDriveSelf: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;

    await System.show(
      stack,
      '消滅効果耐性＆闘士／巨人',
      '【消滅効果耐性】を得る\nBP+[味方の【巨人】×1000]'
    );
    Effect.keyword(stack, self, self, '消滅効果耐性');
  },

  fieldEffect: stack => {
    const self = stack.processing;
    PermanentEffect.mount(self, {
      targets: ['self'],
      effectCode: '闘士／巨人',
      effect: (_, source) =>
        Effect.dynamicBP(
          stack,
          self,
          self,
          target =>
            target.owner.field.filter(unit => unit.catalog.species?.includes('巨人')).length * 1000,
          { source }
        ),
    });
  },

  onAttack: async (stack: StackWithCard<Unit>) => {
    const self = stack.processing;
    const owner = self.owner;
    if (
      stack.source !== owner ||
      !(stack.target instanceof Unit) ||
      !stack.target.catalog.species?.includes('巨人')
    )
      return;
    await System.show(stack, '呼応する闘志', '味方の【巨人】のBP+1000');
    for (const unit of owner.field.filter(unit => unit.catalog.species?.includes('巨人')))
      Effect.modifyBP(stack, self, unit, 1000, { event: 'turnEnd', count: 1 });
  },
};
