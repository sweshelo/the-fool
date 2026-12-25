//! verify <dir>            : TS 版が書き出した対局を 1 手ずつ再生し、状態が一致するか確かめる
//! bench <dir> <秒> <スレッド> <inline|tape> [vanilla]
//!                         : ランダム対ランダムのスループットを測る

use fool_engine_prototype::agent::*;
use fool_engine_prototype::cards::{Db, Effect, Kind};
use fool_engine_prototype::engine::{Action, Game};
use fool_engine_prototype::state::*;
use std::fmt::Write;
use std::time::{Duration, Instant};

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let dir = &args[1];
    let db = Db::parse(&std::fs::read_to_string(format!("{dir}/cards.txt")).unwrap());
    match args[0].as_str() {
        "verify" => verify(
            &db,
            &std::fs::read_to_string(format!("{dir}/games.txt")).unwrap(),
        ),
        "bench" => bench(&db, &args[2..]),
        other => panic!("不明なコマンド: {other}"),
    }
}

// ---- 差分テスト ----

struct Replay {
    randoms: std::vec::IntoIter<f64>,
    prompts: std::vec::IntoIter<(Vec<u8>, Vec<u8>)>,
    mismatch: Option<String>,
}

impl Agent for Replay {
    fn choose(&mut self, options: &[u8], _: usize, _: bool) -> Flow<Picks> {
        let mut picks = Picks::default();
        match self.prompts.next() {
            Some((expected, answer)) => {
                if expected != options {
                    self.mismatch = Some(format!("候補 TS={expected:?} Rust={options:?}"));
                }
                answer.iter().for_each(|&c| picks.push(c));
            }
            None => self.mismatch = Some(format!("TS にない選択 {options:?}")),
        }
        Ok(picks)
    }
    fn random(&mut self) -> f64 {
        self.randoms.next().unwrap_or_else(|| {
            self.mismatch = Some("TS より多く乱数を消費".into());
            0.0
        })
    }
}

fn uids(text: &str) -> Vec<u8> {
    text.split(',')
        .filter(|s| !s.is_empty())
        .map(|s| s.parse().unwrap())
        .collect()
}

fn snapshot(state: &State) -> String {
    let mut out = format!("{}", state.turn);
    let list = |cards: &[u8]| {
        cards
            .iter()
            .map(u8::to_string)
            .collect::<Vec<_>>()
            .join(",")
    };
    for p in &state.players {
        let field: Vec<String> = p
            .field
            .iter()
            .map(|&uid| {
                let u = state.card(uid);
                let (active, delta) = (u.active as u8, u.delta.len());
                format!(
                    "{uid}:{}:{}:{}:{active}:{delta}",
                    u.lv,
                    u.bp,
                    u.current_bp()
                )
            })
            .collect();
        write!(
            out,
            " {}|{}|{}|{}|{}|{}|{}",
            p.life,
            p.cp,
            list(&p.hand),
            field.join(","),
            list(&p.trigger),
            list(&p.trash),
            list(&p.deck)
        )
        .unwrap();
    }
    out
}

fn verify(db: &Db, text: &str) {
    let (mut games, mut failed, mut steps, mut endings) = (0, 0, 0, 0);
    let mut state: Option<State> = None;
    let mut ending: Option<(bool, Option<u8>)> = None;
    let mut lines = text.lines();
    while let Some(line) = lines.next() {
        let (tag, rest) = line.split_at(2.min(line.len()));
        match tag.trim() {
            "G" => {
                let f: Vec<&str> = rest.split(' ').collect();
                let deck = |s: &str| {
                    s.split(',')
                        .map(|v| v.parse().unwrap())
                        .collect::<Vec<u16>>()
                };
                state = Some(State::new(&[deck(f[1]), deck(f[2])], f[0].parse().unwrap()));
                games += 1;
            }
            "E" => {
                let (reason, winner) = rest.split_once(' ').unwrap();
                ending = Some((
                    reason == "limit",
                    winner.strip_prefix('p').map(|w| w.parse().unwrap()),
                ));
            }
            "A" => {
                let field = |line: Option<&str>| line.unwrap()[1..].trim().to_string();
                let randoms = field(lines.next());
                let prompts = field(lines.next());
                let expected = field(lines.next());
                let ending = ending.take();
                let Some(s) = state.as_mut() else { continue };
                let mut agent = Replay {
                    randoms: randoms
                        .split(',')
                        .filter(|s| !s.is_empty())
                        .map(|s| s.parse().unwrap())
                        .collect::<Vec<_>>()
                        .into_iter(),
                    prompts: prompts
                        .split(';')
                        .filter(|s| !s.is_empty())
                        .map(|s| s.split_once('/').map(|(a, b)| (uids(a), uids(b))).unwrap())
                        .collect::<Vec<_>>()
                        .into_iter(),
                    mismatch: None,
                };
                let (name, cards) = rest.split_once(' ').unwrap_or((rest, ""));
                let cards = uids(cards);
                let mut game = Game::new(s, db, &mut agent);
                let flow = match name {
                    "Start" => game.start(),
                    "TriggerSet" => game.act(Action::TriggerSet(cards[0])),
                    "Override" => game.act(Action::Override(cards[0], cards[1])),
                    "UnitDrive" => game.act(Action::UnitDrive(cards[0])),
                    "Attack" => game.act(Action::Attack(cards[0])),
                    "TurnEnd" => game.act(Action::TurnEnd),
                    other => panic!("未対応の操作: {other}"),
                };
                steps += 1;
                let mut problem = agent.mismatch.take();
                match ending {
                    // TS 版は決着後も残りの Stack を処理し続けるため、勝者と理由だけを比べる
                    Some((by_limit, winner)) => {
                        let expected = Some(GameOver { winner, by_limit });
                        if s.over != expected {
                            problem = Some(format!("決着 TS={expected:?} Rust={:?}", s.over));
                        }
                        endings += 1;
                    }
                    None => {
                        if flow.is_err() {
                            problem = Some(format!("Rust だけが決着 {:?}", s.over));
                        } else if agent.randoms.next().is_some() || agent.prompts.next().is_some() {
                            problem = Some("乱数か選択が余った".into());
                        }
                        let actual = snapshot(s);
                        if problem.is_none() && actual != expected {
                            problem = Some(format!("状態\n    TS   {expected}\n    Rust {actual}"));
                        }
                    }
                }
                if let Some(problem) = problem {
                    failed += 1;
                    if failed <= 5 {
                        println!("不一致 (試合 {games}, 操作 {rest}): {problem}");
                    }
                    state = None;
                }
            }
            _ => {}
        }
    }
    println!("{games} 試合 / {steps} 手を再生（決着まで比較 {endings}）: 不一致 {failed} 試合");
    std::process::exit((failed > 0) as i32);
}

// ---- 速度 ----

#[derive(Default)]
struct Totals {
    games: u64,
    decisions: u64,
    actions: u64,
    turns: u64,
    limits: u64,
}

fn bench(db: &Db, args: &[String]) {
    let limit = Duration::from_secs_f64(args[0].parse().unwrap());
    let threads: usize = args[1].parse().unwrap();
    let tape = args[2] == "tape";
    let vanilla = args.get(3).is_some_and(|a| a == "vanilla");
    let started = Instant::now();
    let totals = std::thread::scope(|scope| {
        let workers: Vec<_> = (0..threads)
            .map(|i| scope.spawn(move || play_for(db, limit, i as u64 + 1, tape, vanilla)))
            .collect();
        workers
            .into_iter()
            .map(|w| w.join().unwrap())
            .fold(Totals::default(), |a, b| Totals {
                games: a.games + b.games,
                decisions: a.decisions + b.decisions,
                actions: a.actions + b.actions,
                turns: a.turns + b.turns,
                limits: a.limits + b.limits,
            })
    });
    let seconds = started.elapsed().as_secs_f64();
    let per_game = |n: u64| n as f64 / totals.games as f64;
    println!(
        "{} {} threads={threads}: {:.0} games/s, {:.0} decisions/s, {:.3} us/decision/thread | 1試合あたり 判断 {:.1} 操作 {:.1} ターン {:.1} 時間切れ {:.0}%",
        args[2],
        if vanilla { "vanilla" } else { "subset" },
        totals.games as f64 / seconds,
        totals.decisions as f64 / seconds,
        seconds * 1e6 * threads as f64 / totals.decisions as f64,
        per_game(totals.decisions),
        per_game(totals.actions),
        per_game(totals.turns),
        per_game(totals.limits) * 100.0,
    );
    let mut state = State::new(&[vec![0; 40], vec![0; 40]], 0);
    let clones = 2_000_000u32;
    let started = Instant::now();
    for _ in 0..clones {
        state = std::hint::black_box(&state).clone();
    }
    println!(
        "盤面 {} バイト, 複製 {:.0} ns",
        std::mem::size_of::<State>(),
        started.elapsed().as_nanos() as f64 / clones as f64
    );
}

fn play_for(db: &Db, limit: Duration, seed: u64, tape: bool, vanilla: bool) -> Totals {
    let pool = |kind: Kind, effect: bool| -> Vec<u16> {
        (0..db.cards.len() as u16)
            .filter(|&i| {
                let card = &db.cards[i as usize];
                card.kind == kind && (card.effect != Effect::Vanilla) == effect
            })
            .collect()
    };
    let plain = pool(Kind::Unit, false);
    let mix = if vanilla {
        vec![(plain, 40)]
    } else {
        vec![
            (pool(Kind::Unit, true), 24),
            (plain, 4),
            (pool(Kind::Trigger, true), 5),
            (pool(Kind::Intercept, true), 7),
        ]
    };

    let mut policy = Rng(seed);
    let mut totals = Totals::default();
    let mut actions = Vec::new();
    let started = Instant::now();
    while started.elapsed() < limit {
        let mut deck = || {
            let mut cards: Vec<u16> = mix
                .iter()
                .flat_map(|(from, n)| {
                    (0..*n)
                        .map(|_| from[policy.below(from.len())])
                        .collect::<Vec<_>>()
                })
                .collect();
            for i in (1..cards.len()).rev() {
                cards.swap(i, policy.below(i + 1));
            }
            cards
        };
        let decks = [deck(), deck()];
        let mut state = State::new(&decks, policy.below(2) as u8);
        let mut agent = Inline {
            rng: Rng(policy.next()),
            decisions: 0,
        };
        let _ = Game::new(&mut state, db, &mut agent).start();
        totals.decisions += 2; // マリガン

        let (mut turn, mut in_turn) = (0, 0);
        while state.over.is_none() {
            if state.turn != turn {
                turn = state.turn;
                in_turn = 0;
            }
            Game::new(&mut state, db, &mut agent).legal_actions(&mut actions);
            totals.decisions += 1;
            totals.actions += 1;
            let stop = actions.is_empty() || in_turn > 40 || policy.unit() < 0.125;
            in_turn += 1;
            let action = if stop {
                Action::TurnEnd
            } else {
                actions[policy.below(actions.len())]
            };
            if tape {
                totals.decisions +=
                    act_with_tape(&mut state, db, &mut agent.rng, &mut policy, action);
            } else {
                let _ = Game::new(&mut state, db, &mut agent).act(action);
            }
        }
        totals.games += 1;
        totals.decisions += agent.decisions;
        totals.turns += state.turn as u64;
        totals.limits += state.over.is_some_and(|o| o.by_limit) as u64;
    }
    totals
}

/// 選択のたびに中断し、外から答えをもらって操作の先頭からやり直す。
/// 学習・探索で使うときの形。盤面の複製と再実行のコストを含む。
fn act_with_tape(
    state: &mut State,
    db: &Db,
    rng: &mut Rng,
    policy: &mut Rng,
    action: Action,
) -> u64 {
    let mut tape = Tape {
        rng: rng.clone(),
        answers: Vec::new(),
        cursor: 0,
        pending: None,
    };
    let mut asked = 0;
    loop {
        let mut next = state.clone();
        tape.cursor = 0;
        tape.rng = rng.clone();
        match Game::new(&mut next, db, &mut tape).act(action) {
            Err(Stop::NeedChoice) => {
                let (options, count, cancelable) = tape.pending.take().unwrap();
                tape.answers
                    .push(random_answer(policy, &options, count, cancelable));
                asked += 1;
            }
            _ => {
                *state = next;
                *rng = tape.rng;
                return asked;
            }
        }
    }
}
