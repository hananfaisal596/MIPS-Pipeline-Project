# ==========================================
# MIPS PIPELINE HAZARD SIMULATOR
# MODULE 3: PIPELINE DEMONSTRATION
# VERSION 2.0
# ==========================================

.data

heading: .asciiz "\n=== MIPS PIPELINE DEMONSTRATION ===\n"

stages: .asciiz "\nPipeline Stages: IF -> ID -> EX -> MEM -> WB\n"

instructions: .asciiz "\nINSTRUCTION SEQUENCE:\n"

inst1: .asciiz "I1: ADD $t0, $t1, $t2\n"
inst2: .asciiz "I2: SUB $t3, $t0, $t4\n"
inst3: .asciiz "I3: ADD $t5, $t3, $t6\n"
inst4: .asciiz "I4: AND $t7, $t8, $t9\n"

resultTitle: .asciiz "\nEXECUTION RESULTS:\n"

msg1: .asciiz "I1 Result ($t0): "
msg2: .asciiz "\nI2 Result ($t3): "
msg3: .asciiz "\nI3 Result ($t5): "
msg4: .asciiz "\nI4 Result ($t7): "

hazardTitle: .asciiz "\n\nHAZARD ANALYSIS:\n"
hazard1: .asciiz "RAW Hazard: I1 -> I2 using $t0\n"
hazard2: .asciiz "RAW Hazard: I2 -> I3 using $t3\n"
hazard3: .asciiz "I4 is an independent instruction.\n"

noForward: .asciiz "\nWITHOUT FORWARDING (MODELED):\nTotal Cycles: 12\nStalls: 4\nCPI: 3.00\n"

withForward: .asciiz "\nWITH FORWARDING (MODELED):\nTotal Cycles: 8\nStalls: 0\nForwarding Paths: 2\nCPI: 2.00\n"

performance: .asciiz "\nPERFORMANCE COMPARISON (MODELED):\nCycles Saved: 4\nCycle Reduction: 33.33%\nStall Reduction: 100%\nSpeedup: 1.50x\n"

note: .asciiz "\nNOTE: Pipeline metrics are theoretical values for the four ALU instructions, not measurements from MARS.\n"

success: .asciiz "\nPipeline demonstration completed successfully.\n"

.text
.globl main

main:

    # ======================================
    # INITIALIZE REGISTERS
    # ======================================

    li $t1, 10
    li $t2, 5
    li $t4, 3
    li $t6, 7
    li $t8, 12
    li $t9, 10

    # ======================================
    # CONSECUTIVE PIPELINE INSTRUCTIONS
    # ======================================

    add $t0, $t1, $t2
    sub $t3, $t0, $t4
    add $t5, $t3, $t6
    and $t7, $t8, $t9

    # ======================================
    # DISPLAY PIPELINE INFORMATION
    # ======================================

    li $v0, 4
    la $a0, heading
    syscall

    li $v0, 4
    la $a0, stages
    syscall

    li $v0, 4
    la $a0, instructions
    syscall

    li $v0, 4
    la $a0, inst1
    syscall

    li $v0, 4
    la $a0, inst2
    syscall

    li $v0, 4
    la $a0, inst3
    syscall

    li $v0, 4
    la $a0, inst4
    syscall

    # ======================================
    # DISPLAY EXECUTION RESULTS
    # ======================================

    li $v0, 4
    la $a0, resultTitle
    syscall

    # Instruction 1
    li $v0, 4
    la $a0, msg1
    syscall

    li $v0, 1
    move $a0, $t0
    syscall

    # Instruction 2
    li $v0, 4
    la $a0, msg2
    syscall

    li $v0, 1
    move $a0, $t3
    syscall

    # Instruction 3
    li $v0, 4
    la $a0, msg3
    syscall

    li $v0, 1
    move $a0, $t5
    syscall

    # Instruction 4
    li $v0, 4
    la $a0, msg4
    syscall

    li $v0, 1
    move $a0, $t7
    syscall

    # ======================================
    # DISPLAY HAZARD ANALYSIS
    # ======================================

    li $v0, 4
    la $a0, hazardTitle
    syscall

    li $v0, 4
    la $a0, hazard1
    syscall

    li $v0, 4
    la $a0, hazard2
    syscall

    li $v0, 4
    la $a0, hazard3
    syscall

    # ======================================
    # DISPLAY MODELED PIPELINE PERFORMANCE
    # ======================================

    li $v0, 4
    la $a0, noForward
    syscall

    li $v0, 4
    la $a0, withForward
    syscall

    li $v0, 4
    la $a0, performance
    syscall

    li $v0, 4
    la $a0, note
    syscall

    # Success message
    li $v0, 4
    la $a0, success
    syscall

    # Exit program
    li $v0, 10
    syscall