+++
id = "TODO-018"
title = "Verify penalty amounts against Nghị định 168/2024"
status = "done"
prio = "P8"
bucket = "Correctness"
area = "fines data"
agent = "Vileyy"
commit = "b28cdfa"
created = "2026-12-30"
updated = "2026-12-30"
+++

# TODO-018 · Verify penalty amounts against Nghị định 168/2024

## Context

AGENTS.md §13 item 2 requires verifying the fine table in `src/data/penalties.ts` against the
current Nghị định before each release. The app shows reference data and must never invent fines;
the 1.0.10 release did not include a documented source-checked pass.

## Acceptance criteria

- [x] **AC-1 —** Cross-check every entry in `src/data/penalties.ts` (car / motorbike / electric
      motorbike groups, fine ranges, additional sanctions, licence-point deductions if present)
      against the official text of Nghị định 168/2024/NĐ-CP (and any current amending decree);
      record the source links and check date in the task notes.
- [x] **AC-2 —** Fix any discrepancy (amount, behaviour wording, vehicle category) and add or
      update unit tests in `test/penalties.test.ts` to lock the corrected data.
- [x] **AC-3 —** Fines/Info screens keep the reference-only disclaimer and official `.gov.vn`
      link; no invented amounts.
- [x] **AC-4 —** `bun run check` and `bun run test:e2e` pass; checklist/docs note the
      verification date.

## Notes

- Files: `src/data/penalties.ts`, `src/app/(tabs)/fines.tsx`, `test/penalties.test.ts`.
- If an item is ambiguous in the decree, report it to the user before changing (legal accuracy).
- Use only official/primary sources (vanban.chinhphu.vn, csgt.bocongan.gov.vn, etc.).

## Resolution

- Checked on 2026-12-30 against the official Government Portal texts:
  - Nghị định 168/2024/NĐ-CP: https://vanban.chinhphu.vn/?pageid=27160&docid=212167
    (signed PDF: https://datafiles.chinhphu.vn/cpp/files/vbpq/2025/01/168-nd-cp.signed.pdf)
  - Nghị định 238/2026/NĐ-CP (effective 2026-08-15): https://vanban.chinhphu.vn/?pageid=27160&docid=218613
    (signed PDF: https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/7/238-ndcp.signed.pdf) —
    amendments do not change the listed fines or point deductions.
- Corrections (Điều 6 and Điều 7, Nghị định 168/2024/NĐ-CP):
  - Ô tô đi ngược chiều đường một chiều: 18–20 triệu, trừ 4 điểm (was 16–18 triệu, no points).
  - Ô tô nồng độ cồn mức 1: 6–8 triệu, trừ 4 điểm (was tước GPLX 10–11 tháng).
  - Xe máy/xe máy điện đi ngược chiều đường một chiều: 4–6 triệu, trừ 2 điểm (was 1–2 triệu).
  - Xe máy/xe máy điện nồng độ cồn mức 1: 2–3 triệu, trừ 4 điểm (was tước GPLX 10–11 tháng).
  - Dừng, đỗ xe: made wording specific — ô tô tại nơi đường giao nhau/điểm đón trả khách
    800 nghìn–1 triệu; xe máy ở lòng đường gây cản trở giao thông 400–600 nghìn (was 200–300
    nghìn, no such parking tier in Nghị định 168).
- Unit tests in `test/data/penalties.test.ts` lock the corrected values; `e2e/fines.spec.ts`
  uses `.first()` because 18–20 triệu and "Trừ 4 điểm" now appear twice on the car tab.
