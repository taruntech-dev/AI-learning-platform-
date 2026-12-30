import { LearningGuideData } from "@/lib/types";

export const SAMPLE_LEARNING_GUIDE: LearningGuideData = {
  topic_title: "Event Loop & Promise Microtask Concurrency",
  skill_name: "Modern JavaScript (ES6+)",
  user_score_pct: 34,
  why_this:
    "During your diagnostic assessment, you answered that setTimeout callbacks drain before Promise.then microtasks, and your coding response exhibited an unhandled race condition when debouncing asynchronous fetch requests. Mastering V8 queue priority is essential to eliminate UI latency and state corruption.",
  key_concepts: [
    {
      concept: "Call Stack Execution & Run-to-Completion",
      explanation:
        "JavaScript is single-threaded. Synchronous functions push frames onto the call stack and execute until completion before any queued event callbacks can be processed.",
    },
    {
      concept: "Microtask Queue Priority (Promises & MutationObserver)",
      explanation:
        "The microtask queue drains completely immediately after the active stack empties and before the browser renders or processes the next macrotask timer callback.",
    },
    {
      concept: "Macrotask Scheduling (setTimeout & setImmediate)",
      explanation:
        "Timers and I/O callbacks sit in the macrotask queue. Even with a 0ms delay, a setTimeout callback cannot fire until all pending microtasks have finished executing.",
    },
    {
      concept: "Async/Await Desugaring Mechanics",
      explanation:
        "An async function pauses execution at an await keyword and implicitly queues the remainder of the function body as a promise microtask resolution.",
    },
    {
      concept: "AbortController & Race Condition Cancellation",
      explanation:
        "When concurrent requests resolve out of order, AbortController enables cancelling in-flight fetch promises to prevent outdated responses from overwriting newer state.",
    },
  ],
  study_steps: [
    {
      order: "First",
      title: "Trace Call Stack and Microtask Queue Drainage",
      description:
        "Draw a two-column diagram on paper contrasting the synchronous call stack against the microtask queue for a nested Promise.then chain.",
    },
    {
      order: "Next",
      title: "Debug Event Loop Priorities in Chrome DevTools",
      description:
        "Place breakpoints inside a mixed console.log, setTimeout(0), and Promise.resolve().then() snippet to watch the call stack clear and the microtask checkpoint trigger.",
    },
    {
      order: "Last",
      title: "Implement Concurrency Throttling with AbortSignal",
      description:
        "Construct an async queue manager that limits concurrent API dispatches to 3 simultaneous connections while listening for user cancellation signals.",
    },
  ],
  suggested_resource_types: [
    "Official specification documentation (MDN web docs)",
    "Interactive browser runtime visualizer",
    "Hands-on architectural coding project",
    "Technical deep-dive engineering book",
  ],
  search_queries: [
    "javascript event loop microtask vs macrotask execution order mdn",
    "v8 engine microtask queue draining algorithm explained",
    "cancelling stale fetch requests with abortcontroller react",
    "javascript promise concurrency queue limit 3 parallel",
  ],
  practice_tasks: [
    {
      id: "pt-1",
      title: "Simulate Microtask Starvation",
      description:
        "Write a recursive function that continuously schedules microtasks via Promise.resolve().then() and observe how it starves setTimeout timers and freezes UI rendering.",
    },
    {
      id: "pt-2",
      title: "Build Zero-Dependency Async Queue",
      description:
        "Create a class AsyncQueue(concurrencyLimit: number) that queues async task functions and executes them without exceeding the concurrency threshold.",
    },
    {
      id: "pt-3",
      title: "Fix Race Condition in Typeahead Search",
      description:
        "Refactor an async search input component using AbortController so that older network responses arriving late are automatically aborted.",
    },
  ],
  estimated_time: "3 to 4 hours",
  mini_quiz: [
    {
      id: "mq-1",
      question:
        "If a Promise.then handler queues another Promise.then handler, when does the second handler execute?",
      options: [
        "In the next turn of the event loop after macrotasks",
        "Immediately during the same microtask checkpoint before any macrotasks run",
        "Only after requestAnimationFrame fires",
        "Concurrently on a background worker thread",
      ],
      correctIndex: 1,
      explanation:
        "The microtask queue continuously drains all microtasks, including newly scheduled microtasks, until the queue is completely empty before yielding control to macrotasks.",
    },
    {
      id: "mq-2",
      question:
        "What happens when calling abortController.abort() on an ongoing fetch() request?",
      options: [
        "The server immediately shuts down",
        "The fetch promise rejects immediately with a DOMException named 'AbortError'",
        "The fetch returns null instead of a Response object",
        "The browser halts all JavaScript execution on the page",
      ],
      correctIndex: 1,
      explanation:
        "When an AbortSignal receives the abort event, the associated fetch promise rejects with an AbortError DOMException, which can be safely caught in a try/catch block.",
    },
    {
      id: "mq-3",
      question:
        "Why does `async function test() { await null; return 1; }` yield control to the event loop?",
      options: [
        "It doesn't yield control if the value is null",
        "`await` always pauses execution and wraps the remaining code in an implicit microtask callback",
        "`null` triggers garbage collection pauses",
        "Only setTimeout can yield control to the event loop",
      ],
      correctIndex: 1,
      explanation:
        "In modern ECMAScript specifications, the `await` expression wraps even non-promise primitives into a microtask suspension, ensuring consistent asynchronous execution semantics.",
    },
  ],
  last_generated: "October 3, 2026",
  disclaimer:
    "AI suggestions are guidance only. Verify resources before relying on them.",
};
