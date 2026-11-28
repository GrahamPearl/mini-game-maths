# Instructions for Claude.ai: Generate the Final Version of "Rabbit's Math Quest · SA CAPS Grades 1–5"

Copy and paste the prompt block below into **Claude.ai** to generate the complete, standalone, final version of the application as a single Markdown document containing the full `index.html` code.

---

## Prompt for Claude.ai

```markdown
Generate the final, complete, standalone version of **"Rabbit's Math Quest · SA CAPS Grades 1–5"** as a single Markdown document containing the full `index.html` file inside a ` ```html ` code block. Do not omit code, use placeholders (`// ... existing code ...`), or truncate any sections.

### 1. Output Format & Single-File Architecture
- Deliver the result as a Markdown document containing the complete, runnable `index.html` (including `<style>`, HTML markup, and `<script>`).
- Ensure all JavaScript is syntactically valid, self-contained, and free of undefined variable or DOM element references.
- Preserve existing UI aesthetics, color variables, responsive layout, modals, local storage keys (`rabbit_math_g3_assets_v1`, `rabbit_math_g3_teacher_v1`, `rabbit_math_analytics_v1`, `rabbit_math_roster_v1`), student login/avatar/eye-break/reflection features, CSV/JSON import/export/backup/restore workflows, and Craftpix Asset Drop-In Editor.

### 2. South African CAPS Curriculum Coverage (Grades 1–5)
Support **Grades 1, 2, 3, 4, and 5** across the grade selector, student roster levels (`Levels 1–15` or grade-aligned progression), and teacher assessment settings, with question generators (`GEN`) covering:
1. **Arithmetic, Fractions, Decimals & Order of Operations (`add`, `sub`, `mul`, `div`, `frac`, `ord`):**
   - Grade-appropriate number ranges, regrouping/carrying/borrowing, multiplication/division facts and missing factors, fractions/decimals, and order of operations / relational balance.
2. **Patterns, Functions & Algebra (`pat`):**
   - Repeating visual shape/colour sequences with tap choices (Grade 1), skip-counting forward/backward and growing visual/dot patterns (Grade 2), and function machines, multi-step sequences, and balance/order prompts (Grades 3–5).
3. **Measurement (`meas`):**
   - SVG analogue clocks (o'clock, half-past, quarter-past/to, intervals), non-standard and metric (`cm`/`m`) length prompts, mass/capacity comparisons and conversions (`g`/`kg`, `ml`/`l`), and calendar/time prompts.
4. **Space & Shape / Geometry (`shape`):**
   - **Grade 1:** 2D shape vs. 3D object identification (*circle, triangle, square, rectangle, sphere/ball, cube/box, cone, cylinder*), straight vs. curved sides, and relative position (*left, right, above, below* a reference object).
   - **Grade 2:** Counting straight sides and corners of 2D shapes, rolling vs. sliding vs. both for 3D objects, and line-of-symmetry checks (*Yes (Symmetrical)* vs. *No (Not symmetrical)*) with dashed fold lines.
   - **Grade 3:** Counting *faces, edges, and vertices* on 3D objects (*cube, rectangular prism, square-based pyramid, cylinder, cone*), counting lines of symmetry on polygons, and 2-step grid navigation (*left/right/up/down*) to reach target landmarks.
   - **Grades 4–5:** Regular vs. irregular polygon side counts (*pentagon, hexagon, octagon*), rectangle perimeter calculations, and polygon symmetry line counts.
5. **Data Handling (`data`):**
   - Pictographs with 1-to-1 correspondence (Grades 1–2) and scaled pictographs with explicit keys (`1 icon = 2, 5, or 10 items`, Grades 3–5) testing category counts, combined totals, and differences (*"how many more/fewer"*).

### 3. Interactive UI, Choice Controls & Diagnostic Heatmap
- Render visual prompts (`visualHtml` / SVG) and story/prompt text cleanly inside `#equationStage` alongside the `?` answer slot and `#cleanReadout`.
- Support both numeric keypad/keyboard entry (including `.` for decimals and `:` when needed for time) and contextual choice buttons (`#choiceBar`) for non-numeric answers, properly disabling active controls while `state.locked` is true and hiding/showing `#choiceBar` and `#keypad` cleanly per question type.
- Implement `classify(q, guess)` so both numeric and non-numeric misconceptions map to clear diagnostic tags (including place value/decimal shift, operation mix-up, order/relational error, pattern step/rule error, clock/interval error, scale/unit conversion error, 2D vs. 3D confusion, property/vertex count error, symmetry/orientation misconception, and graph/data error).
- Ensure all strands and grades are represented in `DOMS`, the Teacher Skill Heatmap (`#heatGrid`), click-to-drill-down diagnostics (`#drill`), student feedback feed, and CSV/JSON reports.
```