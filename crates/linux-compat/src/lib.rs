//! Regression checks for the Linux wallet's patched native dependencies.

#[cfg(all(test, target_os = "linux"))]
mod tests {
    use glib::{prelude::*, Variant};

    fn strings(values: &[&str]) -> Variant {
        Variant::array_from_iter::<String>(values.iter().map(|value| value.to_variant()))
    }

    #[test]
    fn string_iteration_preserves_empty_and_unicode_values_in_both_directions() {
        let expected = ["", "ReQuant", "Кошелёк", "🦀", "last"];
        let value = strings(&expected);
        assert_eq!(
            value.array_iter_str().unwrap().collect::<Vec<_>>(),
            expected
        );
        assert_eq!(
            value.array_iter_str().unwrap().rev().collect::<Vec<_>>(),
            expected.iter().copied().rev().collect::<Vec<_>>()
        );
    }

    #[test]
    fn mixed_iteration_and_skips_preserve_length_and_borrowed_values() {
        let value = strings(&["zero", "one", "two", "three", "four", "five", "six"]);
        let mut iter = value.array_iter_str().unwrap();
        let first = iter.next().unwrap();
        assert_eq!(iter.next_back(), Some("six"));
        assert_eq!(iter.nth(1), Some("two"));
        assert_eq!(iter.nth_back(1), Some("four"));
        assert_eq!(iter.len(), 1);
        assert_eq!(iter.size_hint(), (1, Some(1)));
        assert_eq!(iter.last(), Some("three"));
        assert_eq!(first, "zero");
    }

    #[test]
    fn empty_exhausted_and_oversized_skips_remain_empty() {
        for expected in [vec![], vec!["only"]] {
            let value = strings(&expected);
            let mut iter = value.array_iter_str().unwrap();
            assert_eq!(iter.nth(usize::MAX), None);
            assert_eq!(iter.next(), None);
            assert_eq!(iter.next_back(), None);
            assert_eq!(iter.len(), 0);
            let mut iter = value.array_iter_str().unwrap();
            assert_eq!(iter.nth_back(usize::MAX), None);
            assert_eq!(iter.next(), None);
            assert_eq!(iter.next_back(), None);
            assert_eq!(
                value.array_iter_str().unwrap().last(),
                expected.last().copied()
            );
        }
    }
}
