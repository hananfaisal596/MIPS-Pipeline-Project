# ==================================================
# MIPS PIPELINE HAZARD SIMULATOR - VERSION 3.0
# Five-stage pipeline, RAW hazards, forwarding,
# performance comparison and branch delay slot
# ==================================================

STAGES = ["IF", "ID", "EX", "MEM", "WB"]

instructions = [
    {
        "name": "ADD $t0, $t1, $t2",
        "dest": "$t0",
        "src": ["$t1", "$t2"]
    },
    {
        "name": "SUB $t3, $t0, $t4",
        "dest": "$t3",
        "src": ["$t0", "$t4"]
    },
    {
        "name": "ADD $t5, $t3, $t6",
        "dest": "$t5",
        "src": ["$t3", "$t6"]
    },
    {
        "name": "AND $t7, $t8, $t9",
        "dest": "$t7",
        "src": ["$t8", "$t9"]
    }
]


# ==================================================
# MODULE 1: PIPELINE SIMULATION
# ==================================================

def simulate_pipeline(forwarding):

    print("\n" + "=" * 85)

    mode = (
        "WITH FORWARDING"
        if forwarding
        else "WITHOUT FORWARDING"
    )

    print("MIPS PIPELINE - " + mode)
    print("=" * 85)

    last_writer = {}
    schedule = []
    previous_ex = 0
    forwarding_paths = []
    raw_hazards = []

    for index, inst in enumerate(instructions):

        normal_ex = max(index + 3, previous_ex + 1)
        ex_cycle = normal_ex

        dependencies = []
        producers = []

        # Detect RAW dependencies
        for reg in dict.fromkeys(inst["src"]):

            if reg in last_writer:

                producer = last_writer[reg]
                producer_ex = producer["ex"]

                raw_hazards.append({
                    "from": producer["index"],
                    "to": index + 1,
                    "register": reg
                })

                if forwarding:
                    ready_cycle = producer_ex + 1
                else:
                    ready_cycle = producer_ex + 3

                ex_cycle = max(ex_cycle, ready_cycle)

                producers.append((reg, producer))

        # Analyze dependencies using final EX cycle
        for reg, producer in producers:

            producer_ex = producer["ex"]

            if forwarding and ex_cycle < producer_ex + 3:

                path_type = (
                    "EX/MEM-to-EX"
                    if ex_cycle == producer_ex + 1
                    else "MEM/WB-to-EX"
                )

                dependencies.append(
                    f"{reg}: {path_type} forwarding"
                )

                forwarding_paths.append({
                    "from": producer["index"],
                    "to": index + 1,
                    "register": reg,
                    "source_ex": producer_ex,
                    "destination_ex": ex_cycle,
                    "type": path_type
                })

            elif not forwarding:

                dependencies.append(
                    f"{reg}: waiting for WB"
                )

            else:

                dependencies.append(
                    f"{reg}: available in register file"
                )

        # Assign pipeline stages
        stages = {
            "IF": ex_cycle - 2,
            "ID": ex_cycle - 1,
            "EX": ex_cycle,
            "MEM": ex_cycle + 1,
            "WB": ex_cycle + 2
        }

        # Additional scheduling delays
        wait_cycles = list(
            range(normal_ex - 2, ex_cycle - 2)
        )

        schedule.append({
            "name": inst["name"],
            "stages": stages,
            "dependencies": dependencies,
            "wait_cycles": wait_cycles
        })

        # Record destination register
        if inst["dest"] != "$zero":

            last_writer[inst["dest"]] = {
                "ex": ex_cycle,
                "index": index + 1
            }

        previous_ex = ex_cycle

    # Calculate performance metrics
    total_cycles = max(
        item["stages"]["WB"] for item in schedule
    )

    ideal_cycles = len(instructions) + 4
    total_stalls = total_cycles - ideal_cycles
    cpi = total_cycles / len(instructions)

    # ==============================================
    # DISPLAY PIPELINE TABLE
    # ==============================================

    print("\nPIPELINE EXECUTION TABLE\n")

    print(f"{'Instruction':<24}", end="")

    for cycle in range(1, total_cycles + 1):

        print(f"{'C' + str(cycle):<7}", end="")

    print()
    print("-" * (24 + total_cycles * 7))

    for item in schedule:

        print(f"{item['name']:<24}", end="")

        for cycle in range(1, total_cycles + 1):

            current_stage = ""

            if cycle in item["wait_cycles"]:
                current_stage = "WAIT"

            for stage, stage_cycle in item["stages"].items():

                if cycle == stage_cycle:
                    current_stage = stage

            print(f"{current_stage:<7}", end="")

        print()

        if item["dependencies"]:

            print(
                "   Dependencies: "
                + ", ".join(item["dependencies"])
            )

    # ==============================================
    # DISPLAY HAZARD ANALYSIS
    # ==============================================

    print("\nHAZARD ANALYSIS")
    print("-" * 40)

    for hazard in raw_hazards:

        print(
            f"RAW Hazard: I{hazard['from']} "
            f"-> I{hazard['to']} "
            f"using {hazard['register']}"
        )

    print("Total RAW dependencies:", len(raw_hazards))

    # ==============================================
    # DISPLAY FORWARDING PATHS
    # ==============================================

    print("\nFORWARDING PATHS")
    print("-" * 40)

    if forwarding_paths:

        for path in forwarding_paths:

            print(
                f"I{path['from']} -> I{path['to']} "
                f"using {path['register']}"
            )

            print(
                f"  Producer EX: C{path['source_ex']} "
                f"-> Consumer EX: "
                f"C{path['destination_ex']}"
            )

            print("  Path:", path["type"])

    else:

        print("No forwarding paths used.")

    # ==============================================
    # DISPLAY PERFORMANCE METRICS
    # ==============================================

    print("\nPIPELINE PERFORMANCE")
    print("-" * 40)

    print("Total instructions:", len(instructions))
    print("Ideal pipeline cycles:", ideal_cycles)
    print("Total completion cycles:", total_cycles)
    print("Additional stall cycles:", total_stalls)
    print("Forwarding paths:", len(forwarding_paths))
    print(f"CPI: {cpi:.2f}")

    return {
        "cycles": total_cycles,
        "stalls": total_stalls,
        "cpi": cpi,
        "forwarding_paths": len(forwarding_paths)
    }


# ==================================================
# MODULE 2: PERFORMANCE COMPARISON
# ==================================================

def compare_performance(with_forwarding, without_forwarding):

    saved_cycles = (
        without_forwarding["cycles"]
        - with_forwarding["cycles"]
    )

    cycle_reduction = (
        saved_cycles
        / without_forwarding["cycles"]
    ) * 100

    if without_forwarding["stalls"] > 0:

        stall_reduction = (
            (
                without_forwarding["stalls"]
                - with_forwarding["stalls"]
            )
            / without_forwarding["stalls"]
        ) * 100

    else:

        stall_reduction = 0

    speedup = (
        without_forwarding["cycles"]
        / with_forwarding["cycles"]
    )

    print("\n" + "=" * 85)
    print("FINAL PERFORMANCE COMPARISON")
    print("=" * 85)

    print(
        f"{'Metric':<25}"
        f"{'Without Forwarding':<25}"
        f"{'With Forwarding':<20}"
    )

    print("-" * 70)

    print(
        f"{'Total cycles':<25}"
        f"{without_forwarding['cycles']:<25}"
        f"{with_forwarding['cycles']:<20}"
    )

    print(
        f"{'Stalls':<25}"
        f"{without_forwarding['stalls']:<25}"
        f"{with_forwarding['stalls']:<20}"
    )

    print(
        f"{'Forwarding paths':<25}"
        f"{without_forwarding['forwarding_paths']:<25}"
        f"{with_forwarding['forwarding_paths']:<20}"
    )

    print(
        f"{'CPI':<25}"
        f"{without_forwarding['cpi']:<25.2f}"
        f"{with_forwarding['cpi']:<20.2f}"
    )

    print("\nPERFORMANCE IMPROVEMENT")
    print("-" * 40)

    print("Cycles saved:", saved_cycles)
    print(f"Cycle reduction: {cycle_reduction:.2f}%")
    print(f"Stall reduction: {stall_reduction:.2f}%")
    print(f"Speedup: {speedup:.2f}x")

    print("\nSpeedup assumes equal clock periods.")


# ==================================================
# MODULE 3: BRANCH DELAY SLOT SIMULATION
# ==================================================

def simulate_branch(taken, delay_enabled):

    print("\n" + "=" * 85)
    print("BRANCH DELAY SLOT SIMULATION")
    print("=" * 85)

    print(
        "Branch outcome:",
        "TAKEN" if taken else "NOT TAKEN"
    )

    print(
        "Delay slot:",
        "ENABLED" if delay_enabled else "DISABLED"
    )

    # Same register values as MARS demonstration
    s0 = 0
    s3 = 0
    t6 = 0

    add_executed = not taken or delay_enabled
    sub_executed = not taken

    print("\nINSTRUCTION EXECUTION")
    print("-" * 60)

    print("BEQ $t0, $t1, TARGET       EXECUTED")

    if add_executed:

        s0 = 5 + 3
        print("ADD $s0, $s1, $s2         EXECUTED")

    else:

        print("ADD $s0, $s1, $s2         SKIPPED")

    if sub_executed:

        s3 = 20 - 7
        print("SUB $s3, $s4, $s5         EXECUTED")

    else:

        print("SUB $s3, $s4, $s5         SKIPPED")

    t6 = 12 | 10

    print("TARGET: OR $t6, $t7, $t8  EXECUTED")

    print("\nREGISTER RESULTS")
    print("-" * 40)

    print("ADD Result ($s0):", s0)
    print("SUB Result ($s3):", s3)
    print("OR Result ($t6):", t6)

    executed_count = (
        2 + int(add_executed) + int(sub_executed)
    )

    modeled_cycles = executed_count + 4

    print("\nBRANCH SUMMARY")
    print("-" * 40)

    print("Executed instructions:", executed_count)
    print("Skipped instructions:", 4 - executed_count)
    print("Idealized pipeline cycles:", modeled_cycles)

    print(
        "Note: Branch resolution and flush penalties "
        "are not modeled."
    )

    if taken and delay_enabled:

        print(
            "Explanation: The delay slot ADD executes "
            "before control transfers to TARGET."
        )

    elif taken:

        print(
            "Explanation: Control transfers directly "
            "to TARGET, skipping ADD and SUB."
        )

    else:

        print(
            "Explanation: The branch is not taken, "
            "so sequential execution continues."
        )


# ==================================================
# MAIN PROGRAM
# ==================================================

def main():

    print("=" * 85)
    print("MIPS PIPELINE HAZARD SIMULATOR")
    print("VERSION 3.0")
    print("=" * 85)

    # Run both forwarding modes
    without_forwarding = simulate_pipeline(False)
    with_forwarding = simulate_pipeline(True)

    # Compare performance
    compare_performance(
        with_forwarding,
        without_forwarding
    )

    # Test all four branch scenarios
    simulate_branch(True, True)
    simulate_branch(True, False)
    simulate_branch(False, True)
    simulate_branch(False, False)

    print("\n" + "=" * 85)
    print("SIMULATION COMPLETED SUCCESSFULLY!")
    print("=" * 85)


if __name__ == "__main__":
    main()