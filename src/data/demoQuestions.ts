import { DemoQuestion } from "@/lib/types";

export const DEMO_QUESTIONS: Record<string, DemoQuestion[]> = {
  javascript: [
    {
      id: "js-q1",
      skillId: "javascript",
      competency: "Closures & Scope Execution",
      difficulty: "Intermediate",
      question: "What will the following code log to the console?",
      codeSnippet: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
}`,
      options: [
        "0, 1, 2 logged with 100ms intervals",
        "3, 3, 3 logged almost simultaneously after 100ms",
        "Undefined, Undefined, Undefined",
        "ReferenceError: i is not defined",
      ],
      correctIndex: 1,
      explanation:
        "Because `var` is function-scoped rather than block-scoped, the variable `i` is shared across all iterations. By the time the `setTimeout` callbacks run after the event loop clears the call stack, the loop has completed and `i` equals 3.",
    },
    {
      id: "js-q2",
      skillId: "javascript",
      competency: "Async & Event Loop Mechanics",
      difficulty: "Intermediate",
      question: "In what order are the numbers logged to the console in this snippet?",
      codeSnippet: `console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
console.log(4);`,
      options: [
        "1 -> 2 -> 3 -> 4",
        "1 -> 4 -> 2 -> 3",
        "1 -> 4 -> 3 -> 2",
        "1 -> 3 -> 4 -> 2",
      ],
      correctIndex: 2,
      explanation:
        "Synchronous code runs first (1, 4). Microtasks from `Promise.then` are drained immediately before macrotasks, so 3 executes next. Finally, the timer macrotask callback logs 2.",
    },
    {
      id: "js-q3",
      skillId: "javascript",
      competency: "Prototypes & Object Model",
      difficulty: "Advanced",
      question: "What is the return value of evaluating `Object.getPrototypeOf([]) === Array.prototype` and `[].__proto__.__proto__ === Object.prototype`?",
      codeSnippet: `console.log(
  Object.getPrototypeOf([]) === Array.prototype,
  Object.getPrototypeOf(Array.prototype) === Object.prototype
);`,
      options: [
        "true, true",
        "true, false",
        "false, true",
        "TypeError: prototype of array cannot be inspected directly",
      ],
      correctIndex: 0,
      explanation:
        "In JavaScript's prototype chain, an array instance inherits directly from `Array.prototype`. In turn, `Array.prototype` inherits directly from `Object.prototype`, making both comparisons evaluate to `true`.",
    },
    {
      id: "js-q4",
      skillId: "javascript",
      competency: "Array & Functional Methods",
      difficulty: "Intermediate",
      question: "What is the result of using `reduce` to compute the frequency count without mutating the accumulator?",
      codeSnippet: `const fruits = ['apple', 'banana', 'apple'];
const count = fruits.reduce((acc, curr) => ({
  ...acc,
  [curr]: (acc[curr] || 0) + 1
}), {});`,
      options: [
        "{ apple: 2, banana: 1 }",
        "[ 'apple', 'banana' ]",
        "{ apple: 1, banana: 1 }",
        "SyntaxError: Unexpected token [",
      ],
      correctIndex: 0,
      explanation:
        "The reducer initializes with an empty object `{}`. On each pass, object spread returns a fresh object incrementing the count key. 'apple' is encountered twice, yielding `{ apple: 2, banana: 1 }`.",
    },
    {
      id: "js-q5",
      skillId: "javascript",
      competency: "Error Boundaries & Debugging",
      difficulty: "Advanced",
      question: "Why does the `catch` block in the following function fail to catch the error thrown inside `setTimeout`?",
      codeSnippet: `async function fetchData() {
  try {
    setTimeout(() => {
      throw new Error("Network timeout");
    }, 10);
  } catch (err) {
    console.error("Caught safely:", err.message);
  }
}`,
      options: [
        "`try/catch` cannot be used inside `async` functions",
        "The callback runs in a separate execution stack in a future turn of the event loop after the try block has already exited",
        "Errors thrown inside `setTimeout` automatically convert into rejected promises",
        "The error object must be typed with TypeScript for `catch` to intercept it",
      ],
      correctIndex: 1,
      explanation:
        "When the callback in `setTimeout` executes, the original `fetchData` call stack has already finished executing. The error is thrown on the event loop's top-level macrotask turn, resulting in an unhandled exception.",
    },
  ],

  excel: [
    {
      id: "xl-q1",
      skillId: "excel",
      competency: "Modern Lookup Logic",
      difficulty: "Intermediate",
      question: "Which of the following is a major advantage of `XLOOKUP` over traditional `VLOOKUP`?",
      options: [
        "XLOOKUP defaults to an exact match and can search to the left of the lookup column without requiring column reordering",
        "XLOOKUP only works with sorted data",
        "XLOOKUP requires a numeric column index number like 3 or 4",
        "XLOOKUP is limited to returning only one single cell and cannot spill arrays",
      ],
      correctIndex: 0,
      explanation:
        "Unlike `VLOOKUP`, which defaults to approximate match and requires return columns to be to the right of the key column, `XLOOKUP` defaults to exact match (`match_mode = 0`) and takes lookup and return arrays independently.",
    },
    {
      id: "xl-q2",
      skillId: "excel",
      competency: "Conditional & Logical Formulas",
      difficulty: "Intermediate",
      question: "You need to sum the total sales for 'North' region where revenue is greater than 10,000. Which formula syntax is correct?",
      options: [
        `=SUMIFS(Sales, Region, "North", Revenue, ">10000")`,
        `=SUMIF("North", Region, Revenue > 10000)`,
        `=COUNTIFS(Region, "North", Sales, ">10000")`,
        `=SUM(IF(Region="North" AND Revenue>10000, Sales))`,
      ],
      correctIndex: 0,
      explanation:
        "In Excel, `SUMIFS` places the `sum_range` as the first argument, followed by pairs of `criteria_range` and `criteria` strings, such as `=SUMIFS(Sales, Region, \"North\", Revenue, \">10000\")`.",
    },
    {
      id: "xl-q3",
      skillId: "excel",
      competency: "Power Query Data Cleansing",
      difficulty: "Advanced",
      question: "In Power Query, when you have months spread horizontally across 12 columns (Jan, Feb, Mar...) and need tabular rows for Pivot analysis, which operation must you perform?",
      options: [
        "Transpose table",
        "Unpivot Columns",
        "Split Column by Delimiter",
        "Group By with Count Rows",
      ],
      correctIndex: 1,
      explanation:
        "`Unpivot Columns` transforms wide-format cross-tabulated data into normalized narrow-format key-value pairs (Attribute and Value), which is essential for relational modeling and Pivot Tables.",
    },
    {
      id: "xl-q4",
      skillId: "excel",
      competency: "Pivot Tables & Calculated Fields",
      difficulty: "Advanced",
      question: "Why does a Calculated Field in a standard Excel Pivot Table return incorrect results when calculating `=Sales / Units` (Average Selling Price) at the Grand Total row?",
      options: [
        "Calculated Fields evaluate the sum of each component field first `=SUM(Sales) / SUM(Units)` rather than averaging the individual row ratios",
        "Pivot Tables do not allow division operators in Calculated Fields",
        "Grand Totals automatically round all fractions to the nearest whole integer",
        "The Units column must be converted into text format before calculating ratios",
      ],
      correctIndex: 0,
      explanation:
        "Calculated fields in Pivot Tables always calculate `=SUM(field1) / SUM(field2)` at the aggregate level. While this is mathematically correct for weighted average price, users expecting an average of individual percentage margins often encounter discrepancies.",
    },
    {
      id: "xl-q5",
      skillId: "excel",
      competency: "Data Validation & Model Auditing",
      difficulty: "Intermediate",
      question: "Which keyboard shortcut in Excel immediately displays all cell dependency precedent arrows pointing to the active formula cell?",
      options: [
        "Ctrl + Shift + Enter",
        "Alt + M + P (or Ctrl + [ )",
        "F9 key",
        "Shift + F2",
      ],
      correctIndex: 1,
      explanation:
        "In Excel formulas auditing, `Alt + M + P` triggers 'Trace Precedents' on the ribbon, and `Ctrl + [` directly navigates to the first direct precedent cell.",
    },
  ],

  "public-speaking": [
    {
      id: "ps-q1",
      skillId: "public-speaking",
      competency: "Audience Profiling & The Hook",
      difficulty: "Intermediate",
      question: "What is the most effective approach for the opening 30 seconds of an executive keynote presentation?",
      options: [
        "Introduce your title, company history, and apologize for technical difficulties",
        "Open with a compelling problem hook, counterintuitive data point, or provocative question that directly addresses the audience's core priority",
        "Read verbatim from the presentation agenda slide to set expectations",
        "Ask audience members to stand up and do stretching exercises",
      ],
      correctIndex: 1,
      explanation:
        "High-impact speakers avoid opening with pleasantries or agenda slides. A provocative insight, urgent customer problem, or high-stakes metric instantly aligns executive cognitive focus.",
    },
    {
      id: "ps-q2",
      skillId: "public-speaking",
      competency: "Vocal Modality & Pausing",
      difficulty: "Intermediate",
      question: "When a speaker feels the urge to use filler words ('um', 'ah', 'you know'), what evidence-based technique prevents them?",
      options: [
        "Speaking significantly faster so filler words cannot occur",
        "Replacing the vocal filler with an intentional 2-second silent pause while breathing",
        "Looking strictly at the floor to avoid audience distraction",
        "Holding a microphone in both hands tightly to suppress nervousness",
      ],
      correctIndex: 1,
      explanation:
        "Filler words occur when cognitive processing lags behind vocal speech. Replacing the filler with an intentional silent pause conveys poise, lets the audience absorb key ideas, and resets breath support.",
    },
    {
      id: "ps-q3",
      skillId: "public-speaking",
      competency: "High-Stakes Q&A Handling",
      difficulty: "Advanced",
      question: "What does the 'PREP' framework stand for when answering unexpected or challenging questions from a panel?",
      options: [
        "Point, Reason, Example, Point",
        "Prepare, Rehearse, Evaluate, Polish",
        "Problem, Reaction, Escalation, Panic",
        "Posture, Rhetoric, Emphasis, Projection",
      ],
      correctIndex: 0,
      explanation:
        "The PREP framework (Point -> Reason -> Example -> Point) provides an instant cognitive container for impromptu speaking: state your clear conclusion, justify why with logic, cite a concrete instance, and restate your bottom line.",
    },
    {
      id: "ps-q4",
      skillId: "public-speaking",
      competency: "Storytelling & Narrative Arcs",
      difficulty: "Intermediate",
      question: "In technical presentations, what is the 'Curse of Knowledge' and how is it mitigated?",
      options: [
        "Knowing too much about a topic and mistakenly assuming the audience possesses the same specialized mental models and acronyms",
        "Speaking about confidential trade secrets during a public conference",
        "Forgetting slide numbers midway through a presentation",
        "Using too many statistical diagrams without citing source papers",
      ],
      correctIndex: 0,
      explanation:
        "The Curse of Knowledge describes cognitive bias where an expert cannot reconstruct what it feels like to be a novice. It is overcome using grounded analogies, clear terminology definitions, and relatable real-world examples.",
    },
    {
      id: "ps-q5",
      skillId: "public-speaking",
      competency: "Slide & Visual Economy",
      difficulty: "Advanced",
      question: "According to cognitive load theory (Mayer's multimedia principles), which slide design pattern most harms audience comprehension?",
      options: [
        "Projecting full paragraphs of text on screen while reading different words out loud",
        "Showing a single clear diagram with concise vocal explanation",
        "Using dark background slides in a dimly lit auditorium",
        "Including slide numbers in the footer corner",
      ],
      correctIndex: 0,
      explanation:
        "Mayer's redundancy effect demonstrates that forcing an audience to read dense paragraphs while simultaneously processing spoken auditory words creates cognitive overload and severely impedes retention.",
    },
  ],
  "vlsi-design": [
    {
      id: "vlsi-q1",
      skillId: "vlsi-design",
      competency: "Static Timing Analysis (STA) & Timing Closure",
      difficulty: "Intermediate",
      question: "In synchronous digital design, what condition causes a hold time violation, and how can it be resolved?",
      options: [
        "Data path delay is too long; resolved by increasing the clock frequency",
        "Data arrives too fast before the required hold window passes; resolved by inserting delay buffers in the data path",
        "Clock skew is exactly zero; resolved by adding combinational logic in the clock path",
        "Setup slack is positive; resolved by sizing down the launch flip-flop",
      ],
      correctIndex: 1,
      explanation:
        "A hold violation occurs when data changes too quickly after the active clock edge (T_cq + T_comb < T_hold + T_skew). It is clock-period independent and must be resolved by inserting buffers along the data path to delay data arrival.",
    },
    {
      id: "vlsi-q2",
      skillId: "vlsi-design",
      competency: "Verilog & SystemVerilog RTL Modeling",
      difficulty: "Intermediate",
      question: "Why are non-blocking assignments (<=) strongly recommended for sequential logic in Verilog clocked always blocks?",
      codeSnippet: `always @(posedge clk or negedge rst_n) begin
  if (!rst_n) begin
    q1 <= 1'b0;
    q2 <= 1'b0;
  end else begin
    q1 <= d;
    q2 <= q1; // Shift register behavior
  end
end`,
      options: [
        "To prevent simulation race conditions between registers evaluating on the same clock edge",
        "Because blocking assignments (=) consume twice as much silicon area on FPGA/ASIC",
        "To allow asynchronous reset signals to override the master clock tree",
        "Non-blocking assignments are evaluated immediately in the Active event region",
      ],
      correctIndex: 0,
      explanation:
        "Non-blocking assignments evaluate their RHS in the Active region and schedule the LHS update in the NBA (Non-Blocking Assignment) event region. This guarantees accurate synchronous transfer without race conditions regardless of process execution order.",
    },
    {
      id: "vlsi-q3",
      skillId: "vlsi-design",
      competency: "CMOS Fundamentals & Digital Logic",
      difficulty: "Advanced",
      question: "In CMOS inverter sizing, why is the PMOS transistor channel width (Wp) typically designed to be 2 to 3 times wider than the NMOS channel width (Wn)?",
      options: [
        "Because PMOS subthreshold leakage current is significantly higher than NMOS",
        "Because hole mobility (μp) in silicon is approximately 2 to 3 times lower than electron mobility (μn)",
        "To prevent latch-up by increasing parasitic substrate resistance",
        "Because PMOS threshold voltage (Vtp) is always double the NMOS threshold voltage (Vtn)",
      ],
      correctIndex: 1,
      explanation:
        "The on-resistance and current drive of a MOSFET is directly proportional to carrier mobility. Since electron mobility (μn) is 2-3x higher than hole mobility (μp) in bulk silicon, PMOS must be sized 2-3x wider to equalize rise and fall times and achieve symmetric switching thresholds.",
    },
    {
      id: "vlsi-q4",
      skillId: "vlsi-design",
      competency: "Physical Design & Place-and-Route (PnR)",
      difficulty: "Advanced",
      question: "What is the primary objective of Clock Tree Synthesis (CTS) in the ASIC Physical Design flow?",
      options: [
        "To replace standard cells with high-density analog macroblocks",
        "To balance clock insertion delays and minimize clock skew across all sequential sink pins",
        "To perform DRC (Design Rule Checking) before standard cell placement",
        "To route global power rings around the core area and avoid electro-migration",
      ],
      correctIndex: 1,
      explanation:
        "CTS builds an optimized buffer/inverter tree (e.g., H-Tree, mesh) to distribute the master clock signal across millions of flip-flops while minimizing clock skew, latency, and power dissipation.",
    },
    {
      id: "vlsi-q5",
      skillId: "vlsi-design",
      competency: "Design for Testability (DFT) & FPGA Prototyping",
      difficulty: "Intermediate",
      question: "In Design for Testability (DFT), how does scan chain insertion convert sequential testing into a combinational ATPG problem?",
      options: [
        "By replacing functional flip-flops with scan flip-flops connected into a shift register during test mode",
        "By grounding all clock inputs during manufacturing wafer probing",
        "By replacing all multiplexers with lookup tables (LUTs)",
        "By removing all reset pins from the gate-level netlist",
      ],
      correctIndex: 0,
      explanation:
        "Scan insertion replaces standard flip-flops with scan-enabled flip-flops (Scan DFFs). In test mode (SE=1), all registers link into a serial shift register (scan chain), allowing arbitrary states to be shifted in and responses captured, reducing complex sequential testing to combinational test pattern generation (ATPG).",
    },
  ],
};
