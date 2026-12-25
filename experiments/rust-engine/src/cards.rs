//! 移植したカード。TS 版の 1 カード 1 ファイルに相当する部分。
//!
//! `System.show` / `await` が消え、選択は `?` で中断できる普通の関数呼び出しになる。

use crate::agent::{Agent, Flow};
use crate::engine::{Cause, Event, Game, Ref, Stack};
use crate::state::*;

pub const COLORLESS: u8 = 6;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Kind {
    Unit,
    Trigger,
    Intercept,
}

macro_rules! effects {
    ($($name:ident = $id:literal,)*) => {
        #[derive(Clone, Copy, PartialEq, Eq, Debug)]
        pub enum Effect { Vanilla, $($name,)* }
        impl Effect {
            fn parse(id: &str) -> Self {
                match id { "-" => Self::Vanilla, $($id => Self::$name,)* _ => panic!("未移植: {id}") }
            }
        }
    };
}

effects! {
    BloodHound = "1-0-001",
    BakuDaruman = "1-0-003",
    Goliath = "1-0-007",
    ValkyrieClara = "1-0-008",
    GoldenKomainu = "1-0-016",
    Jumpoo = "1-0-019",
    Kaim = "1-0-020",
    Raimaru = "1-0-021",
    SkullWalker = "1-0-028",
    Lina = "1-0-031",
    Gashadokuro = "1-0-034",
    TurboDevil = "1-0-102",
    Doris = "1-0-110",
    Kp = "1-0-114",
    Salamander = "1-1-072",
    ArmyAnt = "1-2-005",
    GrasshopperGirl = "1-2-119",
    Accord = "1-0-118",
    SpreadingFire = "1-0-121",
    RayOfLight = "1-0-122",
    Judgement = "1-0-088",
    Barrier = "1-0-096",
    Tailwind = "1-0-097",
    LightStep = "1-0-124",
    LostChild = "1-0-136",
}

pub struct Info {
    pub kind: Kind,
    pub color: u8,
    pub cost: i32,
    pub bp: [i32; 3],
    pub name: u16,
    pub insect: bool,
    pub effect: Effect,
}

pub struct Db {
    pub cards: Vec<Info>,
}

impl Db {
    /// `selfplay.ts --dump` が書き出す cards.txt を読む
    pub fn parse(text: &str) -> Self {
        let cards = text
            .lines()
            .map(|line| {
                let f: Vec<&str> = line.split(' ').collect();
                let int = |i: usize| f[i].parse::<i32>().unwrap();
                Info {
                    kind: match f[0] {
                        "unit" => Kind::Unit,
                        "trigger" => Kind::Trigger,
                        "intercept" => Kind::Intercept,
                        other => panic!("未対応の種別: {other}"),
                    },
                    color: int(1) as u8,
                    cost: int(2),
                    bp: [int(3), int(4), int(5)],
                    name: int(6) as u16,
                    insect: f[7] == "1",
                    effect: Effect::parse(f[8]),
                }
            })
            .collect();
        Self { cards }
    }
}

fn until_turn_end(value: i32) -> Delta {
    Delta {
        effect: Mod::Bp(value),
        turn_ends: 1,
        source: None,
    }
}

/// `on〜Self`
pub fn on_self<A: Agent>(g: &mut Game<A>, stack: &mut Stack, me: u8) -> Flow {
    let owner = g.owner(me);
    let opponent = 1 - owner;
    match (g.info(me).effect, stack.event) {
        (Effect::BloodHound, Event::Overclock) => {
            if let Some(target) = g.pick_opponent(me)? {
                g.damage(stack, me, target, 4000, Cause::Effect);
            }
        }
        (Effect::BakuDaruman, Event::Overclock) => {
            for target in g.player(opponent).field {
                g.damage(stack, me, target, 3000, Cause::Effect);
            }
        }
        (Effect::Goliath, Event::Overclock) | (Effect::Gashadokuro, Event::Break) => {
            g.life_damage(opponent);
        }
        (Effect::ValkyrieClara, Event::Drive) => g.keyword(me, Keyword::Unblockable),
        (Effect::GoldenKomainu, Event::Overclock) => {
            if let Some(target) = g.pick_opponent(me)? {
                g.state.card_mut(target).active = false;
            }
        }
        (Effect::Jumpoo, Event::Drive) => {
            if let Some(target) = g.pick_opponent(me)? {
                g.bounce(stack, me, target);
            }
        }
        (Effect::Kaim, Event::Drive) => g.reinforce(stack, me, Kind::Trigger),
        (Effect::Raimaru, Event::Drive) => g.keyword(me, Keyword::Fortitude),
        (Effect::SkullWalker, Event::Break) => {
            let mut units = g.player(owner).trash;
            units.retain(|c| g.info(*c).kind == Kind::Unit);
            if let Some(card) = g.pick_random(&units) {
                g.relocate(stack, me, card, Zone::Hand);
            }
        }
        (Effect::Lina, Event::Overclock) => {
            let Player { trash, hand, .. } = *g.player(owner);
            if !trash.is_empty() && hand.len() < crate::engine::MAX_HAND {
                for card in g.agent.choose(&trash, 1, false)?.iter().copied() {
                    g.relocate(stack, me, card, Zone::Hand);
                }
            }
        }
        (Effect::TurboDevil, Event::Drive) => g.speed_move(me),
        (Effect::TurboDevil, Event::Attack) => g.modify_bp(stack, me, me, until_turn_end(2000)),
        (Effect::Doris, Event::PlayerAttack) => g.reinforce(stack, me, Kind::Intercept),
        (Effect::Kp, Event::Overclock) => {
            for unit in g.units() {
                g.bounce(stack, me, unit);
            }
        }
        (Effect::GrasshopperGirl, Event::Drive) => g.keyword(me, Keyword::Penetrate),
        _ => {}
    }
    Ok(())
}

/// `fieldEffect`
pub fn field_effect<A: Agent>(g: &mut Game<A>, stack: &mut Stack, me: u8) {
    let mounted = |g: &Game<A>, uid: u8| {
        g.state
            .card(uid)
            .delta
            .iter()
            .any(|d| d.source == Some(me) && d.turn_ends == 0)
    };
    match g.info(me).effect {
        effect @ (Effect::Salamander | Effect::ArmyAnt) if !mounted(g, me) => {
            let formula = match effect {
                Effect::Salamander => Formula::LifeX1000,
                _ => Formula::InsectsX2000,
            };
            let effect = Mod::Dynamic(formula, g.evaluate(formula, me));
            g.state.card_mut(me).delta.push(Delta {
                effect,
                turn_ends: 0,
                source: Some(me),
            });
        }
        Effect::GrasshopperGirl => {
            for unit in g.player(g.owner(me)).field {
                if g.info(unit).insect && !mounted(g, unit) {
                    let delta = Delta {
                        effect: Mod::Bp(1000),
                        turn_ends: 0,
                        source: Some(me),
                    };
                    g.modify_bp(stack, me, unit, delta);
                }
            }
        }
        _ => {}
    }
}

fn own_unit<A: Agent>(g: &Game<A>, stack: &Stack, owner: u8) -> Option<u8> {
    [stack.source, stack.target]
        .into_iter()
        .find_map(|r| match r {
            Ref::Card(uid) if g.owner(uid) == owner => Some(uid),
            _ => None,
        })
}

/// トリガー・インターセプトの `check〜`
pub fn can_react<A: Agent>(g: &Game<A>, stack: &Stack, me: u8) -> bool {
    let owner = g.owner(me);
    let mine = stack.source == Ref::Player(owner);
    let (own, opponent) = (g.player(owner), g.player(1 - owner));
    match (g.info(me).effect, stack.event) {
        (Effect::Accord | Effect::Tailwind, Event::Drive) => mine,
        (Effect::SpreadingFire, Event::Break) => stack.cause == Cause::Battle,
        (Effect::RayOfLight, Event::Drive) => own.life <= 3 && mine,
        (Effect::Judgement, Event::Attack) => mine && !opponent.field.is_empty(),
        (Effect::Barrier, Event::Battle) => {
            own_unit(g, stack, owner).is_some_and(|uid| g.state.on_field(uid))
        }
        (Effect::LightStep, Event::Drive) => mine && own.hand.len() >= 2,
        (Effect::LostChild, Event::Drive) => mine && !opponent.hand.is_empty(),
        _ => false,
    }
}

/// トリガー・インターセプトの `on〜`
pub fn react<A: Agent>(g: &mut Game<A>, stack: &mut Stack, me: u8) -> Flow {
    let owner = g.owner(me);
    let opponent = 1 - owner;
    match g.info(me).effect {
        Effect::Accord => {
            for player in 0..2 {
                (0..2).for_each(|_| g.draw(player));
            }
        }
        Effect::SpreadingFire => (0..2).for_each(|player| g.life_damage(player)),
        Effect::RayOfLight => (0..3).for_each(|_| g.draw(owner)),
        Effect::Judgement => {
            for unit in g.player(opponent).field {
                g.state.card_mut(unit).active = false;
                if g.state.card(me).lv == 3 {
                    g.keyword(unit, Keyword::Bind);
                }
            }
        }
        Effect::Barrier => {
            if let Some(unit) = own_unit(g, stack, owner) {
                g.modify_bp(stack, me, unit, until_turn_end(3000));
            }
        }
        Effect::Tailwind => g.modify_cp(stack, me, owner, 4),
        Effect::LightStep => {
            let hand = g.player(owner).hand;
            let picks = g.agent.choose(&hand, 2, false)?;
            for card in hand.iter().copied().filter(|c| picks.contains(c)) {
                g.destroy(stack, me, card, Cause::Effect);
            }
            (0..3).for_each(|_| g.draw(owner));
        }
        Effect::LostChild => {
            let hand = g.player(opponent).hand;
            if let Some(card) = g.pick_random(&hand) {
                g.destroy(stack, me, card, Cause::Effect);
            }
        }
        _ => {}
    }
    Ok(())
}
