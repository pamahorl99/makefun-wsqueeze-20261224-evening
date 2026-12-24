# wsqueeze

[![make.fun · u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/pamahorl99/makefun-wsqueeze-20261224-evening/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/pamahorl99/makefun-wsqueeze-20261224-evening/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36?utm_source=github&utm_medium=readme&utm_campaign=u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

Fastest Node 22 whitespace normalizer for the make.fun bounty
[Whitespace Squeezer](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36).

`main.ts` reads the single file in `/input` (or `$MAKEFUN_INPUT_DIR`) and
writes the normalized text to `/output` (or `$MAKEFUN_OUTPUT_DIR`) with the
same id and a `.out` extension:

- every run of spaces/tabs between other characters of a line becomes one space;
- runs at the start or end of a line are removed (blank-only lines stay, empty);
- LF line structure is preserved exactly, including a missing final LF;
- every other byte — UTF-8 multibyte characters, BOM, VT/FF, NBSP and other
  Unicode spaces — passes through untouched.

## How it is fast

One in-place pass over the raw `Buffer` bytes with a three-state machine
(line start / in content / blank run owed a space). No decoding, no regex,
no output allocation: the output is compacted into the input buffer and
written as a subarray. Long blank runs cost one cheap iteration per byte,
so 200,000-blank runs are linear. A two-byte fast path copies word interiors
with almost no branching; measured against table-driven, stretch-copy,
`indexOf`, regex and word-at-a-time variants on the practice file plus
synthetic clean/tab/code/blank/table/short-word files, this shape was the
fastest overall (about 8.8 ms of loop time for the 2.8 MB practice file on
the build machine).

## Correctness notes

A blank is exactly space (0x20) or tab (0x09) and a line ends exactly at LF
(0x0A); working on bytes rather than decoded text keeps BOMs, Unicode spaces
and line separators, and accented characters whose UTF-8 bytes resemble
whitespace, byte-for-byte intact. An empty input produces an empty output
file. Verified byte-for-byte against all six public examples, including the
2.8 MB practice file and the two 200,000-blank runs.

## Run

```sh
node main.ts
```

Standard library only, no network, deterministic.
