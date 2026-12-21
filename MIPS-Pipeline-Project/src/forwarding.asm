# ==========================================
# MIPS PIPELINE PROJECT
# MODULE 1: DATA HAZARD AND FORWARDING
# VERSION 2.0
# ==========================================

.data

title: .asciiz "=== DATA HAZARD AND FORWARDING ===\n"
msg1: .asciiz "\nInstruction 1 - ADD Result ($t0): "
msg2: .asciiz "\nInstruction 2 - SUB Result ($t3): "
msg3: .asciiz "\nInstruction 3 - ADD Result ($t5): "
msg4: .asciiz "\nInstruction 4 - AND Result ($t7): "
msg5: .asciiz "\n\nProgram executed successfully.\n"

.text
.globl main

main:

    # Initialize registers
    li $t1, 10
    li $t2, 5
    li $t4, 3
    li $t6, 7
    li $t8, 12
    li $t9, 10

    # ======================================
    # PIPELINE INSTRUCTION SEQUENCE
    # ======================================

    # Instruction 1
    # Result: 10 + 5 = 15
    add $t0, $t1, $t2

    # Instruction 2
    # RAW dependency on $t0
    # Result: 15 - 3 = 12
    sub $t3, $t0, $t4

    # Instruction 3
    # RAW dependency on $t3
    # Result: 12 + 7 = 19
    add $t5, $t3, $t6

    # Instruction 4
    # Independent instruction
    # Result: 12 AND 10 = 8
    and $t7, $t8, $t9

    # ======================================
    # DISPLAY RESULTS
    # ======================================

    li $v0, 4
    la $a0, title
    syscall

    # Print instruction 1 result
    li $v0, 4
    la $a0, msg1
    syscall

    li $v0, 1
    move $a0, $t0
    syscall

    # Print instruction 2 result
    li $v0, 4
    la $a0, msg2
    syscall

    li $v0, 1
    move $a0, $t3
    syscall

    # Print instruction 3 result
    li $v0, 4
    la $a0, msg3
    syscall

    li $v0, 1
    move $a0, $t5
    syscall

    # Print instruction 4 result
    li $v0, 4
    la $a0, msg4
    syscall

    li $v0, 1
    move $a0, $t7
    syscall

    # Success message
    li $v0, 4
    la $a0, msg5
    syscall

    # Exit program
    li $v0, 10
    syscall