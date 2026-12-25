//! ルール処理。`src/package/core` の対応する関数と同じ順序で処理する。

use crate::agent::{Agent, Flow, Stop};
use crate::cards::{self, Db, Effect, Kind};
use crate::state::*;

pub const MAX_HAND: usize = 7;
pub const MAX_FIELD: usize = 5;
pub const MAX_TRIGGER: usize = 4;
const LAST_ROUND: i32 = 10;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Event {
    Drive,
    ClockUp,
    Overclock,
    Attack,
    Block,
    Battle,
    PlayerAttack,
    Win,
    Damage,
    Break,
    Bounce,
    Handes,
    Lost,
    Move,
    ModifyCp,
    TurnStart,
    TurnEnd,
    Intercept,
    Trigger,
    /// 名前が `_` で始まる内部用イベント。反応するカードはない
    Internal,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Ref {
    None,
    Player(u8),
    Card(u8),
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Cause {
    None,
    Effect,
    Battle,
    Damage,
    System,
}

pub struct Stack {
    pub id: u16,
    pub event: Event,
    pub source: Ref,
    pub target: Ref,
    pub cause: Cause,
    pub children: Vec<Stack>,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Action {
    TriggerSet(u8),
    Override(u8, u8),
    UnitDrive(u8),
    Attack(u8),
    TurnEnd,
}

pub struct Game<'a, A: Agent> {
    pub state: &'a mut State,
    pub db: &'a Db,
    pub agent: &'a mut A,
    /// TS 版の `core.stack`
    pending: Vec<Stack>,
}

impl<'a, A: Agent> Game<'a, A> {
    pub fn new(state: &'a mut State, db: &'a Db, agent: &'a mut A) -> Self {
        Self {
            state,
            db,
            agent,
            pending: Vec::new(),
        }
    }

    // ---- 参照 ----

    pub fn info(&self, uid: u8) -> &'a cards::Info {
        &self.db.cards[self.state.card(uid).catalog as usize]
    }

    pub fn owner(&self, uid: u8) -> u8 {
        self.state.card(uid).owner
    }

    pub fn player(&self, index: u8) -> &Player {
        &self.state.players[index as usize]
    }

    fn player_mut(&mut self, index: u8) -> &mut Player {
        &mut self.state.players[index as usize]
    }

    /// 両プレイヤーのユニット（プレイヤー順）
    pub fn units(&self) -> List<u8, 16> {
        let mut all = List::default();
        for player in &self.state.players {
            player.field.iter().for_each(|&u| all.push(u));
        }
        all
    }

    pub fn stack(&mut self, event: Event, source: Ref, target: Ref, cause: Cause) -> Stack {
        self.state.stacks = self.state.stacks.wrapping_add(1);
        Stack {
            id: self.state.stacks,
            event,
            source,
            target,
            cause,
            children: Vec::new(),
        }
    }

    fn child(
        &mut self,
        parent: &mut Stack,
        event: Event,
        source: Ref,
        target: Ref,
        cause: Cause,
    ) -> u16 {
        let child = self.stack(event, source, target, cause);
        let id = child.id;
        parent.children.push(child);
        id
    }

    // ---- 効果 (src/game-data/effects/engine) ----

    pub fn shuffled<const N: usize>(&mut self, mut list: List<u8, N>) -> List<u8, N> {
        for i in (1..list.len()).rev() {
            let r = (self.agent.random() * (i + 1) as f64) as usize;
            list.swap(i, r);
        }
        list
    }

    pub fn pick_random(&mut self, from: &[u8]) -> Option<u8> {
        let mut list = Cards::default();
        from.iter().for_each(|&c| list.push(c));
        self.shuffled(list).first().copied()
    }

    /// 対戦相手のユニットを 1 体選ぶ。選べるユニットがいなければ `None`
    pub fn pick_opponent(&mut self, me: u8) -> Flow<Option<u8>> {
        let field = self.player(1 - self.owner(me)).field;
        if field.iter().all(|&u| self.state.card(u).leaving.is_some()) {
            return Ok(None);
        }
        let answer = self.agent.choose(&field, 1, false)?;
        Ok(answer.first().or(field.first()).copied())
    }

    pub fn draw(&mut self, player: u8) {
        if self.player(player).deck.is_empty() {
            self.rebuild_deck(player);
        }
        if self.player(player).hand.len() < MAX_HAND {
            let uid = self.player_mut(player).deck.remove(0);
            self.state.put(uid, Zone::Hand);
        }
    }

    fn rebuild_deck(&mut self, player: u8) {
        for uid in self.player(player).trash {
            self.state.cards[uid as usize].zone = Zone::Nowhere;
        }
        self.player_mut(player).trash.clear();
        let mut free = 0;
        for i in 0..40 {
            while self.state.cards[free].zone != Zone::Nowhere {
                free += 1;
            }
            self.state.cards[free] = Card {
                catalog: self.state.library[player as usize][i],
                owner: player,
                lv: 1,
                ..Card::default()
            };
            self.state.put(free as u8, Zone::Deck);
        }
        let deck = self.shuffled(self.player(player).deck);
        self.player_mut(player).deck = deck;
    }

    pub fn reinforce(&mut self, stack: &mut Stack, me: u8, kind: Kind) {
        let player = self.player(self.owner(me));
        if player.hand.len() >= MAX_HAND {
            return;
        }
        let found = player
            .deck
            .iter()
            .copied()
            .find(|&c| self.info(c).kind == kind);
        if let Some(uid) = found {
            self.relocate(stack, me, uid, Zone::Hand);
        }
    }

    /// Effect.move
    pub fn relocate(&mut self, stack: &mut Stack, source: u8, uid: u8, to: Zone) {
        let from = self.state.card(uid).zone;
        debug_assert_ne!(from, to);
        let owner = self.player(self.owner(uid));
        if to == Zone::Hand && owner.hand.len() >= MAX_HAND {
            return;
        }
        self.state.take(uid);
        self.state.card_mut(uid).reset();
        self.state.put(uid, to);
        let event = if from == Zone::Trigger && to == Zone::Trash {
            Event::Lost
        } else {
            Event::Move
        };
        self.child(stack, event, Ref::Card(source), Ref::Card(uid), Cause::None);
    }

    pub fn destroy(&mut self, stack: &mut Stack, source: u8, uid: u8, cause: Cause) {
        match self.state.card(uid).zone {
            Zone::Nowhere => {}
            Zone::Field => self.leave(stack, source, uid, Zone::Trash, Event::Break, cause),
            Zone::Hand => {
                self.state.take(uid);
                self.state.card_mut(uid).reset();
                self.state.put(uid, Zone::Trash);
                self.child(
                    stack,
                    Event::Handes,
                    Ref::Card(source),
                    Ref::Card(uid),
                    Cause::None,
                );
            }
            _ => self.relocate(stack, source, uid, Zone::Trash),
        }
    }

    pub fn bounce(&mut self, stack: &mut Stack, source: u8, uid: u8) {
        self.leave(stack, source, uid, Zone::Hand, Event::Bounce, Cause::None);
    }

    /// 離脱を予約する。実際の移動は、発生した Stack の解決後に行われる
    fn leave(
        &mut self,
        stack: &mut Stack,
        source: u8,
        uid: u8,
        to: Zone,
        event: Event,
        cause: Cause,
    ) {
        let leaving = self.state.card(uid).leaving;
        if matches!(leaving, Some((zone, _)) if zone == to) {
            return;
        }
        let id = self.child(stack, event, Ref::Card(source), Ref::Card(uid), cause);
        let by = leaving.map_or(id, |(_, by)| by);
        self.state.card_mut(uid).leaving = Some((to, by));
    }

    /// 破壊された場合に true
    pub fn damage(
        &mut self,
        stack: &mut Stack,
        source: u8,
        uid: u8,
        value: i32,
        cause: Cause,
    ) -> bool {
        if self.state.card(uid).leaving.is_none() {
            let delta = Delta {
                effect: Mod::Damage(value),
                turn_ends: 1,
                source: Some(source),
            };
            self.state.card_mut(uid).delta.push(delta);
        }
        self.child(
            stack,
            Event::Damage,
            Ref::Card(source),
            Ref::Card(uid),
            cause,
        );
        let card = self.state.card(uid);
        if card.current_bp() <= 0 && card.leaving.is_none() {
            self.destroy(stack, source, uid, Cause::Damage);
            return true;
        }
        false
    }

    /// `turn_ends` 回ターン終了を迎えるまでの BP 補正
    pub fn modify_bp(&mut self, stack: &mut Stack, source: u8, uid: u8, delta: Delta) {
        if self.state.card(uid).leaving.is_some() {
            return;
        }
        self.state.card_mut(uid).delta.push(delta);
        if self.state.card(uid).current_bp() <= 0 {
            self.destroy(stack, source, uid, Cause::Effect);
        }
    }

    pub fn keyword(&mut self, uid: u8, keyword: Keyword) {
        if self.state.card(uid).zone != Zone::Trash {
            let delta = Delta {
                effect: Mod::Keyword(keyword),
                ..Delta::default()
            };
            self.state.card_mut(uid).delta.push(delta);
        }
    }

    pub fn speed_move(&mut self, uid: u8) {
        let card = self.state.card_mut(uid);
        if !card.has(Keyword::Silence) {
            card.delta
                .retain(|d| d.effect != Mod::Keyword(Keyword::Restricted));
        }
    }

    pub fn modify_cp(&mut self, stack: &mut Stack, me: u8, player: u8, value: i32) {
        let cp = &mut self.player_mut(player).cp;
        *cp = (*cp + value).clamp(0, 12);
        self.child(
            stack,
            Event::ModifyCp,
            Ref::Card(me),
            Ref::Player(player),
            Cause::None,
        );
    }

    pub fn life_damage(&mut self, player: u8) {
        self.player_mut(player).life -= 1;
    }

    fn clock_up(&mut self, stack: &mut Stack, source: u8, uid: u8) {
        let bp = self.info(uid).bp;
        let card = self.state.card_mut(uid);
        if card.lv >= 3 {
            return;
        }
        card.lv += 1;
        card.delta.retain(|d| !matches!(d.effect, Mod::Damage(_)));
        card.bp += bp[card.lv as usize - 1] - bp[card.lv as usize - 2];
        let (lv, current) = (card.lv, card.current_bp());
        self.child(
            stack,
            Event::ClockUp,
            Ref::Card(source),
            Ref::Card(uid),
            Cause::None,
        );
        if current <= 0 {
            self.destroy(stack, uid, uid, Cause::System);
        } else if lv == 3 {
            self.child(
                stack,
                Event::Overclock,
                Ref::Card(source),
                Ref::Card(uid),
                Cause::None,
            );
        }
    }

    // ---- Stack の解決 (class/stack.ts) ----

    fn field_effects(&mut self, stack: &mut Stack) {
        for unit in self.units() {
            let effect = self.info(unit).effect;
            if effect.has_field_effect() && !self.state.card(unit).has(Keyword::Silence) {
                cards::field_effect(self, stack, unit);
            }
            self.refresh(unit);
            for target in self.units() {
                let card = self.state.card(target);
                if card.current_bp() <= 0 && card.leaving.is_none() {
                    self.destroy(stack, unit, target, Cause::Effect);
                }
            }
        }
    }

    pub fn evaluate(&self, formula: Formula, uid: u8) -> i32 {
        let owner = self.player(self.owner(uid));
        match formula {
            Formula::LifeX1000 => owner.life * 1000,
            Formula::InsectsX2000 => {
                owner.field.iter().filter(|&&u| self.info(u).insect).count() as i32 * 2000
            }
        }
    }

    fn refresh(&mut self, uid: u8) {
        for i in 0..self.state.card(uid).delta.len() {
            if let Mod::Dynamic(formula, _) = self.state.card(uid).delta[i].effect {
                let value = self.evaluate(formula, uid);
                self.state.card_mut(uid).delta[i].effect = Mod::Dynamic(formula, value);
            }
        }
    }

    /// 自身に起きたイベントへの反応
    fn self_effect(&mut self, stack: &mut Stack, uid: u8) -> Flow {
        cards::on_self(self, stack, uid)?;
        self.field_effects(stack);
        self.resolve_children(stack)
    }

    pub fn resolve(&mut self, stack: &mut Stack, only_self: bool) -> Flow {
        let turn = self.state.turn_player();
        let order = [turn, 1 - turn];
        let fields = order.map(|p| self.player(p).field);

        if stack.event == Event::Overclock {
            let Ref::Card(uid) = stack.target else {
                return Ok(());
            };
            let on_field = self.state.on_field(uid);
            let card = self.state.card_mut(uid);
            if card.lv != 3 || card.overclocked || !on_field {
                return Ok(());
            }
            card.overclocked = true;
            card.active = true;
            card.delta
                .retain(|d| d.effect != Mod::Keyword(Keyword::Restricted));
        }

        // イベントの当事者
        let parties = match (stack.event, stack.source, stack.target) {
            (Event::PlayerAttack, Ref::Card(uid), _) => [Some(uid), None],
            (Event::Battle, Ref::Card(a), Ref::Card(b)) => [Some(a), Some(b)],
            (_, _, Ref::Card(uid)) if self.info(uid).kind == Kind::Unit => [Some(uid), None],
            _ => [None, None],
        };
        for uid in parties.into_iter().flatten() {
            if stack.event == Event::Battle && !self.state.on_field(uid) {
                return Ok(());
            }
            if !self.state.card(uid).has(Keyword::Silence) {
                self.self_effect(stack, uid)?;
            }
        }
        if only_self {
            return Ok(());
        }

        // フィールド（移植済みカードに他者のイベントへ反応するユニットはいない）
        for field in fields {
            for &unit in field.iter() {
                if self.state.on_field(unit) && !self.state.card(unit).has(Keyword::Silence) {
                    self.field_effects(stack);
                    self.resolve_children(stack)?;
                }
            }
        }

        // トリガー
        for player in order {
            let mut index = 0;
            while let Some(&uid) = self.player(player).trigger.get(index) {
                if self.info(uid).kind != Kind::Trigger {
                    index += 1;
                    continue;
                }
                let fired = self.fire_trigger(stack, uid)?;
                self.resolve_children(stack)?;
                if !fired {
                    index += 1;
                }
            }
        }

        // インターセプト: 両者が続けて見送るまで交互に尋ねる
        let mut passed = 0;
        let mut index = 0;
        while passed < 2 {
            passed = if self.offer_intercept(stack, order[index % 2])? {
                0
            } else {
                passed + 1
            };
            self.resolve_children(stack)?;
            index += 1;
        }

        if stack.event == Event::TurnEnd {
            for player in order {
                let Player { field, hand, .. } = *self.player(player);
                for &uid in field.iter().chain(hand.iter()) {
                    self.state.card_mut(uid).delta.retain(|d| {
                        let expired = d.turn_ends == 1;
                        d.turn_ends = d.turn_ends.saturating_sub(1);
                        !expired
                    });
                }
            }
        }

        loop {
            self.field_effects(stack);
            if stack.children.is_empty() {
                break;
            }
            self.resolve_children(stack)?;
        }
        self.check_life()
    }

    fn check_life(&mut self) -> Flow {
        let alive = |p: u8| self.player(p).life > 0;
        if alive(0) && alive(1) {
            return Ok(());
        }
        let winner = (0..2).find(|&p| alive(p));
        self.state.over = Some(GameOver {
            winner,
            by_limit: false,
        });
        Err(Stop::GameOver)
    }

    fn resolve_children(&mut self, stack: &mut Stack) -> Flow {
        if stack.children.is_empty() {
            return Ok(());
        }
        let mut children = std::mem::take(&mut stack.children);
        // 同時に発生した同種のイベントには、本人以外は 1 度しか反応しない
        let mut seen = [[false; 2]; 3];
        for child in &mut children {
            let once = match child.event {
                Event::Handes => Some(0),
                Event::Damage => Some(1),
                Event::Lost => Some(2),
                _ => None,
            };
            let repeated = match (once, child.target) {
                (Some(event), Ref::Card(uid)) => {
                    std::mem::replace(&mut seen[event][self.owner(uid) as usize], true)
                }
                _ => false,
            };
            self.resolve(child, repeated)?;
        }
        for child in &children {
            if let Ref::Card(uid) = child.target {
                match self.state.card(uid).leaving {
                    Some((zone, by)) if by == child.id => self.move_unit(uid, zone),
                    _ => {}
                }
            }
        }
        Ok(())
    }

    fn move_unit(&mut self, uid: u8, to: Zone) {
        if !self.state.on_field(uid) {
            return;
        }
        self.state.take(uid);
        self.state.card_mut(uid).reset();
        let overflow = to == Zone::Hand && self.player(self.owner(uid)).hand.len() >= MAX_HAND;
        self.unmount(uid);
        self.state.put(uid, if overflow { Zone::Trash } else { to });
    }

    /// フィールドを離れるユニットのフィールド効果を取り除く
    fn unmount(&mut self, source: u8) {
        for unit in self.units() {
            let card = self.state.card_mut(unit);
            card.delta
                .retain(|d| d.turn_ends > 0 || d.source != Some(source));
            if card.current_bp() <= 0 && card.leaving.is_none() {
                let mut stack =
                    self.stack(Event::Internal, Ref::Card(source), Ref::None, Cause::None);
                self.destroy(&mut stack, unit, unit, Cause::System);
                self.pending.push(stack);
            }
        }
    }

    fn fire_trigger(&mut self, stack: &mut Stack, uid: u8) -> Flow<bool> {
        if !cards::can_react(self, stack, uid) {
            return Ok(false);
        }
        self.state.take(uid);
        self.state.put(uid, Zone::Called);
        cards::react(self, stack, uid)?;
        self.discard_called(uid);
        self.child(
            stack,
            Event::Trigger,
            Ref::Player(self.owner(uid)),
            Ref::Card(uid),
            Cause::None,
        );
        Ok(true)
    }

    fn discard_called(&mut self, uid: u8) {
        self.state.take(uid);
        self.state.card_mut(uid).reset();
        self.state.put(uid, Zone::Trash);
    }

    fn offer_intercept(&mut self, stack: &mut Stack, player: u8) -> Flow<bool> {
        let Player {
            trigger, field, cp, ..
        } = *self.player(player);
        let mut options: List<u8, 8> = List::default();
        for &uid in trigger.iter() {
            let info = self.info(uid);
            if info.kind == Kind::Intercept
                && info.cost <= cp
                && (info.color == cards::COLORLESS
                    || field.iter().any(|&u| self.info(u).color == info.color))
                && cards::can_react(self, stack, uid)
            {
                options.push(uid);
            }
        }
        if options.is_empty() {
            return Ok(false);
        }
        let Some(&uid) = self.agent.choose(&options, 1, true)?.first() else {
            return Ok(false);
        };
        self.state.take(uid);
        self.state.put(uid, Zone::Called);
        self.player_mut(player).cp -= self.info(uid).cost;
        cards::react(self, stack, uid)?;
        self.discard_called(uid);
        self.child(
            stack,
            Event::Intercept,
            Ref::Player(player),
            Ref::Card(uid),
            Cause::None,
        );
        Ok(true)
    }

    fn resolve_pending(&mut self) -> Flow {
        while let Some(mut stack) = self.pending.pop() {
            self.resolve(&mut stack, false)?;
        }
        Ok(())
    }

    fn push(&mut self, event: Event, source: Ref, target: Ref) {
        let stack = self.stack(event, source, target, Cause::None);
        self.pending.push(stack);
    }

    fn resolve_now(&mut self, event: Event, source: Ref, target: Ref) -> Flow {
        let mut stack = self.stack(event, source, target, Cause::None);
        self.resolve(&mut stack, false)
    }

    // ---- 操作 (operations/*.ts) ----

    pub fn start(&mut self) -> Flow {
        for player in 0..2 {
            (0..4).for_each(|_| self.draw(player));
        }
        self.state.turn = 1;
        let player = self.state.turn_player();
        self.player_mut(player).cp = 2;
        self.begin_turn()
    }

    fn begin_turn(&mut self) -> Flow {
        let player = self.state.turn_player();
        self.push(Event::TurnStart, Ref::Player(player), Ref::None);
        self.resolve_pending()
    }

    pub fn act(&mut self, action: Action) -> Flow {
        let player = self.state.turn_player();
        match action {
            Action::TriggerSet(uid) => {
                self.state.take(uid);
                self.state.put(uid, Zone::Trigger);
            }
            Action::Override(parent, uid) => {
                self.state.card_mut(parent).lv += 1;
                self.state.take(uid);
                self.state.card_mut(uid).reset();
                self.state.put(uid, Zone::Trash);
                if self.player(player).hand.len() < MAX_HAND {
                    self.draw(player);
                }
            }
            Action::UnitDrive(uid) => self.pay_and_drive(player, uid)?,
            Action::Attack(uid) => self.attack(uid)?,
            Action::TurnEnd => self.end_turn()?,
        }
        self.push(
            Event::Internal,
            Ref::Player(self.state.turn_player()),
            Ref::None,
        );
        self.resolve_pending()?;
        self.check_life()
    }

    /// 同色ユニットをトリガーゾーンに置いていれば、捨ててコストを 1 軽減できる
    fn mitigation(&self, player: u8, uid: u8) -> Option<u8> {
        let color = self.info(uid).color;
        let matches = |&c: &u8| self.info(c).color == color && self.info(c).kind == Kind::Unit;
        self.player(player).trigger.iter().copied().find(matches)
    }

    fn pay_and_drive(&mut self, player: u8, uid: u8) -> Flow {
        let mitigate = self.mitigation(player, uid);
        let mut cost = self.info(uid).cost;
        if let Some(card) = mitigate {
            if cost > 0 {
                self.discard_called(card);
            }
            cost -= 1;
        }
        self.player_mut(player).cp -= cost.max(0);

        self.state.take(uid);
        self.state.put(uid, Zone::Field);
        let bp = self.info(uid).bp;
        let card = self.state.card_mut(uid);
        card.active = true;
        card.bp = bp[card.lv as usize - 1];
        card.delta.clear();
        card.delta.push(Delta {
            effect: Mod::Keyword(Keyword::Restricted),
            ..Delta::default()
        });
        if card.lv == 3 {
            self.push(Event::Overclock, Ref::Card(uid), Ref::Card(uid));
        }
        let mut drive = self.stack(
            Event::Drive,
            Ref::Player(player),
            Ref::Card(uid),
            Cause::None,
        );
        self.child(
            &mut drive,
            Event::Internal,
            Ref::Player(player),
            Ref::None,
            Cause::None,
        );
        self.pending.push(drive);
        self.resolve_pending()
    }

    fn attack(&mut self, attacker: u8) -> Flow {
        let owner = self.owner(attacker);
        self.resolve_now(Event::Attack, Ref::Player(owner), Ref::Card(attacker))?;
        if !self.state.on_field(attacker) {
            return Ok(());
        }

        let blocker = self.block(attacker)?;
        let alive =
            |g: &Self| g.state.on_field(attacker) && blocker.map_or(true, |b| g.state.on_field(b));
        if alive(self) {
            if let Some(blocker) = blocker {
                self.resolve_now(Event::Battle, Ref::Card(attacker), Ref::Card(blocker))?;
            }
        }
        let survived = alive(self);
        self.state.card_mut(attacker).active = false;
        if !survived {
            return Ok(());
        }

        if let Some(blocker) = blocker {
            return self.battle(attacker, blocker);
        }
        self.life_damage(1 - owner);
        self.resolve_now(Event::Internal, Ref::Player(owner), Ref::Card(attacker))?;
        self.resolve_now(
            Event::PlayerAttack,
            Ref::Card(attacker),
            Ref::Player(1 - owner),
        )
    }

    fn block(&mut self, attacker: u8) -> Flow<Option<u8>> {
        if self.state.card(attacker).has(Keyword::Unblockable) {
            return Ok(None);
        }
        let mut options = self.player(1 - self.owner(attacker)).field;
        options.retain(|u| self.state.card(*u).active);
        if options.is_empty() {
            return Ok(None);
        }
        let blocker = self.agent.choose(&options, 1, true)?.first().copied();
        if let Some(uid) = blocker {
            self.resolve_now(Event::Block, Ref::Card(attacker), Ref::Card(uid))?;
        }
        Ok(blocker)
    }

    fn battle(&mut self, attacker: u8, blocker: u8) -> Flow {
        let bp = |g: &Self, u: u8| g.state.card(u).current_bp();
        let (winner, loser) = if bp(self, blocker) > bp(self, attacker) {
            (blocker, attacker)
        } else {
            (attacker, blocker)
        };
        let mut stack = self.stack(
            Event::Internal,
            Ref::Card(attacker),
            Ref::Card(blocker),
            Cause::None,
        );
        let received = bp(self, loser);
        let winner_breaks = if self.state.card(winner).lv >= 3 {
            self.damage(&mut stack, loser, winner, received, Cause::Battle)
        } else {
            bp(self, winner) == received
        };
        if self.state.card(loser).leaving.is_none() {
            self.destroy(&mut stack, winner, loser, Cause::Battle);
        }
        if winner_breaks && self.state.card(winner).leaving.is_none() {
            self.destroy(&mut stack, loser, winner, Cause::Battle);
        }
        self.resolve(&mut stack, false)?;

        if winner_breaks {
            return Ok(());
        }
        if winner == attacker && self.state.card(winner).has(Keyword::Penetrate) {
            self.life_damage(self.owner(loser));
        }
        if self.state.on_field(winner) {
            if self.state.card(winner).lv < 3 {
                let mut clock = self.stack(
                    Event::Internal,
                    Ref::Card(loser),
                    Ref::Card(winner),
                    Cause::None,
                );
                self.clock_up(&mut clock, loser, winner);
                self.resolve(&mut clock, false)?;
            }
            self.resolve_now(Event::Win, Ref::Card(loser), Ref::Card(winner))?;
        }
        Ok(())
    }

    fn end_turn(&mut self) -> Flow {
        let player = self.state.turn_player();
        self.push(Event::TurnEnd, Ref::Player(player), Ref::None);
        self.resolve_pending()?;
        for uid in self.player(player).field {
            if self.state.card(uid).has(Keyword::Fortitude) {
                self.state.card_mut(uid).active = true;
            }
        }
        self.push(Event::Internal, Ref::Player(player), Ref::None);
        self.resolve_pending()?;

        if self.state.turn as i32 == LAST_ROUND * 2 {
            let [a, b] = [0, 1].map(|p| self.player(p).life);
            let winner = if a == b { player } else { (b > a) as u8 };
            self.state.over = Some(GameOver {
                winner: Some(winner),
                by_limit: true,
            });
            return Err(Stop::GameOver);
        }

        self.state.turn += 1;
        let player = self.state.turn_player();
        let handicap = (self.state.turn == 2) as i32;
        self.player_mut(player).cp = (2 + self.state.round() - 1 + handicap).min(7);
        for _ in 0..2 {
            if self.player(player).hand.len() < MAX_HAND {
                self.draw(player);
            }
        }
        for uid in self.player(player).field {
            let card = self.state.card_mut(uid);
            if !card.has(Keyword::Bind) {
                card.active = true;
            }
            card.delta
                .retain(|d| d.effect != Mod::Keyword(Keyword::Restricted));
        }
        self.begin_turn()
    }

    // ---- 合法手 ----

    pub fn legal_actions(&self, out: &mut Vec<Action>) {
        out.clear();
        let index = self.state.turn_player();
        let player = self.player(index);
        for &uid in player.hand.iter() {
            let info = self.info(uid);
            if player.trigger.len() < MAX_TRIGGER {
                out.push(Action::TriggerSet(uid));
            }
            if self.state.card(uid).lv < 3 {
                let same = |&&c: &&u8| c != uid && self.info(c).name == info.name;
                if let Some(&other) = player.hand.iter().find(same) {
                    out.push(Action::Override(uid, other));
                }
            }
            if info.kind == Kind::Unit
                && player.field.len() < MAX_FIELD
                && info.cost - self.mitigation(index, uid).is_some() as i32 <= player.cp
            {
                out.push(Action::UnitDrive(uid));
            }
        }
        if self.state.turn > 1 {
            for &uid in player.field.iter() {
                let card = self.state.card(uid);
                if card.active && !card.has(Keyword::Restricted) {
                    out.push(Action::Attack(uid));
                }
            }
        }
    }
}

impl Effect {
    fn has_field_effect(self) -> bool {
        matches!(
            self,
            Effect::Salamander | Effect::ArmyAnt | Effect::GrasshopperGirl
        )
    }
}
