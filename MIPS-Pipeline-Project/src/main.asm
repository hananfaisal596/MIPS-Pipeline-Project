# ==========================================
# MIPS PIPELINE HAZARD SIMULATOR
# MAIN PROGRAM
# VERSION 1.0
# ==========================================

.data

menu: .asciiz "\n========================================\n     MIPS PIPELINE HAZARD SIMULATOR\n========================================\n1. Data Hazard and Forwarding\n2. Branch Delay Slot\n3. Exit\n========================================\nEnter your choice: "

invalid: .asciiz "\nInvalid choice. Please try again.\n"
exitMsg: .asciiz "\nThank you for using MIPS Pipeline Hazard Simulator.\n"

# Forwarding module messages
fTitle: .asciiz "\n=== DATA HAZARD AND FORWARDING ===\n"
fMsg1: .asciiz "\nInstruction 1 - ADD Result ($t0): "
fMsg2: .asciiz "\nInstruction 2 - SUB Result ($t3): "
fMsg3: .asciiz "\nInstruction 3 - ADD Result ($t5): "
fMsg4: .asciiz "\nInstruction 4 - AND Result ($t7): "
fInfo: .asciiz "\n\nRAW Dependencies: $t0 and $t3\n"

# Branch module messages
bTitle: .asciiz "\n=== BRANCH DELAY SLOT DEMONSTRATION ===\n"
bMenu: .asciiz "\n1. Branch Taken\n2. Branch Not Taken\nEnter branch choice: "

bMsg1: .asciiz "\nADD Result ($s0): "
bMsg2: .asciiz "\nSUB Result ($s3): "
bMsg3: .asciiz "\nOR Result ($t6): "

success: .asciiz "\n\nModule executed successfully.\n"

.text
.globl main

# ==========================================
# MAIN MENU
# ==========================================

main:

MAIN_MENU:

    li $v0, 4
    la $a0, menu
    syscall

    # Read user choice
    li $v0, 5
    syscall

    move $s7, $v0

    li $t0, 1
    beq $s7, $t0, FORWARDING
    nop

    li $t0, 2
    beq $s7, $t0, BRANCH_MODULE
    nop

    li $t0, 3
    beq $s7, $t0, EXIT_PROGRAM
    nop

    # Invalid input
    li $v0, 4
    la $a0, invalid
    syscall

    j MAIN_MENU
    nop

# ==========================================
# MODULE 1: DATA HAZARD AND FORWARDING
# ==========================================

FORWARDING:

    li $v0, 4
    la $a0, fTitle
    syscall

    # Initialize registers
    li $t1, 10
    li $t2, 5
    li $t4, 3
    li $t6, 7
    li $t8, 12
    li $t9, 10

    # Pipeline instruction sequence
    add $t0, $t1, $t2
    sub $t3, $t0, $t4
    add $t5, $t3, $t6
    and $t7, $t8, $t9

    # Print ADD result
    li $v0, 4
    la $a0, fMsg1
    syscall

    li $v0, 1
    move $a0, $t0
    syscall

    # Print SUB result
    li $v0, 4
    la $a0, fMsg2
    syscall

    li $v0, 1
    move $a0, $t3
    syscall

    # Print second ADD result
    li $v0, 4
    la $a0, fMsg3
    syscall

    li $v0, 1
    move $a0, $t5
    syscall

    # Print AND result
    li $v0, 4
    la $a0, fMsg4
    syscall

    li $v0, 1
    move $a0, $t7
    syscall

    # Display dependency information
    li $v0, 4
    la $a0, fInfo
    syscall

    li $v0, 4
    la $a0, success
    syscall

    j MAIN_MENU
    nop

# ==========================================
# MODULE 2: BRANCH DELAY SLOT
# ==========================================

BRANCH_MODULE:

    li $v0, 4
    la $a0, bTitle
    syscall

BRANCH_MENU:

    li $v0, 4
    la $a0, bMenu
    syscall

    li $v0, 5
    syscall

    move $s6, $v0

    li $t0, 1
    beq $s6, $t0, BRANCH_TAKEN
    nop

    li $t0, 2
    beq $s6, $t0, BRANCH_NOT_TAKEN
    nop

    li $v0, 4
    la $a0, invalid
    syscall

    j BRANCH_MENU
    nop

BRANCH_TAKEN:

    li $t0, 10
    li $t1, 10

    j BRANCH_EXECUTE
    nop

BRANCH_NOT_TAKEN:

    li $t0, 10
    li $t1, 20

BRANCH_EXECUTE:

    # Initialize operands
    li $s1, 5
    li $s2, 3

    li $s4, 20
    li $s5, 7

    li $t7, 12
    li $t8, 10

    # Reset destination registers
    li $s0, 0
    li $s3, 0
    li $t6, 0

    # Branch instruction
    beq $t0, $t1, TARGET

    # Intentional branch delay slot
    add $s0, $s1, $s2

    # Sequential instruction
    sub $s3, $s4, $s5

TARGET:

    or $t6, $t7, $t8

    # Print ADD result
    li $v0, 4
    la $a0, bMsg1
    syscall

    li $v0, 1
    move $a0, $s0
    syscall

    # Print SUB result
    li $v0, 4
    la $a0, bMsg2
    syscall

    li $v0, 1
    move $a0, $s3
    syscall

    # Print OR result
    li $v0, 4
    la $a0, bMsg3
    syscall

    li $v0, 1
    move $a0, $t6
    syscall

    li $v0, 4
    la $a0, success
    syscall

    j MAIN_MENU
    nop

# ==========================================
# EXIT PROGRAM
# ==========================================

EXIT_PROGRAM:

    li $v0, 4
    la $a0, exitMsg
    syscall

    li $v0, 10
    syscall