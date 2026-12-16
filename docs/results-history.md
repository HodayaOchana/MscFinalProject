# Where every number in the reports comes from

The evaluation scripts write their results to fixed file names in `data/`, so every new run **replaces** the previous file.
The numbers of the final results (chapter 5 of the reports) come from the files in `data/` on `main`.
The numbers of the development stages (section 4.8 of each report) were measured earlier; the files they came from were later replaced,
but every version is kept in the git history. The links below open each file exactly as it was at that stage.

All numbers are Precision@10 unless noted. "val" = the validation part, "test" = the test part (`hybrid/evaluate.js`).

## Model 1 - the recommender (Hadar's report, section 4.8 and table 11)

| Stage | Number in the report | Model (row in the file) | File |
|---|---|---|---|
| 2 - basic models | CBF-kNN 6.16%, CBF-centered 3.90%, CBF-mean 1.08% (val) | `CBF-kNN`, `CBF-centered`, `CBF-mean` | [`data/eval-results-val-embedding_minilm.csv`](../data/eval-results-val-embedding_minilm.csv) |
| 3 - hybrid | Hybrid-final 18.18% regular (val) | `Hybrid-final` | [`bbb36a0` eval-results-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/bbb36a0/data/eval-results-val.csv) |
| 3 - hybrid | Hybrid-final 6.37% new reader, proposal rule 3.13% (val) | `Hybrid-final`, `Proposal-rule` | [`bbb36a0` eval-results-cold5-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/bbb36a0/data/eval-results-cold5-val.csv) |
| 3 - hybrid | Hybrid-final 3.34% new books (val) | `Hybrid-final` | [`bbb36a0` eval-results-newbooks-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/bbb36a0/data/eval-results-newbooks-val.csv) |
| 4 - genre in the embedding text | v1 6.16%, v2 6.04%, v3 5.86% (val) | `CBF-kNN` | [`_minilm`](../data/eval-results-val-embedding_minilm.csv), [`_v2`](../data/eval-results-val-embedding_v2.csv), [`_v3`](../data/eval-results-val-embedding_v3.csv) |
| 4 - genres | Hybrid-v3 18.48% regular (val) | `Hybrid-v3` | [`bbb36a0` eval-results-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/bbb36a0/data/eval-results-val.csv) |
| 4 - genres | Hybrid-v3 6.73% new reader, coverage 21.34% (val) | `Hybrid-v3` (precision@10, coverage) | [`bbb36a0` eval-results-cold5-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/bbb36a0/data/eval-results-cold5-val.csv) |
| 5 - ALS | ALS (128 factors, alpha 10) 20.95% regular, 8.19% new reader (val) | `ALS-f128a10` | [`55754c7` eval-results-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/55754c7/data/eval-results-val.csv), [`55754c7` eval-results-cold5-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/55754c7/data/eval-results-cold5-val.csv) |
| 5 - ALS | HyALS 27.32% regular, 8.02% new reader, 5.48% new books (test) | `HyALS-f128a10` | [`55754c7` eval-results.csv](https://github.com/HodayaOchana/MscFinalProject/blob/55754c7/data/eval-results.csv), [cold5](https://github.com/HodayaOchana/MscFinalProject/blob/55754c7/data/eval-results-cold5.csv), [newbooks](https://github.com/HodayaOchana/MscFinalProject/blob/55754c7/data/eval-results-newbooks.csv) |
| 6 - ALS + item-item | 20.10% -> 21.75% (val, average of 3 runs) | `HyALS-f128a10 (avg of 3)`, `HyMix-f128a10-x0.7-b5 (avg of 3)` | [`af4bdd4` eval-results-val.csv](https://github.com/HodayaOchana/MscFinalProject/blob/af4bdd4/data/eval-results-val.csv) |
| 7 - EASE | 21.70% -> 24.12% (val) | `HyMix-f128a10-x0.7-b5`, `HyEASE-f128a10-x0.85` | [`data/eval-results-val-full-same.csv`](../data/eval-results-val-full-same.csv) |
| 7 - EASE | 29.50% -> 35.22% (test) | `HyMix-f128a10-x0.7-b5`, `HyEASE-f128a10-x0.85` | [`data/eval-results-full-same.csv`](../data/eval-results-full-same.csv) |

Numbers recorded in code comments (the scripts print them; they are not saved to a file):
MiniLM 17.0% -> mpnet 22.4% readers agree@10 (`CBF/compare-embeddings.js`), v4 26.5% vs 27.3% (`CBF/embed-books.js`).
"Want to read" lists, ALS on validation 21.70% -> 22.11%: printed by `node CF/experiment-to-read.js`.

## Model 2 - the chatbot (Hodaya's report)

| Number in the report | File |
|---|---|
| Haiku 174/174 checks, 33 scenarios, 35 answers, 0 invented books; latency, tokens, cost | [`data/eval-chat-results-claude-haiku-5-5.json`](../data/eval-chat-results-claude-haiku-5-5.json) (run of 14/11/2026) |
| Sonnet 151/151, 29 scenarios, 31 answers | [`data/eval-chat-results-claude-sonnet-5-5.json`](../data/eval-chat-results-claude-sonnet-5-5.json) |
| Prompt injection 12/12 for each model | [`data/eval-attacks-results-claude-haiku-5-5.json`](../data/eval-attacks-results-claude-haiku-5-5.json), [`data/eval-attacks-results-claude-sonnet-5-5.json`](../data/eval-attacks-results-claude-sonnet-5-5.json) |
| Faithfulness 69/76 claims in 8 answers, judge Sonnet (4.8.6, 5.3) | [`data/eval-faithfulness-2026-11-08.json`](../data/eval-faithfulness-2026-11-08.json) (made by `node server/eval-faithfulness.js`, which saves to `logs/`; copied to `data/`) |
| Gatekeeper 8/8 | [`data/eval-gatekeeper-results-claude-haiku-5-5.json`](../data/eval-gatekeeper-results-claude-haiku-5-5.json) |
| Catalog search: 40 queries, Hit@6 / MRR, search time | [`data/eval-search-results-vector.json`](../data/eval-search-results-vector.json), [`data/eval-search-results-hybrid.json`](../data/eval-search-results-hybrid.json) |

An earlier "final" run of 05/11/2026 had 62 answers (31 Haiku + 31 Sonnet), all grounded:
[`dcd4a66` Haiku](https://github.com/HodayaOchana/MscFinalProject/blob/dcd4a66/data/eval-chat-results-claude-haiku-5-5.json), [`dcd4a66` Sonnet](https://github.com/HodayaOchana/MscFinalProject/blob/dcd4a66/data/eval-chat-results-claude-sonnet-5-5.json).
Haiku was run again on 14/11/2026, and that run (35 answers) replaced the file.

Response time by number of tools (median 2.5 s with no tools, 5.2 s with one tool, 9.6 s with 4 tools; 63 answers) comes from the `chat_turns` table in the database, answers saved until 7/11/2026:

```sql
SELECT jsonb_array_length(tools) AS tools_used,
       count(*) AS answers,
       round((percentile_cont(0.5) WITHIN GROUP (ORDER BY latency_ms) / 1000)::numeric, 1) AS median_sec
FROM chat_turns
WHERE created_at < '2026-11-08'
GROUP BY 1 ORDER BY 1;
```


## Measurements without a saved script

The project was developed over several months, with many experiments along the way. The results of each development stage are kept in the git history (see the tables above). A few one-off checks were run directly on the existing code, and the short scripts used for them were not kept in the repository:

| Measurement (report section) | How it was measured |
|---|---|
| Availability query p95 36-46 ms, 100 readers, 10 parallel requests (Hadar 5.4, Hodaya 5.5) | First stage of [`library/test-availability.js`](../library/test-availability.js), on a local copy of the database (PostgreSQL 16, 27 branches, 10,000 books, 40,052 simulated inventory rows). Times depend on the machine. |
| New reader with no ratings gets 10 recommendations in all 24 options: no genre, and each of the 23 genres (Hadar 5.4, Hodaya 5.5) | The recommendation engine was called for a reader with no ratings, once with no genre and once for each genre, on the same local database copy. |

## Tests

`npm test` - 85 unit tests. Coverage: `node --test --experimental-test-coverage --test-coverage-exclude='test/**' test/*.test.js`.
