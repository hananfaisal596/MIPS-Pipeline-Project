# MIPS Pipeline Hazard Simulator

**Computer Architecture Project | Semester 5**

An educational software simulator for understanding instruction pipelining, Read After Write (RAW) data dependencies, operand forwarding, and branch delay slots in a simplified five-stage MIPS processor.

The project combines an interactive browser-based simulator, a Python console simulator, and MIPS Assembly demonstrations executed in MARS. The website and Python models illustrate pipeline timing and performance, while MARS verifies functional register and control-flow results.

## Project Details

| Field | Details |
|---|---|
| University | [University Name] |
| Department | [Department Name] |
| Course | Computer Architecture |
| Semester | 5 |
| Student Name(s) | [Student Name(s)] |
| Registration Number(s) | [Registration Number(s)] |
| Submitted to | [Instructor Name] |
| Submission date | [Date] |

## Table of Contents

- [Objectives](#objectives)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Project Structure](#project-structure)
- [Requirements](#requirements)
- [How to Run](#how-to-run)
- [Five-Stage Pipeline](#five-stage-pipeline)
- [Data Hazards and Forwarding](#data-hazards-and-forwarding)
- [Performance Results](#performance-results)
- [Branch Delay Slot](#branch-delay-slot)
- [Implementation Overview](#implementation-overview)
- [Testing and Validation](#testing-and-validation)
- [Limitations and Future Work](#limitations-and-future-work)
- [Troubleshooting](#troubleshooting)
- [References](#references)

## Objectives

- Understand instruction-level parallelism in a five-stage MIPS pipeline.
- Identify RAW data dependencies between instructions.
- Illustrate scheduling stalls when forwarding is disabled.
- Demonstrate how operand forwarding resolves adjacent ALU dependencies.
- Compare clock cycles, stalls, forwarding paths, CPI, and speedup.
- Explain the effect of delayed branching for taken and not-taken branches.
- Connect modeled pipeline behavior with functional MIPS Assembly execution.

## Features

### Web Simulator

- Interactive dashboard displaying instruction count, clock cycles, stalls and forwarding paths.
- With-forwarding and without-forwarding simulation modes.
- Color-coded IF, ID, EX, MEM and WB pipeline stages.
- RAW dependency analysis and WAIT cells for scheduling delays.
- Play, Pause, Next Cycle and Reset controls.
- Performance comparison of the two pipeline modes.
- Branch delay-slot comparison for taken and not-taken branches.

### Python Simulator

- Console-based dependency detection and scheduling.
- Pipeline execution tables for both forwarding modes.
- Producer/consumer register analysis and forwarding path reporting.
- CPI, cycle reduction, stall reduction and speedup calculation.
- All four branch outcome/delay-slot combinations.

### MIPS Assembly Demonstrations

- Arithmetic and logical instruction results.
- Examples of RAW dependencies between consecutive instructions.
- Branch delay slot verification using MARS delayed branching settings.

## Technologies Used

| Technology | Role |
|---|---|
| HTML | Web interface structure |
| CSS | Styling and pipeline visualization |
| JavaScript | Browser scheduling logic and interaction |
| Python 3 | Console simulation and performance analysis |
| MIPS Assembly | Functional instruction and branch demonstrations |
| MARS | Assembling, executing and debugging MIPS Assembly |
| Visual Studio Code | Source code editing and terminal execution |

## Project Structure

The following is a **recommended final submission layout**. Keep the existing names and locations of your working files if they differ. The Python command below uses the verified `simulator/pipeline_simulator.py` path. The web files must remain together with their exact names because HTML references `style.css` and `script.js`.

```text
MIPS-Pipeline-Project/
├── README.md
├── website/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── simulator/
│   └── pipeline_simulator.py
├── assembly/
│   ├── data_hazard.asm          # Suggested name for the ALU demo
│   ├── branch_delay_slot.asm
│   └── other demonstration .asm files (if included)
├── diagrams/
│   ├── 01_System_Architecture.png
│   ├── 02_Five_Stage_MIPS_Pipeline.png
│   ├── 03_RAW_Data_Hazard.png
│   ├── 04_Pipeline_Without_Forwarding.png
│   ├── 05_Pipeline_With_Forwarding.png
│   ├── 06_Branch_Delay_Slot_Flowchart.png
│   └── 07_Performance_Comparison.png
├── screenshots/
│   ├── website/
│   ├── python/
│   └── mars/
└── documentation/
    ├── MIPS_Pipeline_Project_Report.docx
    ├── MIPS_Pipeline_Project_Presentation.pptx
    └── MIPS_Pipeline_Viva_Questions_and_Answers.pdf
```

The `screenshots/` and `diagrams/` folders can contain the extracted contents of the supplied ZIP archives. The viva PDF is an optional study resource, not a runtime dependency. MARS and Python are installed separately; their installers are not required in the project ZIP.

## Requirements

- A modern web browser (Chrome, Firefox, Edge, or equivalent).
- Python 3 for the console simulator.
- MARS with a compatible Java runtime for the Assembly demonstrations.
- Visual Studio Code or another text editor (optional).

The demonstrated browser simulator does not require a backend, database or build process. The Python implementation uses standard Python functionality for its predefined simulation, without requiring external packages.

## How to Run

First, extract the project archive (if applicable) and open the main `MIPS-Pipeline-Project` folder in VS Code.

### 1. Website Simulator

1. Locate `index.html` in the web files folder.
2. Open it directly in a web browser. Alternatively, use VS Code Live Server if it is already installed.
3. Select **Default Example** from the instruction set selector.
4. Select **Without Forwarding** and click **Run Simulation**.
5. Observe the full pipeline table, WAIT cells, hazard results and performance metrics.
6. Select **With Forwarding**, then click **Run Simulation** again.
7. Compare the two modes using the performance comparison section.
8. Use **Play**, **Pause** and **Next Cycle** to inspect the highlighted clock cycle; use **Reset** to clear the simulation.
9. In the branch section, choose **Taken** or **Not taken**, then click **Compare Branch Modes**. Use **Reset Branch Demo** to reset that comparison.

The main simulation displays total completion cycles. The cycle indicator shows the current animation cycle separately from the total.

### 2. Python Simulator

From the VS Code terminal, verify that Python is available:

```powershell
python --version
```

Run the simulator from the project root:

```powershell
python simulator/pipeline_simulator.py
```

If the `python` command is unavailable on Windows but the Python launcher is installed, try:

```powershell
py simulator/pipeline_simulator.py
```

The program prints the schedules for both forwarding modes, RAW hazards, forwarding paths, performance statistics and branch simulations. The final console message should indicate successful simulation completion.

### 3. MIPS Assembly in MARS

1. Launch the installed MARS application.
2. Open the Assembly file for the data hazard/forwarding demonstration.
3. Assemble the program and run it (using the Run menu or toolbar).
4. Confirm that the four ALU result registers contain the expected values listed below.
5. Open `branch_delay_slot.asm`.
6. Configure the test registers to make the BEQ condition true for the taken case or false for the not-taken case, using the program's initialization or menu if provided.
7. Enable **Delayed branching** in the MARS settings, reassemble/reset as necessary, and run.
8. Disable delayed branching, then reassemble/reset and run again.
9. Repeat for both branch outcomes and compare the displayed results.

**Important:** MARS verifies arithmetic and branch semantics; it does not measure the clock cycles, CPI, or forwarding paths reported by this project's pipeline models.

## Five-Stage Pipeline

| Stage | Full Name | Purpose |
|---|---|---|
| IF | Instruction Fetch | Fetch an instruction from instruction memory |
| ID | Instruction Decode | Decode and read source registers |
| EX | Execute | Perform arithmetic, logical or address calculations |
| MEM | Memory Access | Access memory if the instruction requires it |
| WB | Write Back | Write the result to the destination register if required |

```text
IF  ->  ID  ->  EX  ->  MEM  ->  WB
Fetch   Decode  Execute  Memory   Write back
```

For `n` instructions and `k` pipeline stages, ideal completion cycles are `n + k - 1`. With four instructions and five stages, the ideal schedule requires eight cycles, including pipeline filling and draining.

## Data Hazards and Forwarding

The predefined ALU sequence is:

```asm
ADD $t0, $t1, $t2    # I1: produces $t0
SUB $t3, $t0, $t4    # I2: consumes $t0, produces $t3
ADD $t5, $t3, $t6    # I3: consumes $t3
AND $t7, $t8, $t9    # I4: independent instruction
```

### Detected RAW Dependencies

| Producer | Consumer | Shared Register |
|---|---|---|
| I1: ADD | I2: SUB | `$t0` |
| I2: SUB | I3: ADD | `$t3` |

The fourth instruction is independent because its source registers are not written by the preceding instructions.

### Without Forwarding

The model permits a consumer's ID stage to read a register in the same cycle that its producer writes the result (WB). It therefore delays adjacent dependent ALU instruction starts by two additional cycles each.

| Instruction | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 | C9 | C10 | C11 | C12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| I1: ADD | IF | ID | EX | MEM | WB | - | - | - | - | - | - | - |
| I2: SUB | - | WAIT | WAIT | IF | ID | EX | MEM | WB | - | - | - | - |
| I3: ADD | - | - | - | - | WAIT | WAIT | IF | ID | EX | MEM | WB | - |
| I4: AND | - | - | - | - | - | - | - | IF | ID | EX | MEM | WB |

`WAIT` indicates a modeled scheduling delay, not an exact trace of the internal IF/ID register freeze of a hardware interlock.

### With Forwarding

Forwarding (also called bypassing) supplies the producer's available result to the consumer's EX stage without waiting for register write-back.

| Instruction | C1 | C2 | C3 | C4 | C5 | C6 | C7 | C8 |
|---|---|---|---|---|---|---|---|---|
| I1: ADD | IF | ID | EX | MEM | WB | - | - | - |
| I2: SUB | - | IF | ID | EX | MEM | WB | - | - |
| I3: ADD | - | - | IF | ID | EX | MEM | WB | - |
| I4: AND | - | - | - | IF | ID | EX | MEM | WB |

| Forwarded Register | Producer EX | Consumer EX | Path |
|---|---|---|---|
| `$t0` | C3 | C4 | EX/MEM-to-EX |
| `$t3` | C4 | C5 | EX/MEM-to-EX |

Forwarding resolves the timing problem for these two dependencies; it does not remove the dependencies themselves or guarantee zero stalls for all instruction sequences.

### Assembly Execution Results

With the program's demonstrated register initialization, the expected MARS results are:

| Instruction | Result Register | Value |
|---|---|---:|
| I1: ADD | `$t0` | 15 |
| I2: SUB | `$t3` | 12 |
| I3: ADD | `$t5` | 19 |
| I4: AND | `$t7` | 8 |

## Performance Results

| Metric | Without Forwarding | With Forwarding |
|---|---:|---:|
| Instructions | 4 | 4 |
| Ideal completion cycles | 8 | 8 |
| Total completion cycles | 12 | 8 |
| Additional scheduling stalls | 4 | 0 |
| RAW dependencies | 2 | 2 |
| Forwarding paths | 0 | 2 |
| CPI | 3.00 | 2.00 |

### Calculations

```text
Ideal cycles = instructions + stages - 1 = 4 + 5 - 1 = 8
Without forwarding = 8 + 4 stalls = 12 cycles
With forwarding    = 8 + 0 stalls = 8 cycles

CPI without forwarding = 12 / 4 = 3.00
CPI with forwarding    = 8 / 4 = 2.00
Cycles saved           = 12 - 8 = 4
Cycle reduction        = (12 - 8) / 12 * 100 = 33.33%
Stall reduction        = (4 - 0) / 4 * 100 = 100%
Modeled speedup        = 12 / 8 = 1.50x
```

Speedup assumes equal clock periods. These numbers apply only to the four ALU instructions, not the initialization, printing, exit syscalls, or other instructions in the Assembly demonstration. They are model results, not measured hardware execution times.

## Branch Delay Slot

The demonstration uses an ordinary conditional branch followed by sequential instructions and a target label:

```asm
BEQ $t0, $t1, TARGET
ADD $s0, $s1, $s2    # Delay-slot instruction when enabled
SUB $s3, $s4, $s5
TARGET:
OR  $t6, $t7, $t8
```

- **Taken, delayed branching enabled:** BEQ, ADD and OR execute; SUB is skipped.
- **Taken, delayed branching disabled:** BEQ and OR execute; ADD and SUB are skipped.
- **Not taken:** All four instructions execute in either demonstration mode.

### Expected Branch Results

| Outcome | Delay Slot | `$s0` (ADD) | `$s3` (SUB) | `$t6` (OR) | Executed | Idealized Cycles |
|---|---|---:|---:|---:|---:|---:|
| Taken | Enabled | 8 | 0 | 14 | 3 | 7 |
| Taken | Disabled | 0 | 0 | 14 | 2 | 6 |
| Not taken | Enabled | 8 | 13 | 14 | 4 | 8 |
| Not taken | Disabled | 8 | 13 | 14 | 4 | 8 |

Skipped destination registers remain zero because the demonstration initializes them to zero. The target OR executes in all cases.

The branch timing comparison uses `executed instructions + 4` and excludes extra branch-resolution and flush penalties. The values illustrate instruction selection, not the real-world speed advantage of delayed branching.

## Implementation Overview

```text
Predefined instruction sequence
            |
            v
  RAW dependency detection
            |
            v
 In-order pipeline scheduling <--- Forwarding mode
            |
            v
 Stage schedule and statistics
            |
            +---> Browser table, animation, comparisons
            +---> Python terminal analysis

 MIPS Assembly + MARS ---> Functional result verification
```

1. Each instruction has a name, destination register and source register list.
2. For each source register, the simulator identifies the most recent previous instruction that writes to it.
3. A match records a RAW dependency with a producer, consumer and shared register.
4. In the non-forwarding schedule, a consumer cannot read a dependent register before the producer's WB cycle. The scheduler adds delays as necessary.
5. In the forwarding schedule, the predefined adjacent ALU dependencies are satisfied by forwarding results into the next EX stage.
6. The scheduler assigns stage cycles, determines the last completion cycle, and computes additional stalls and performance statistics.
7. The branch demonstration selects the executed instructions based on branch outcome and whether delay-slot execution is enabled.

The web and Python implementations are standalone demonstrations; the website does not invoke Python or MARS in the background.

## Testing and Validation

The following are the expected results from the reported simulator runs and MARS demonstrations. Use this table when rechecking your final project:

| Test | Expected Result |
|---|---|
| Default instruction set | 4 ALU instructions |
| Dependency detection | 2 RAW dependencies: `$t0`, `$t3` |
| Without forwarding | 12 cycles; 4 stalls; 0 forwarding paths |
| With forwarding | 8 cycles; 0 stalls; 2 forwarding paths |
| Performance comparison | CPI 3.00 vs 2.00; speedup 1.50x |
| ALU Assembly demonstration | 15, 12, 19, 8 |
| Taken branch, delay enabled | 8, 0, 14 |
| Taken branch, delay disabled | 0, 0, 14 |
| Not-taken branch, delay enabled | 8, 13, 14 |
| Not-taken branch, delay disabled | 8, 13, 14 |
| Browser animation | Cycle indicator advances; Pause stops; Reset clears |

The output screenshots and diagrams included in the submission provide supporting evidence. Browser animation controls should also be manually retested after any code changes.

## Limitations and Future Work

### Current Limitations

- Simplified, single-issue, in-order five-stage pipeline scheduling model.
- Predefined ALU instruction set; not a complete MIPS instruction parser or CPU emulator.
- RAW dependencies are the main data-hazard focus; general load-use, structural hazards, memory latency and all possible forwarding paths are not fully modeled.
- WAIT cells represent additional scheduling delays rather than exact hardware interlock behavior.
- Branch penalties and speculative execution are not modeled in detail.
- Performance results are idealized and are not measurements of a physical processor.

### Future Enhancements

- Support custom MIPS instruction input and more instruction types.
- Add load-use hazard detection and memory access timing.
- Model structural hazards and detailed pipeline-register stalls/bubbles.
- Implement branch prediction and pipeline flushing.
- Add animated datapath forwarding arrows, register and memory visualization.
- Expand automated tests for scheduling and branch cases.

## Troubleshooting

| Issue | Suggested Fix |
|---|---|
| Web page opens but is unstyled | Verify `style.css` is beside `index.html` and its filename matches the HTML link. |
| Simulation buttons do not work | Verify `script.js` exists beside `index.html`; refresh the browser and check the developer console for errors. |
| Downloaded web files have names such as `script(3).js` | Place the latest matching HTML, CSS and JavaScript copies in one folder and rename them to `index.html`, `style.css` and `script.js`. Do not mix incompatible revisions. |
| Python command is not recognized | Confirm Python is installed and available on PATH; try `py` on Windows. |
| Python file cannot be found | Open the project root in the terminal and confirm `simulator/pipeline_simulator.py` exists. |
| MARS will not open | Check that a compatible Java runtime is installed. |
| Branch results differ | Check whether delayed branching is enabled, verify BEQ register values and reinitialize registers for each run. |
| Results show 14 cycles instead of 12 | Verify the latest scheduler uses the same-cycle WB/ID assumption (`producer.start + 3` for the modeled IF start in JavaScript). |

## Project Demonstration Order

1. Explain the five pipeline stages and the default four-instruction sequence.
2. Run the web simulation without forwarding and identify both RAW dependencies.
3. Enable forwarding and compare performance results.
4. Step through the animation and demonstrate branch outcomes.
5. Run the Python console simulator to show detailed numerical analysis.
6. Execute the Assembly examples in MARS to verify register results.
7. Summarize the improvements, assumptions, and limitations.

## References

- David A. Patterson and John L. Hennessy, *Computer Organization and Design: The Hardware/Software Interface*, MIPS edition.
- Pete Sanderson and Ken Vollmar, *MARS: MIPS Assembler and Runtime Simulator* — https://github.com/dpetersanderson/MARS
- Project source code, execution outputs, diagrams and screenshots supplied during development.

## Conclusion

The MIPS Pipeline Hazard Simulator provides a practical introduction to processor pipelining and data/control dependencies. For the demonstrated ALU sequence, forwarding reduces modeled completion cycles from 12 to 8, removes four scheduling stalls and achieves a 1.50x modeled speedup under equal-clock-period assumptions. The branch demonstration illustrates how the instruction immediately after BEQ can execute even when the branch is taken in delayed-branch mode.

The project is intended for academic demonstration and learning. It is not a complete or cycle-accurate hardware processor implementation.
