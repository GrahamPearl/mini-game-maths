# Grade 3–5 Pedagogical Assessment & Extension Roadmap

## 1. Assessing Core Mathematical Concepts (Grades 3–5)
Moving from Grade 3 to Grade 5 shifts learners from basic single-digit fact fluency to multi-digit place value, relational thinking, fractions/decimals, and order of operations. To help a teacher diagnose *conceptual understanding* rather than rote memorization, the math mini-game should expand along three dimensions:

### A. Curriculum Progression Across Grades 3–5
* **Grade 3 (Foundational Fluency & Place Value):**
  * Addition & subtraction within 1,000 (including regrouping across zeros).
  * Multiplication & division facts up to $12 \times 12$ and unknown-factor problems (e.g., $7 \times \square = 56$).
  * Unit fractions and comparing fractions with like denominators.
* **Grade 4 (Multi-Digit Operations & Fraction Equivalence):**
  * Multi-digit addition/subtraction up to 10,000.
  * Multi-digit multiplication ($2\text{-digit} \times 1\text{-digit}$ and $2\text{-digit} \times 2\text{-digit}$) and long division with single-digit divisors.
  * Equivalent fractions, adding/subtracting fractions with like denominators, and tenths/hundredths decimal notation.
* **Grade 5 (Decimals, Volume & Algebraic Thinking):**
  * Operations with decimals to hundredths ($3.45 + 1.8$, $0.6 \times 4$).
  * Adding/subtracting fractions with unlike denominators.
  * Order of operations (PEMDAS/BODMAS) with parentheses, e.g., $(12 + 8) \div 4 = \square$, and volume/area word problems.

### B. Diagnostic Error Tagging (Why Did the Learner Miss?)
Instead of merely logging `correct: false`, the engine should categorize mistakes so the teacher sees actionable patterns:
1. **Place Value / Regrouping Error:** Answer is off by a power of 10 (e.g., $10$ or $100$).
2. **Operation Confusion:** Student added instead of multiplied, or subtracted the smaller digit from the larger regardless of position.
3. **Fact Fluency / Calculation Slip:** Answer is within $\pm 2$ of the target value.
4. **Order of Operations / Relational Error:** Student solved left-to-right ignoring parentheses or treated the `=` sign as "put the answer next" rather than balance (e.g., in $14 + \square = 20 + 5$).

### C. Teacher Skill Heatmap & Student Reflection Feedback
* **2D Skill Mastery Heatmap:** A color-coded matrix inside the Teacher Dashboard displaying **Skills/Concepts** on the Y-axis (*Addition, Subtraction, Multiplication, Division, Fractions/Decimals, Order of Operations*) and **Grade/Cognitive Metrics** on the X-axis (*Accuracy %, Avg Response Speed, First-Try Mastery, Error Pattern*). Cells transition from **Crimson (`<60%` — Needs Intervention)** $\rightarrow$ **Amber (`60–79%` — Developing)** $\rightarrow$ **Emerald (`80–100%` — Mastered)**, with click-to-inspect drill-downs showing exact missed equations.
* **Student Post-Session Feedback Loop:** After a practice set or assessment, students answer a quick 2-step check-in:
  1. *Confidence Rating:* Emoji/star scale ("How confident did you feel?").
  2. *Reflection Prompt:* Quick-tap tags (*"Needed more time"*, *"Tricky regrouping"*, *"Multiplication tables"*, *"Felt easy!"*) plus an optional short note, stored alongside their numeric heatmap record for the teacher to review or export as CSV/JSON.

---

## 2. Expanding Spelling into Typing Fluency & Grammar (Grades 3–5)
To evolve **Alphabet Builder** from isolated word recall into holistic literacy, introduce three progressive play modes sharing the Craftpix asset pipeline:

1. **Classic Spelling (Word Building):** Enhanced with Grade 3–5 morphology (prefixes like *un-, re-, dis-* and suffixes like *-tion, -able, -ment*) and syllable hints.
2. **Typing Fluency Sprint (WPM & Keystroke Accuracy):** Replaces clickable tiles with a live keyboard-only typing challenge featuring a visual on-screen finger/key highlight guide, live **Words Per Minute (WPM)** counter, keystroke accuracy percentage, and streak multipliers.
3. **Sentence Structure & Grammar Builder:**
   * *Sentence Scramble:* Students arrange scrambled word cards into a grammatically valid sentence with proper capitalization and end punctuation.
   * *Parts of Speech & Grammar Cloze:* Students identify or fill in the missing **noun, verb, adjective, adverb, conjunction, or correct verb tense** (e.g., subject-verb agreement and irregular past tense) within a Grade 3–5 sentence.