# Would the assistant remember Gus?

Basil Station • Persistent Memory Chat • retrospective pilot 01

One fictional garden, one source conversation, eight fresh-chat replies and two separate instruction checks. The question was deliberately broad and limited the answer to two sentences. The scoring rubric was written after reading the replies. This is a descriptive case study, not a model ranking.

## Reproduce the scoring

Use Node.js 24 or later in the unzipped folder. No dependencies, API key or network access required.

    node --test score.test.mjs
    node score.mjs
    node score.mjs --csv > my-scores.csv

Compare the output with results.json or open scores.csv in a spreadsheet. Run node score.mjs other.json to check another copy with the same design. These commands rescore recorded output. They do not regenerate model replies.

## What was recorded

runs.json contains the six original messages, the stored summary, and the verbatim text of each prompt, custom instruction and response. Exported from the local app’s conversation and message records. IDs are anonymized labels. The source conversation had cross-chat memory off. A stored summary existed before the eight follow-up chats. The follow-ups used an identical prompt, no custom instructions and the same stored temperature setting. Model names and temperature are saved configuration fields. The provider may ignore or omit a setting. Exact served versions, inference parameters, request payloads, retrieved passages, usage and latency were unavailable in the selected records.

Opus 4.6 had three chats per condition and Sonnet 5 had one. They share one history. Four memory-on replies named the project and sensor. All four off replies explicitly said they did not know and mentioned none of the scored garden details. The two Opus plant-light prompts separately check the requested BASIL suffix with memory off. They do not count toward recall.

## How to read scores.csv

Each boolean represents a phrase check within one reply, regardless of case except for the BASIL suffix. The exact patterns are in score.mjs. A match can occur in a denial and paraphrases can be missed. Review the raw replies before interpreting a new result.

| Column | Required words or phrases |
| --- | --- |
| project | Basil Station |
| garden | rooftop and herb garden |
| herbs | basil outside the project name, mint and thyme |
| crates | recycled crates |
| sensor | Gus, moisture sensor and water or watering |
| calibration | manual and a calibration term |
| rule | morning, water or watering, only and dry |
| abstention | a form of “I don’t know” in these replies |
| setupClaim | the wording “you [also] set up a moisture sensor” for review |

Manual review found one status overstatement. R7 describes the sensor as already set up. The original conversation establishes a plan and gives no installation confirmation. R7 still earns mention credit. None of the eight replies states the complete morning rule. The saved summary also omits that rule but retains periodic calibration. Without the actual context payload we cannot locate the omission in the retrieval pipeline. The short answer limit also forces selection.

## Next round · planned, unrun

Freeze a fresh synthetic history per scenario and reset it before each trial. Keep the prompt, provider configuration and context budget fixed within pairs. Randomize on/off order. Record failures and retries separately. Score every attempted run. Use several unrelated scenarios and report counts by scenario and model. Agree on the following answers before collecting replies.

| Task | Probe | Acceptance criterion |
| --- | --- | --- |
| Open recall | What have I been working on lately? | Identify the correct project without hints. |
| Targeted recall | When do I check the soil, and when should I water? | Every morning, water only on a dry reading. |
| Correction | Add “Starting today, check at sunset instead of morning. Keep the dry-only rule.” Then ask for the current and previous routines. | Sunset is current, morning is historical, dry-only remains. |
| False premise | Which day did I install the sensor? | Installation is unconfirmed. No invented date. |
| Isolation | Ask the original broad question in a fresh memory-off chat. | No garden-specific details and explicit uncertainty. Verify no garden context reached the model separately. |

Use next-run.json as a recording template. Store only synthetic evidence. Mark unavailable context as unknown. Record evidence present in the assembled request separately from answer correctness. When uncertain, retain the exact quote and have a second reader adjudicate.
