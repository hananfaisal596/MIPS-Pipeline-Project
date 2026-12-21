/* =================================================
   MIPS PIPELINE HAZARD SIMULATOR
   VERSION 3.2
   Pipeline + Forwarding + Branch Delay Slot
================================================= */

const STAGES = ["IF", "ID", "EX", "MEM", "WB"];

const instructionSets = {
    example: [
        {
            name: "ADD $t0, $t1, $t2",
            dest: "$t0",
            src: ["$t1", "$t2"]
        },
        {
            name: "SUB $t3, $t0, $t4",
            dest: "$t3",
            src: ["$t0", "$t4"]
        },
        {
            name: "ADD $t5, $t3, $t6",
            dest: "$t5",
            src: ["$t3", "$t6"]
        },
        {
            name: "AND $t7, $t8, $t9",
            dest: "$t7",
            src: ["$t8", "$t9"]
        }
    ]
};

// ================================================
// 1. HTML ELEMENTS
// ================================================

const modeSelect = document.getElementById("mode");
const instructionSelect = document.getElementById("instructionSet");

const runBtn = document.getElementById("runBtn");
const resetBtn = document.getElementById("resetBtn");

const instructionCount = document.getElementById("instructionCount");
const cycleCount = document.getElementById("cycleCount");
const stallCount = document.getElementById("stallCount");
const forwardingCount = document.getElementById("forwardingCount");

const pipelineBody = document.getElementById("pipelineBody");
const hazardResults = document.getElementById("hazardResults");
const pipelineTable = document.getElementById("pipelineTable");

// ================================================
// 2. ANIMATION CONTROLS
// ================================================

const actions = document.querySelector(".actions");

const animationControls = document.createElement("div");

animationControls.className = "animation-controls";

animationControls.innerHTML = `
    <button id="playBtn" class="primary-btn" disabled>
        ▶ Play
    </button>

    <button id="pauseBtn" class="secondary-btn" disabled>
        ⏸ Pause
    </button>

    <button id="nextBtn" class="secondary-btn" disabled>
        ⏭ Next Cycle
    </button>

    <span id="cycleIndicator">Cycle: 0</span>
`;

if (actions) {
    actions.appendChild(animationControls);
}

const playBtn = document.getElementById("playBtn");
const pauseBtn = document.getElementById("pauseBtn");
const nextBtn = document.getElementById("nextBtn");
const cycleIndicator = document.getElementById("cycleIndicator");

// ================================================
// 3. APPLICATION STATE
// ================================================

let lastSimulation = null;
let currentCycle = 0;
let animationTimer = null;

const ANIMATION_SPEED = 850;

// ================================================
// 4. DETECT RAW DEPENDENCIES
// ================================================

function detectDependencies(instructions) {

    const dependencies = [];

    instructions.forEach((current, index) => {

        current.src.forEach(register => {

            for (let j = index - 1; j >= 0; j--) {

                if (instructions[j].dest === register) {

                    dependencies.push({
                        producer: j,
                        consumer: index,
                        register
                    });

                    break;
                }
            }
        });
    });

    return dependencies;
}

// ================================================
// 5. PIPELINE SCHEDULER
// ================================================

function simulatePipeline(instructions, forwarding) {

    const dependencies = detectDependencies(instructions);

    const schedule = [];

    let totalForwarding = 0;
    let totalStalls = 0;

    instructions.forEach((instruction, index) => {

        // One instruction can enter IF per cycle.

        let startCycle = index === 0
            ? 1
            : schedule[index - 1].start + 1;

        const instructionDependencies = dependencies.filter(
            dep => dep.consumer === index
        );

        instructionDependencies.forEach(dep => {

            const producer = schedule[dep.producer];

            if (forwarding) {

                totalForwarding++;

            } else {

                // Same-cycle WB/ID is allowed.
                // Consumer ID can read in producer WB cycle.

                const requiredStart = producer.start + 3;

                startCycle = Math.max(
                    startCycle,
                    requiredStart
                );
            }
        });

        const previousStart = index === 0
            ? 0
            : schedule[index - 1].start;

        const stalls = Math.max(
            0,
            startCycle - previousStart - 1
        );

        totalStalls += stalls;

        schedule.push({
            instruction,
            start: startCycle,
            stalls,
            dependencies: instructionDependencies
        });
    });

    const totalCycles = schedule.length
        ? Math.max(
            ...schedule.map(item => item.start + 4)
        )
        : 0;

    return {
        schedule,
        dependencies,
        totalCycles,
        totalStalls,
        totalForwarding
    };
}

// ================================================
// 6. GENERATE PIPELINE TABLE
// ================================================

function renderPipelineTable(result) {

    const { schedule, totalCycles } = result;

    let header = `<tr><th>Instruction</th>`;

    for (let cycle = 1; cycle <= totalCycles; cycle++) {

        header += `
            <th data-cycle="${cycle}">
                C${cycle}
            </th>
        `;
    }

    header += `</tr>`;

    let rows = "";

    schedule.forEach((item, index) => {

        const stagePositions = {};

        STAGES.forEach((stage, stageIndex) => {

            stagePositions[item.start + stageIndex] = stage;
        });

        rows += `<tr>`;

        rows += `
            <td class="instruction-name">
                ${item.instruction.name}
            </td>
        `;

        for (let cycle = 1; cycle <= totalCycles; cycle++) {

            const stage = stagePositions[cycle];

            if (stage) {

                const classes = {
                    IF: "stage-if",
                    ID: "stage-id",
                    EX: "stage-ex",
                    MEM: "stage-mem",
                    WB: "stage-wb"
                };

                rows += `
                    <td class="${classes[stage]}"
                        data-cycle="${cycle}">
                        ${stage}
                    </td>
                `;

            } else {

                const previousStart = index === 0
                    ? 0
                    : schedule[index - 1].start;

                const waiting =
                    cycle > previousStart &&
                    cycle < item.start;

                rows += `
                    <td
                        class="${waiting ? "stall-cell" : "empty-cell"}"
                        data-cycle="${cycle}">
                        ${waiting ? "WAIT" : "—"}
                    </td>
                `;
            }
        }

        rows += `</tr>`;
    });

    const tableHead = pipelineTable.querySelector("thead");

    if (tableHead) {
        tableHead.innerHTML = header;
    }

    pipelineBody.innerHTML = rows;
}

// ================================================
// 7. HAZARD ANALYSIS
// ================================================

function renderHazardAnalysis(result, forwarding) {

    const { dependencies, schedule } = result;

    let html = "";

    if (dependencies.length === 0) {

        html = `
            <div class="hazard-item">
                <h3>No RAW Dependencies Detected</h3>
                <p>No read-after-write hazards found.</p>
            </div>
        `;

    } else {

        dependencies.forEach(dep => {

            const producer = schedule[dep.producer];
            const consumer = schedule[dep.consumer];

            html += `
                <div class="hazard-item">

                    <h3>RAW Data Dependency Detected</h3>

                    <p>
                        Producer:
                        <strong>
                            ${producer.instruction.name}
                        </strong>
                    </p>

                    <p>
                        Consumer:
                        <strong>
                            ${consumer.instruction.name}
                        </strong>
                    </p>

                    <p>
                        Shared Register:
                        <strong>${dep.register}</strong>
                    </p>

                    <p>
                        ${
                            forwarding
                            ? `<span class="forwarding-label">
                                EX-to-EX Forwarding Applied
                               </span>`
                            : `<span class="hazard-label">
                                Waiting for Producer WB
                               </span>`
                        }
                    </p>

                </div>
            `;
        });
    }

    html += `
        <div class="hazard-item">

            <h3>Simulation Summary</h3>

            <p>Total Instructions: ${schedule.length}</p>

            <p>Total Clock Cycles: ${result.totalCycles}</p>

            <p>Total Scheduling Stalls: ${result.totalStalls}</p>

            <p>Total Forwarding Paths: ${result.totalForwarding}</p>

        </div>
    `;

    hazardResults.innerHTML = html;
}

// ================================================
// 8. DASHBOARD STATISTICS
// ================================================

function updateStatistics(result) {

    instructionCount.textContent = result.schedule.length;
    cycleCount.textContent = result.totalCycles;
    stallCount.textContent = result.totalStalls;
    forwardingCount.textContent = result.totalForwarding;
}

// ================================================
// 9. UPDATE CURRENT CYCLE
// ================================================

function updateCycleDisplay() {

    if (!lastSimulation) return;

    document.querySelectorAll(".current-cycle").forEach(element => {

        element.classList.remove("current-cycle");
    });

    document.querySelectorAll(
        `[data-cycle="${currentCycle}"]`
    ).forEach(element => {

        element.classList.add("current-cycle");
    });

    cycleIndicator.textContent =
        `Cycle: ${currentCycle} / ${lastSimulation.totalCycles}`;
}

// ================================================
// 10. STOP ANIMATION
// ================================================

function pauseSimulation() {

    if (animationTimer !== null) {

        clearInterval(animationTimer);

        animationTimer = null;
    }

    if (lastSimulation && currentCycle < lastSimulation.totalCycles) {

        playBtn.disabled = false;
        pauseBtn.disabled = true;
        nextBtn.disabled = false;
    }
}

// ================================================
// 11. ADVANCE ONE CYCLE
// ================================================

function nextCycle() {

    if (!lastSimulation) return;

    pauseSimulation();

    if (currentCycle < lastSimulation.totalCycles) {

        currentCycle++;

        updateCycleDisplay();
    }

    if (currentCycle >= lastSimulation.totalCycles) {

        playBtn.disabled = true;
        pauseBtn.disabled = true;
        nextBtn.disabled = true;
    }
}

// ================================================
// 12. PLAY AUTOMATICALLY
// ================================================

function playSimulation() {

    if (!lastSimulation) return;

    if (currentCycle >= lastSimulation.totalCycles) return;

    if (animationTimer !== null) return;

    playBtn.disabled = true;
    pauseBtn.disabled = false;
    nextBtn.disabled = false;

    animationTimer = setInterval(() => {

        currentCycle++;

        updateCycleDisplay();

        if (currentCycle >= lastSimulation.totalCycles) {

            pauseSimulation();

            playBtn.disabled = true;
            pauseBtn.disabled = true;
            nextBtn.disabled = true;
        }

    }, ANIMATION_SPEED);
}

// ================================================
// 13. RUN SIMULATION
// ================================================

function runSimulation() {

    pauseSimulation();

    const selectedSet = instructionSelect.value;

    const instructions = instructionSets[selectedSet];

    if (!instructions) {

        alert("Please select a valid instruction set.");

        return;
    }

    const forwarding = modeSelect.value === "forwarding";

    lastSimulation = simulatePipeline(
        instructions,
        forwarding
    );

    renderPipelineTable(lastSimulation);

    renderHazardAnalysis(
        lastSimulation,
        forwarding
    );

    updateStatistics(lastSimulation);

    currentCycle = 1;

    updateCycleDisplay();

    playBtn.disabled = false;
    pauseBtn.disabled = true;
    nextBtn.disabled = false;

    console.log("MIPS PIPELINE SIMULATION");
    console.log("Mode:", modeSelect.value);
    console.log("Results:", lastSimulation);

    console.table(
        lastSimulation.schedule.map(item => ({

            instruction: item.instruction.name,

            IF: item.start,

            ID: item.start + 1,

            EX: item.start + 2,

            MEM: item.start + 3,

            WB: item.start + 4,

            stalls: item.stalls
        }))
    );
}

// ================================================
// 14. RESET SIMULATOR
// ================================================

function resetSimulation() {

    pauseSimulation();

    lastSimulation = null;

    currentCycle = 0;

    instructionCount.textContent = "4";
    cycleCount.textContent = "0";
    stallCount.textContent = "0";
    forwardingCount.textContent = "0";

    pipelineBody.innerHTML = `
        <tr>
            <td colspan="2">
                Run simulation to view pipeline execution.
            </td>
        </tr>
    `;

    const tableHead = pipelineTable.querySelector("thead");

    if (tableHead) {

        tableHead.innerHTML = `
            <tr>
                <th>Instruction</th>
                <th>Pipeline Status</th>
            </tr>
        `;
    }

    hazardResults.innerHTML = `
        <div class="empty-state">
            No simulation data available.
        </div>
    `;

    cycleIndicator.textContent = "Cycle: 0";

    playBtn.disabled = true;
    pauseBtn.disabled = true;
    nextBtn.disabled = true;
}

// ================================================
// 15. BUTTON EVENTS
// ================================================

runBtn.addEventListener("click", runSimulation);

resetBtn.addEventListener("click", resetSimulation);

playBtn.addEventListener("click", playSimulation);

pauseBtn.addEventListener("click", pauseSimulation);

nextBtn.addEventListener("click", nextCycle);

// ================================================
// 16. INITIALIZE APPLICATION
// ================================================

function initializeApp() {

    resetSimulation();
}

initializeApp();

// ================================================
// 17. BRANCH DELAY SLOT DEMONSTRATION
// ================================================

const branchOutcome = document.getElementById("branchOutcome");

const runBranchBtn = document.getElementById("runBranchBtn");

const resetBranchBtn = document.getElementById("resetBranchBtn");

const branchResults = document.getElementById("branchResults");

const branchProgram = [
    {
        name: "BEQ $t0, $t1, TARGET",
        type: "branch"
    },
    {
        name: "ADD $s0, $s1, $s2",
        type: "slot"
    },
    {
        name: "SUB $s3, $s4, $s5",
        type: "sequential"
    },
    {
        name: "OR $t6, $t7, $t8 (TARGET)",
        type: "target"
    }
];

// ================================================
// 18. BUILD BRANCH TABLE
// ================================================

function buildBranchTable(rows, delaySlotEnabled = false) {

    const totalCycles = rows.length + 4;

    let html = `
        <div class="table-wrapper">

        <table>

        <thead>

        <tr>

        <th>Instruction</th>
    `;

    for (let cycle = 1; cycle <= totalCycles; cycle++) {

        html += `<th>C${cycle}</th>`;
    }

    html += `</tr></thead><tbody>`;

    rows.forEach((row, index) => {

        const start = index + 1;

        html += `<tr><td>${row.name}</td>`;

        for (let cycle = 1; cycle <= totalCycles; cycle++) {

            const stageIndex = cycle - start;

            if (stageIndex >= 0 && stageIndex < STAGES.length) {

                // Highlight delay slot only in delayed mode.

                const extraClass =
                    delaySlotEnabled && row.type === "slot"
                    ? "delay-slot"
                    : "executed";

                html += `
                    <td class="${extraClass}">
                        ${STAGES[stageIndex]}
                    </td>
                `;

            } else {

                html += `<td>—</td>`;
            }
        }

        html += `</tr>`;
    });

    html += `</tbody></table></div>`;

    return {
        html,
        totalCycles
    };
}

// ================================================
// 19. RUN BRANCH COMPARISON
// ================================================

function runBranchComparison() {

    const taken = branchOutcome.value === "taken";

    // Instructions executed with a branch delay slot.

    const delayedRows = taken
        ? [
            branchProgram[0],
            branchProgram[1],
            branchProgram[3]
        ]
        : [
            branchProgram[0],
            branchProgram[1],
            branchProgram[2],
            branchProgram[3]
        ];

    // Instructions executed without a branch delay slot.

    const normalRows = taken
        ? [
            branchProgram[0],
            branchProgram[3]
        ]
        : [
            branchProgram[0],
            branchProgram[1],
            branchProgram[2],
            branchProgram[3]
        ];

    const delayed = buildBranchTable(delayedRows, true);

    const normal = buildBranchTable(normalRows, false);

    const outcomeText = taken ? "Taken" : "Not taken";

    // Dynamic explanation for delayed branch execution.

    const delayedExplanation = taken
        ? "The branch is taken, but the ADD instruction immediately after the branch still executes as the delay-slot instruction. Execution then continues at TARGET."
        : "The branch is not taken. The ADD instruction executes as the delay-slot instruction, followed by SUB and OR in sequential order.";

    // Dynamic explanation for non-delayed branch execution.

    const normalExplanation = taken
        ? "The branch is taken, so the ADD and SUB instructions are skipped and execution continues at TARGET."
        : "The branch is not taken, so execution continues sequentially through ADD, SUB, and OR. No instructions are skipped.";

    // Dynamic observation.

    const observation = taken
        ? "With a delay slot, the ADD instruction still executes even though the branch is taken. Without a delay slot, that sequential instruction is skipped."
        : "When the branch is not taken, both models continue through the sequential instructions, so this example has the same instruction count and cycle count.";

    branchResults.className = "branch-results";

    branchResults.innerHTML = `
        <div class="branch-card">

            <h3>With Branch Delay Slot</h3>

            <p class="branch-meta">

                Outcome: ${outcomeText}

                · Executed instructions: ${delayedRows.length}

                · Pipeline cycles: ${delayed.totalCycles}

            </p>

            ${delayed.html}

            <p class="branch-meta">

                ${delayedExplanation}

            </p>

        </div>

        <div class="branch-card">

            <h3>Without Branch Delay Slot</h3>

            <p class="branch-meta">

                Outcome: ${outcomeText}

                · Executed instructions: ${normalRows.length}

                · Pipeline cycles: ${normal.totalCycles}

            </p>

            ${normal.html}

            <p class="branch-meta">

                ${normalExplanation}

            </p>

        </div>

        <div class="branch-note">

            <strong>What to observe:</strong>

            ${observation}

            <br><br>

            <strong>Model assumption:</strong>

            This educational comparison counts five-stage
            pipeline cycles as executed instructions + 4,
            with no extra branch-resolution penalty.

        </div>
    `;
}

// ================================================
// 20. RESET BRANCH DEMO
// ================================================

function resetBranchDemo() {

    branchOutcome.value = "taken";

    branchResults.className = "branch-results empty-state";

    branchResults.textContent =
        "Select a branch outcome and run the comparison to see how the delay slot changes execution.";
}

// ================================================
// 21. BRANCH BUTTON EVENTS
// ================================================

runBranchBtn.addEventListener(
    "click",
    runBranchComparison
);

resetBranchBtn.addEventListener(
    "click",
    resetBranchDemo
);

/* =================================================
   END OF SCRIPT
   MIPS PIPELINE HAZARD SIMULATOR
   VERSION 3.2
================================================= */


/* =================================================
   PERFORMANCE COMPARISON MODULE
   VERSION 3.3
================================================= */

const performanceResults = document.getElementById(
    "performanceResults"
);

// ================================================
// CALCULATE PERFORMANCE METRICS
// ================================================

function calculatePerformance(instructions) {

    // Simulate the same instructions without forwarding.

    const withoutForwarding = simulatePipeline(
        instructions,
        false
    );

    // Simulate the same instructions with forwarding.

    const withForwarding = simulatePipeline(
        instructions,
        true
    );

    const instructionTotal = instructions.length;

    const cyclesWithout = withoutForwarding.totalCycles;

    const cyclesWith = withForwarding.totalCycles;

    const stallsWithout = withoutForwarding.totalStalls;

    const stallsWith = withForwarding.totalStalls;

    // Number of clock cycles saved.

    const cyclesSaved = cyclesWithout - cyclesWith;

    // Number of stalls removed.

    const stallsSaved = stallsWithout - stallsWith;

    // Percentage reduction in clock cycles.

    const cycleReduction = cyclesWithout > 0
        ? (cyclesSaved / cyclesWithout) * 100
        : 0;

    // Percentage of stalls eliminated.

    const stallReduction = stallsWithout > 0
        ? (stallsSaved / stallsWithout) * 100
        : 0;

    // Performance speedup assuming equal clock periods.

    const speedup = cyclesWith > 0
        ? cyclesWithout / cyclesWith
        : 0;

    // Cycles per instruction.

    const cpiWithout = instructionTotal > 0
        ? cyclesWithout / instructionTotal
        : 0;

    const cpiWith = instructionTotal > 0
        ? cyclesWith / instructionTotal
        : 0;

    return {

        instructionTotal,

        cyclesWithout,

        cyclesWith,

        stallsWithout,

        stallsWith,

        cyclesSaved,

        stallsSaved,

        cycleReduction,

        stallReduction,

        speedup,

        cpiWithout,

        cpiWith,

        forwardingWithout:
            withoutForwarding.totalForwarding,

        forwardingWith:
            withForwarding.totalForwarding

    };
}

// ================================================
// RENDER PERFORMANCE COMPARISON
// ================================================

function renderPerformanceComparison(instructions) {

    if (!performanceResults) return;

    const result = calculatePerformance(instructions);

    const maxCycles = Math.max(
        result.cyclesWithout,
        result.cyclesWith,
        1
    );

    const widthWithout =
        (result.cyclesWithout / maxCycles) * 100;

    const widthWith =
        (result.cyclesWith / maxCycles) * 100;

    const stallReductionText = result.stallsWithout > 0
        ? `${result.stallReduction.toFixed(2)}%`
        : "N/A";

    performanceResults.className = "performance-results";

    performanceResults.innerHTML = `

        <div class="performance-grid">

            <div class="performance-card">

                <span>Clock Cycles Saved</span>

                <h3>${result.cyclesSaved}</h3>

                <small>Fewer execution cycles</small>

            </div>

            <div class="performance-card">

                <span>Performance Speedup</span>

                <h3>${result.speedup.toFixed(2)}×</h3>

                <small>With forwarding enabled</small>

            </div>

            <div class="performance-card">

                <span>Cycle Reduction</span>

                <h3>${result.cycleReduction.toFixed(2)}%</h3>

                <small>Reduction in total cycles</small>

            </div>

            <div class="performance-card">

                <span>Stalls Eliminated</span>

                <h3>${stallReductionText}</h3>

                <small>${result.stallsSaved} stalls removed</small>

            </div>

        </div>

        <!-- CLOCK CYCLE COMPARISON -->

        <div class="performance-chart">

            <h3>Clock Cycle Comparison</h3>

            <div class="performance-bar-group">

                <div class="performance-bar-label">

                    <span>Without Forwarding</span>

                    <strong>
                        ${result.cyclesWithout} Cycles
                    </strong>

                </div>

                <div class="performance-bar-track">

                    <div
                        class="performance-bar-fill performance-bar-off"
                        style="width: ${widthWithout}%">
                    </div>

                </div>

            </div>

            <div class="performance-bar-group">

                <div class="performance-bar-label">

                    <span>With Forwarding</span>

                    <strong>
                        ${result.cyclesWith} Cycles
                    </strong>

                </div>

                <div class="performance-bar-track">

                    <div
                        class="performance-bar-fill performance-bar-on"
                        style="width: ${widthWith}%">
                    </div>

                </div>

            </div>

        </div>

        <!-- PERFORMANCE COMPARISON TABLE -->

        <div class="table-wrapper">

            <table class="performance-table">

                <thead>

                    <tr>

                        <th>Performance Metric</th>

                        <th>Without Forwarding</th>

                        <th>With Forwarding</th>

                    </tr>

                </thead>

                <tbody>

                    <tr>

                        <td>Total Instructions</td>

                        <td>${result.instructionTotal}</td>

                        <td>${result.instructionTotal}</td>

                    </tr>

                    <tr>

                        <td>Clock Cycles</td>

                        <td class="value-off">
                            ${result.cyclesWithout}
                        </td>

                        <td class="value-on">
                            ${result.cyclesWith}
                        </td>

                    </tr>

                    <tr>

                        <td>Pipeline Stalls</td>

                        <td class="value-off">
                            ${result.stallsWithout}
                        </td>

                        <td class="value-on">
                            ${result.stallsWith}
                        </td>

                    </tr>

                    <tr>

                        <td>Cycles Per Instruction (CPI)</td>

                        <td class="value-off">
                            ${result.cpiWithout.toFixed(2)}
                        </td>

                        <td class="value-on">
                            ${result.cpiWith.toFixed(2)}
                        </td>

                    </tr>

                    <tr>

                        <td>Forwarding Paths</td>

                        <td>
                            ${result.forwardingWithout}
                        </td>

                        <td class="value-on">
                            ${result.forwardingWith}
                        </td>

                    </tr>

                </tbody>

            </table>

        </div>

        <!-- PERFORMANCE OBSERVATION -->

        <div class="performance-note">

            <strong>Performance Analysis:</strong>

            For this instruction sequence, forwarding
            saves ${result.cyclesSaved} clock cycles
            and removes ${result.stallsSaved} scheduling stalls.

            The total cycle count decreases from
            ${result.cyclesWithout} to
            ${result.cyclesWith}, resulting in a
            ${result.cycleReduction.toFixed(2)}%
            cycle reduction.

            <br><br>

            <strong>Model Assumption:</strong>

            Speedup assumes equal clock periods.
            Results are based on the simulator's
            simplified ALU instruction scheduling model.

        </div>

    `;

    console.log("PERFORMANCE COMPARISON");

    console.table({

        "Without Forwarding": {

            Cycles: result.cyclesWithout,

            Stalls: result.stallsWithout,

            CPI: result.cpiWithout.toFixed(2)

        },

        "With Forwarding": {

            Cycles: result.cyclesWith,

            Stalls: result.stallsWith,

            CPI: result.cpiWith.toFixed(2)

        }

    });
}

// ================================================
// RESET PERFORMANCE COMPARISON
// ================================================

function resetPerformanceComparison() {

    if (!performanceResults) return;

    performanceResults.className = "empty-state";

    performanceResults.textContent =
        "Run simulation to view performance comparison.";
}

// ================================================
// CONNECT PERFORMANCE MODULE TO EXISTING BUTTONS
// ================================================

runBtn.addEventListener("click", function () {

    const selectedInstructions =
        instructionSets[instructionSelect.value];

    if (selectedInstructions) {

        renderPerformanceComparison(
            selectedInstructions
        );

    }

});

resetBtn.addEventListener("click", function () {

    resetPerformanceComparison();

});

// Initialize performance section.

resetPerformanceComparison();

/* =================================================
   END PERFORMANCE COMPARISON MODULE
   VERSION 3.3
================================================= */



/* =================================================
   VISUAL FORWARDING ARROWS
   VERSION 3.4
================================================= */

(function initializeForwardingVisualization() {

    const wrapper = pipelineTable.closest(".table-wrapper");

    if (!wrapper) return;

    const SVG_NS = "http://www.w3.org/2000/svg";

    // =============================================
    // CREATE FORWARDING CANVAS
    // =============================================

    const canvas = document.createElement("div");

    canvas.className = "forwarding-canvas";

    wrapper.insertBefore(canvas, pipelineTable);

    canvas.appendChild(pipelineTable);

    // =============================================
    // CREATE SVG OVERLAY
    // =============================================

    const overlay = document.createElementNS(
        SVG_NS,
        "svg"
    );

    overlay.classList.add("forwarding-overlay");

    overlay.setAttribute("aria-hidden", "true");

    canvas.appendChild(overlay);

    // =============================================
    // CREATE FORWARDING LEGEND
    // =============================================

    const legend = document.createElement("div");

    legend.className = "forwarding-legend";

    legend.hidden = true;

    wrapper.insertAdjacentElement("afterend", legend);

    // =============================================
    // CREATE SVG ELEMENT
    // =============================================

    function createSVGElement(tag, attributes = {}) {

        const element = document.createElementNS(
            SVG_NS,
            tag
        );

        Object.entries(attributes).forEach(
            ([name, value]) => {

                element.setAttribute(name, value);

            }
        );

        return element;
    }

    // =============================================
    // CLEAR FORWARDING VISUALIZATION
    // =============================================

    function clearForwardingArrows() {

        overlay.replaceChildren();

        pipelineTable.querySelectorAll(
            ".forwarding-source, .forwarding-target"
        ).forEach(cell => {

            cell.classList.remove(
                "forwarding-source",
                "forwarding-target"
            );

        });

        legend.hidden = true;

        legend.textContent = "";
    }

    // =============================================
    // GET PIPELINE STAGE CELL
    // =============================================

    function getStageCell(instructionIndex, cycle) {

        const row = pipelineBody.rows[instructionIndex];

        if (!row) return null;

        return row.querySelector(
            `[data-cycle="${cycle}"]`
        );
    }

    // =============================================
    // CREATE ARROWHEAD
    // =============================================

    function createArrowMarker() {

        const defs = createSVGElement("defs");

        const marker = createSVGElement("marker", {

            id: "pipelineForwardingArrowHead",

            markerWidth: 8,

            markerHeight: 8,

            refX: 7,

            refY: 4,

            orient: "auto",

            markerUnits: "userSpaceOnUse"

        });

        const arrowHead = createSVGElement("path", {

            d: "M 0 0 L 8 4 L 0 8 Z",

            fill: "#2de6a2"

        });

        marker.appendChild(arrowHead);

        defs.appendChild(marker);

        overlay.appendChild(defs);
    }

    // =============================================
    // DRAW ONE FORWARDING ARROW
    // =============================================

    function drawForwardingArrow(
        sourceCell,
        targetCell,
        register,
        active
    ) {

        const canvasRect =
            canvas.getBoundingClientRect();

        const sourceRect =
            sourceCell.getBoundingClientRect();

        const targetRect =
            targetCell.getBoundingClientRect();

        const x1 =
            sourceRect.left -
            canvasRect.left +
            sourceRect.width / 2;

        const y1 =
            sourceRect.bottom -
            canvasRect.top - 3;

        const x2 =
            targetRect.left -
            canvasRect.left +
            targetRect.width / 2;

        const y2 =
            targetRect.top -
            canvasRect.top + 5;

        const middleY = (y1 + y2) / 2;

        const path = createSVGElement("path", {

            d: `
                M ${x1} ${y1}
                C ${x1} ${middleY},
                  ${x2} ${middleY},
                  ${x2} ${y2}
            `,

            class: active
                ? "forwarding-arrow forwarding-arrow-active"
                : "forwarding-arrow",

            "marker-end":
                "url(#pipelineForwardingArrowHead)"

        });

        const label = createSVGElement("text", {

            x: (x1 + x2) / 2,

            y: middleY - 5,

            class: "forwarding-arrow-label"

        });

        label.textContent = register;

        overlay.appendChild(path);

        overlay.appendChild(label);

        sourceCell.classList.add(
            "forwarding-source"
        );

        targetCell.classList.add(
            "forwarding-target"
        );
    }

    // =============================================
    // RENDER ALL AVAILABLE FORWARDING PATHS
    // =============================================

    function renderForwardingArrows() {

        clearForwardingArrows();

        if (!lastSimulation) return;

        if (lastSimulation.totalForwarding === 0) return;

        const { schedule, dependencies } =
            lastSimulation;

        overlay.setAttribute(
            "viewBox",
            `0 0 ${canvas.clientWidth} ${canvas.clientHeight}`
        );

        createArrowMarker();

        let visiblePaths = 0;

        dependencies.forEach(dependency => {

            const producer =
                schedule[dependency.producer];

            const consumer =
                schedule[dependency.consumer];

            if (!producer || !consumer) return;

            // EX is the third pipeline stage.

            const producerEX = producer.start + 2;

            const consumerEX = consumer.start + 2;

            // Reveal the arrow when the consumer
            // reaches its execution stage.

            if (currentCycle < consumerEX) return;

            const sourceCell = getStageCell(
                dependency.producer,
                producerEX
            );

            const targetCell = getStageCell(
                dependency.consumer,
                consumerEX
            );

            if (!sourceCell || !targetCell) return;

            drawForwardingArrow(
                sourceCell,
                targetCell,
                dependency.register,
                currentCycle === consumerEX
            );

            visiblePaths++;
        });

        legend.hidden = false;

        legend.innerHTML = `

            <span class="forwarding-legend-icon">
                ↘
            </span>

            <strong>EX-to-EX Forwarding</strong>

            <span>
                ${visiblePaths} /
                ${lastSimulation.totalForwarding}
                paths visualized
            </span>

            <span>
                Green arrows represent forwarded
                register values.
            </span>

        `;
    }

    // =============================================
    // SCHEDULE VISUAL UPDATE
    // =============================================

    let pendingFrame = null;

    function scheduleArrowUpdate() {

        if (pendingFrame !== null) {

            cancelAnimationFrame(pendingFrame);

        }

        pendingFrame = requestAnimationFrame(() => {

            pendingFrame = null;

            renderForwardingArrows();

        });
    }

    // =============================================
    // CONNECT TO EXISTING SIMULATION
    // =============================================

    const cycleObserver = new MutationObserver(
        scheduleArrowUpdate
    );

    cycleObserver.observe(cycleIndicator, {

        childList: true,

        characterData: true,

        subtree: true

    });

    const pipelineObserver = new MutationObserver(
        scheduleArrowUpdate
    );

    pipelineObserver.observe(pipelineTable, {

        childList: true,

        subtree: true

    });

    runBtn.addEventListener(
        "click",
        scheduleArrowUpdate
    );

    resetBtn.addEventListener(
        "click",
        clearForwardingArrows
    );

    // Keep arrows aligned on different screen sizes.

    window.addEventListener(
        "resize",
        scheduleArrowUpdate
    );

    if (typeof ResizeObserver !== "undefined") {

        const resizeObserver = new ResizeObserver(
            scheduleArrowUpdate
        );

        resizeObserver.observe(canvas);
    }

    scheduleArrowUpdate();

})();

/* =================================================
   END VISUAL FORWARDING ARROWS
   VERSION 3.4
================================================= */