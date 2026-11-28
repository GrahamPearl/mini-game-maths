# Claude.ai Instruction Guide: Extending "Rabbit's Grade 3 Math Quest" to Grades 3–5

Copy and paste the prompt below into **Claude.ai**, attaching your current `index.html` file for **Rabbit's Grade 3 Math Quest**.

---

## Prompt to Copy & Paste into Claude.ai

```text
I am attaching my single-file HTML/CSS/JS web application ("Rabbit's Grade 3 Math Quest"). Please extend this single-file application to support Grades 3–5 mathematics, teacher diagnostic assessment tools, student feedback collection, and a visual teacher skill heatmap—while preserving the existing Craftpix Asset Drop-In Editor, multi-digit tile rendering, and single-file architecture.

Please implement the following upgrades cleanly inside the single HTML file:

### 1. Expanded Grade 3–5 Curriculum & Mathematical Concepts
- Add a **Grade Level Selector (Grade 3, Grade 4, Grade 5)** alongside the existing **Difficulty Tier (Easy 1.0x, Medium 1.5x, Hard 2.0x)** in both Student Practice Mode and the Teacher Assessment Modal.
- Expand the operation toggle sliders to cover six core mathematical domains:
  1. **Addition (`+`):**
     - Grade 3: 2- and 3-digit addition within 1,000.
     - Grade 4: Multi-digit addition up to 10,000.
     - Grade 5: Decimal addition to tenths and hundredths (e.g., `4.25 + 3.8`).
  2. **Subtraction (`−`):**
     - Grade 3: Subtraction within 1,000 (including regrouping across zeros).
     - Grade 4: Multi-digit subtraction up to 10,000.
     - Grade 5: Decimal subtraction to tenths and hundredths.
  3. **Multiplication (`×`):**
     - Grade 3: Facts up to 12 × 12 and missing-factor equations (e.g., `7 × ? = 56`).
     - Grade 4: 2-digit × 1-digit and 2-digit × 2-digit products.
     - Grade 5: 3-digit × 2-digit multiplication and decimal × whole number products.
  4. **Division (`÷`):**
     - Grade 3: Division facts within 144 (exact quotients).
     - Grade 4: 2- and 3-digit dividends divided by 1-digit divisors.
     - Grade 5: Division with 2-digit divisors and decimal quotients.
  5. **Fractions & Decimals (`½ / .0`):**
     - Grade 3: Comparing fractions or adding fractions with like denominators (solve for the missing numerator).
     - Grade 4: Equivalent fractions and converting tenths/hundredths to decimals.
     - Grade 5: Adding/subtracting fractions with simple unlike denominators (solve for numerator) and decimal place-value rounding.
  6. **Order of Operations & Algebra (`( ) =`):**
     - Grade 3: Relational balance equations (e.g., `14 + ? = 20 + 6`).
     - Grade 4: Two-step equations with parentheses (e.g., `(6 × 4) + 9 = ?`).
     - Grade 5: Multi-step PEMDAS/BODMAS expressions (e.g., `36 ÷ (3 + 3) × 5 = ?`).
- Update the on-screen keypad and keyboard listener to support the decimal point (`.`) when decimal questions are active, and render decimal points cleanly alongside the Craftpix digit tiles.

### 2. Diagnostic Error Classification
- Whenever a student submits an incorrect answer, classify the error automatically into one of four diagnostic tags:
  - `Place Value / Decimal Shift` (answer off by a factor of 10 or decimal misalignment)
  - `Operation Mix-Up` (e.g., added instead of multiplied, or subtracted backwards)
  - `Order of Operations / Relational` (solved left-to-right ignoring parentheses or `=` balance)
  - `Calculation / Fact Slip` (other arithmetic miscalculation)
- Store every question attempt (grade, skill domain, difficulty, elapsed time, attempts count, first-try accuracy, and error tag) in `localStorage` under a persistent session log (`rabbit_math_analytics_v1`).

### 3. Student Performance Feedback & Reflection Widget
- At the end of a Timed Assessment—or whenever a student clicks **"Finish & Reflect"** during practice—display a kid-friendly **Student Check-In Modal**:
  - **Confidence Slider / Emoji Selector:** 1 to 5 stars ("How confident did you feel about these math skills?").
  - **Quick Reflection Chips (multi-select):** *"Felt super easy!"*, *"Needed more time"*, *"Tricky carrying/borrowing"*, *"Multiplication/Division facts"*, *"Fractions or decimals"*, *"Order of operations"*.
  - **Optional Student Note:** Short text box ("Tell your teacher what helped you or what felt tricky").
- Save each student's reflection paired with their session performance data.

### 4. Teacher Skill Heatmap & Analytics Dashboard
- Add a **"📊 Skill Heatmap & Feedback"** tab inside the Teacher Modal (protected by the same optional Teacher PIN):
  - **Interactive Skill Mastery Heatmap:** A color-coded grid where rows are the 6 mathematical domains (*Addition, Subtraction, Multiplication, Division, Fractions/Decimals, Order of Operations*) and columns show:
    - **Grade 3 Mastery %**, **Grade 4 Mastery %**, **Grade 5 Mastery %**
    - **Overall Accuracy %**, **Avg Speed (sec)**, and **Top Diagnostic Error Pattern**
  - Color-code cells dynamically:
    - Red/Rose (`< 60%`): Needs Intervention
    - Amber/Yellow (`60% – 79%`): Developing
    - Emerald/Green (`80% – 100%`): Proficient / Mastered
    - Slate (`No Data`): Not yet practiced
  - Clicking any heatmap cell opens a drill-down drawer listing recent questions, student answers, and error tags for that specific skill.
  - **Student Feedback Feed & Export:** Display submitted student confidence ratings, reflection tags, and notes below the heatmap, with buttons to **Export CSV Report** (for teacher gradebooks) and **Clear Analytics Data**.

### 5. Constraints
- Keep everything in **one self-contained `.html` file** with zero external build tools.
- Maintain full backward compatibility with the existing Craftpix Asset Drop-In Editor (`localStorage` keys and bulk auto-mapping).
```