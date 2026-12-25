//! The Fool のルールエンジンを Rust で書いた場合の速度と書き味を確かめる試作。
//! 本番用ではない。対応カードは `cards.rs` の 25 種と、効果を持たないユニットのみ。

pub mod agent;
pub mod cards;
pub mod engine;
pub mod state;
