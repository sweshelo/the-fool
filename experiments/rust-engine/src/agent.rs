//! エンジンが外に問い合わせるもの（選択と乱数）。

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum Stop {
    /// 選択が必要になった。呼び出し側が答えを足して最初からやり直す
    NeedChoice,
    /// 勝敗が決まった
    GameOver,
}

pub type Flow<T = ()> = Result<T, Stop>;

pub trait Agent {
    /// 候補から最大 `count` 枚を選ぶ。`cancelable` なら選ばなくてもよい
    fn choose(&mut self, options: &[u8], count: usize, cancelable: bool) -> Flow<Picks>;
    /// [0, 1) の乱数
    fn random(&mut self) -> f64;
}

pub type Picks = crate::state::List<u8, 8>;

#[derive(Clone)]
pub struct Rng(pub u64);

impl Rng {
    pub fn next(&mut self) -> u64 {
        self.0 = self.0.wrapping_add(0x9e37_79b9_7f4a_7c15);
        let mut z = self.0;
        z = (z ^ (z >> 30)).wrapping_mul(0xbf58_476d_1ce4_e5b9);
        z = (z ^ (z >> 27)).wrapping_mul(0x94d0_49bb_1331_11eb);
        z ^ (z >> 31)
    }
    pub fn unit(&mut self) -> f64 {
        (self.next() >> 11) as f64 / (1u64 << 53) as f64
    }
    pub fn below(&mut self, n: usize) -> usize {
        ((self.next() >> 32) * n as u64 >> 32) as usize
    }
}

/// TS 版ベンチマークと同じ方針でランダムに選ぶ
pub fn random_answer(rng: &mut Rng, options: &[u8], count: usize, cancelable: bool) -> Picks {
    let mut picks = Picks::default();
    if cancelable && rng.unit() >= 0.5 {
        return picks;
    }
    let mut rest = crate::state::Cards::default();
    options.iter().for_each(|&c| rest.push(c));
    while picks.len() < count && !rest.is_empty() {
        let index = rng.below(rest.len());
        picks.push(rest.remove(index));
    }
    picks
}

/// その場で答えるエージェント（ロールアウト用）
pub struct Inline {
    pub rng: Rng,
    pub decisions: u64,
}

impl Agent for Inline {
    fn choose(&mut self, options: &[u8], count: usize, cancelable: bool) -> Flow<Picks> {
        if options.len() + cancelable as usize > 1 {
            self.decisions += 1;
        }
        Ok(random_answer(&mut self.rng, options, count, cancelable))
    }
    fn random(&mut self) -> f64 {
        self.rng.unit()
    }
}

/// 外部（ニューラルネットや探索）に選択を委ねるエージェント。
/// 用意された答えが尽きたら `NeedChoice` で中断し、候補を `pending` に残す。
pub struct Tape {
    pub rng: Rng,
    pub answers: Vec<Picks>,
    pub cursor: usize,
    pub pending: Option<(crate::state::Cards, usize, bool)>,
}

impl Agent for Tape {
    fn choose(&mut self, options: &[u8], count: usize, cancelable: bool) -> Flow<Picks> {
        // 選ぶ余地がなければ中断しない
        if !cancelable && options.len() <= count {
            let mut all = Picks::default();
            options.iter().for_each(|&c| all.push(c));
            return Ok(all);
        }
        if let Some(answer) = self.answers.get(self.cursor) {
            self.cursor += 1;
            return Ok(*answer);
        }
        let mut list = crate::state::Cards::default();
        options.iter().for_each(|&c| list.push(c));
        self.pending = Some((list, count, cancelable));
        Err(Stop::NeedChoice)
    }
    fn random(&mut self) -> f64 {
        self.rng.unit()
    }
}
