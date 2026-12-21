# ==========================================
# MIPS PIPELINE PROJECT
# MODULE 2: BRANCH DELAY SLOT
# VERSION 1.0
# ==========================================

.data

title: .asciiz "=== BRANCH DELAY SLOT DEMONSTRATION ===\n"
msg1: .asciiz "\nADD Result ($s0): "
msg2: .asciiz "\nSUB Result ($s3): "
msg3: .asciiz "\nOR Result ($t6): "
msg4: .asciiz "\n\nProgram executed successfully.\n"

.text
.globl main

main:

    # ======================================
    # INITIALIZE REGISTERS
    # ======================================

    # Branch condition
    li $t0, 10
    li $t1, 20

    # ADD operands
    li $s1, 5
    li $s2, 3

    # SUB operands
    li $s4, 20
    li $s5, 7

    # OR operands
    li $t7, 12
    li $t8, 10

    # Initialize destination registers
    li $s0, 0
    li $s3, 0
    li $t6, 0

    # ======================================
    # BRANCH DELAY SLOT DEMONSTRATION
    # ======================================

    # Branch if registers are equal
    beq $t0, $t1, TARGET

    # Branch delay slot instruction
    add $s0, $s1, $s2

    # Sequential instruction
    sub $s3, $s4, $s5

TARGET:

    # Branch target instruction
    or $t6, $t7, $t8

    # ======================================
    # DISPLAY RESULTS
    # ======================================

    li $v0, 4
    la $a0, title
    syscall

    # Print ADD result
    li $v0, 4
    la $a0, msg1
    syscall

    li $v0, 1
    move $a0, $s0
    syscall

    # Print SUB result
    li $v0, 4
    la $a0, msg2
    syscall

    li $v0, 1
    move $a0, $s3
    syscall

    # Print OR result
    li $v0, 4
    la $a0, msg3
    syscall

    li $v0, 1
    move $a0, $t6
    syscall

    # Success message
    li $v0, 4
    la $a0, msg4
    syscall

    # Exit program
    li $v0, 10
    syscall
