//! 盤面。ポインタもヒープも持たない固定長データなので、`clone()` は単なる memcpy になる。

/// デッキ切れで山札を作り直すと新しいカードが生まれるため、80 より余裕を持たせる
pub const CARDS: usize = 128;
pub const NONE: u8 = u8::MAX;

/// 固定長の配列リスト
#[derive(Clone, Copy)]
pub struct List<T: Copy, const N: usize> {
    len: u8,
    items: [T; N],
}

impl<T: Copy + Default, const N: usize> Default for List<T, N> {
    fn default() -> Self {
        Self {
            len: 0,
            items: [T::default(); N],
        }
    }
}

impl<T: Copy, const N: usize> std::ops::Deref for List<T, N> {
    type Target = [T];
    fn deref(&self) -> &[T] {
        &self.items[..self.len as usize]
    }
}

impl<T: Copy, const N: usize> std::ops::DerefMut for List<T, N> {
    fn deref_mut(&mut self) -> &mut [T] {
        &mut self.items[..self.len as usize]
    }
}

impl<T: Copy, const N: usize> List<T, N> {
    pub fn push(&mut self, item: T) {
        self.items[self.len as usize] = item;
        self.len += 1;
    }
    pub fn clear(&mut self) {
        self.len = 0;
    }
    pub fn remove(&mut self, index: usize) -> T {
        let item = self[index];
        self.items.copy_within(index + 1..self.len as usize, index);
        self.len -= 1;
        item
    }
    pub fn retain(&mut self, mut keep: impl FnMut(&mut T) -> bool) {
        let mut kept = 0;
        for i in 0..self.len as usize {
            if keep(&mut self.items[i]) {
                self.items[kept] = self.items[i];
                kept += 1;
            }
        }
        self.len = kept as u8;
    }
}

/// 複製を走査するので、ループの中で盤面を書き換えてよい
impl<T: Copy, const N: usize> IntoIterator for List<T, N> {
    type Item = T;
    type IntoIter = std::iter::Take<std::array::IntoIter<T, N>>;
    fn into_iter(self) -> Self::IntoIter {
        self.items.into_iter().take(self.len as usize)
    }
}

pub type Cards = List<u8, 48>;

#[derive(Clone, Copy, PartialEq, Eq, Debug, Default)]
#[repr(u8)]
pub enum Zone {
    #[default]
    Nowhere,
    Deck,
    Hand,
    Field,
    Trigger,
    Trash,
    Called,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Keyword {
    Restricted,  // 行動制限
    Silence,     // 沈黙
    Fortitude,   // 不屈
    Penetrate,   // 貫通
    Bind,        // 呪縛
    Unblockable, // 次元干渉（移植済みカードでは無条件のもののみ）
}

/// 状況に応じて変わる BP 補正。TS 版ではクロージャだが、盤面を複製できるよう列挙にする
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
#[repr(u8)]
pub enum Formula {
    LifeX1000,
    InsectsX2000,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug, Default)]
pub enum Mod {
    #[default]
    Nothing,
    Keyword(Keyword),
    Bp(i32),
    Damage(i32),
    Dynamic(Formula, i32),
}

#[derive(Clone, Copy, Default)]
pub struct Delta {
    pub effect: Mod,
    /// この回数だけターン終了を迎えると消える。0 なら期限なし
    pub turn_ends: u8,
    /// フィールド効果の発生源
    pub source: Option<u8>,
}

#[derive(Clone, Copy, Default)]
pub struct Card {
    pub catalog: u16,
    pub owner: u8,
    pub lv: u8,
    pub zone: Zone,
    pub active: bool,
    pub overclocked: bool,
    /// 離脱が確定したユニットの行き先と、離脱を引き起こした Stack
    pub leaving: Option<(Zone, u16)>,
    pub bp: i32,
    pub delta: List<Delta, 10>,
}

impl Card {
    pub fn current_bp(&self) -> i32 {
        self.delta
            .iter()
            .fold(self.bp, |bp, delta| match delta.effect {
                Mod::Bp(v) | Mod::Dynamic(_, v) => bp + v,
                Mod::Damage(v) => bp - v,
                _ => bp,
            })
    }

    pub fn has(&self, keyword: Keyword) -> bool {
        let find = |k| self.delta.iter().any(|d| d.effect == Mod::Keyword(k));
        match keyword {
            Keyword::Silence | Keyword::Restricted => find(keyword),
            _ => find(keyword) && !find(Keyword::Silence),
        }
    }

    pub fn reset(&mut self) {
        self.delta.clear();
        self.lv = 1;
        self.bp = 0;
        self.active = false;
        self.overclocked = false;
        self.leaving = None;
    }
}

#[derive(Clone, Copy, Default)]
pub struct Player {
    pub life: i32,
    pub cp: i32,
    pub deck: Cards,
    pub hand: List<u8, 16>,
    pub field: List<u8, 8>,
    pub trigger: List<u8, 8>,
    pub trash: Cards,
    pub called: List<u8, 8>,
}

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub struct GameOver {
    /// 勝者。引き分けなら None
    pub winner: Option<u8>,
    pub by_limit: bool,
}

#[derive(Clone)]
pub struct State {
    pub cards: [Card; CARDS],
    pub players: [Player; 2],
    pub library: [[u16; 40]; 2],
    pub first: u8,
    pub turn: u16,
    pub stacks: u16,
    pub over: Option<GameOver>,
}

impl State {
    pub fn new(decks: &[Vec<u16>; 2], first: u8) -> Self {
        let mut state = Self {
            cards: [Card::default(); CARDS],
            players: [Player {
                life: 8,
                ..Player::default()
            }; 2],
            library: [[0; 40]; 2],
            first,
            turn: 0,
            stacks: 0,
            over: None,
        };
        for owner in 0..2 {
            for (i, &catalog) in decks[owner].iter().enumerate() {
                state.library[owner][i] = catalog;
                let uid = (owner * 40 + i) as u8;
                state.cards[uid as usize] = Card {
                    catalog,
                    owner: owner as u8,
                    lv: 1,
                    zone: Zone::Deck,
                    ..Card::default()
                };
                state.players[owner].deck.push(uid);
            }
        }
        state
    }

    pub fn round(&self) -> i32 {
        (self.turn as i32 + 1) / 2
    }

    pub fn turn_player(&self) -> u8 {
        ((self.turn + self.first as u16 + 1) % 2) as u8
    }

    pub fn card(&self, uid: u8) -> &Card {
        &self.cards[uid as usize]
    }

    pub fn card_mut(&mut self, uid: u8) -> &mut Card {
        &mut self.cards[uid as usize]
    }

    pub fn on_field(&self, uid: u8) -> bool {
        self.card(uid).zone == Zone::Field
    }

    pub fn take(&mut self, uid: u8) {
        let Card { owner, zone, .. } = *self.card(uid);
        let player = &mut self.players[owner as usize];
        match zone {
            Zone::Nowhere => {}
            Zone::Deck => player.deck.retain(|c| *c != uid),
            Zone::Hand => player.hand.retain(|c| *c != uid),
            Zone::Field => player.field.retain(|c| *c != uid),
            Zone::Trigger => player.trigger.retain(|c| *c != uid),
            Zone::Trash => player.trash.retain(|c| *c != uid),
            Zone::Called => player.called.retain(|c| *c != uid),
        }
        self.card_mut(uid).zone = Zone::Nowhere;
    }

    pub fn put(&mut self, uid: u8, zone: Zone) {
        self.card_mut(uid).zone = zone;
        let player = &mut self.players[self.cards[uid as usize].owner as usize];
        match zone {
            Zone::Nowhere => {}
            Zone::Deck => player.deck.push(uid),
            Zone::Hand => player.hand.push(uid),
            Zone::Field => player.field.push(uid),
            Zone::Trigger => player.trigger.push(uid),
            Zone::Trash => player.trash.push(uid),
            Zone::Called => player.called.push(uid),
        }
    }
}
