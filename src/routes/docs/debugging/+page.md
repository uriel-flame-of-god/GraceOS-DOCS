# Debugging GraceOS

## Overview

This guide covers debugging techniques, common issues, and troubleshooting steps for GraceOS kernel development.

---

## Debugging Tools

### QEMU Debug Options

#### Basic Debug Output

```cmd
qemu-system-x86_64 -cdrom graceos.iso -m 512M -d int,cpu_reset -D debug.log
```

| Option | Description |
|--------|-------------|
| `-d int` | Log interrupts |
| `-d cpu_reset` | Log CPU resets |
| `-d int,cpu_reset` | Log both |
| `-D debug.log` | Write to file instead of stderr |
| `-d in_asm` | Log executed instructions |
| `-d guest_errors` | Log guest errors |

#### GDB Debugging

```cmd
# Terminal 1: Start QEMU with GDB server
qemu-system-x86_64 -cdrom graceos.iso -m 512M -s -S

# Terminal 2: Connect GDB
gdb build/kernel.elf
(gdb) target remote :1234
(gdb) break kmain
(gdb) continue
```

QEMU GDB options:
- `-s` — Start GDB server on port 1234
- `-S` — Freeze CPU at startup (wait for GDB)

### Disassembly Tools

```cmd
# Disassemble kernel
tools\clang\bin\llvm-objdump.exe -d build\kernel.elf > kernel.asm

# Check section sizes
tools\clang\bin\llvm-size.exe build\kernel.elf

# List symbols
tools\clang\bin\llvm-nm.exe build\kernel.elf
```

### QEMU Monitor

```
(qemu) x /100x 0x200000    # Dump 100 bytes at heap base
(qemu) x /10i 0x100000     # Disassemble 10 instructions
(qemu) info registers
(qemu) info registers -a   # All registers including segment
```

---

## Common Issues

### 1. Kernel Won't Boot

**Symptom**: QEMU shows blank screen or "Boot failed"

**Diagnosis**:
```cmd
tools\clang\bin\llvm-objdump.exe -s build\kernel.elf | Select-String "E85250D6"
```

Should show: `E8 52 50 D6` (Multiboot2 magic)

**Fix**: Ensure `.multiboot` section is first in `linker.ld`:
```ld
SECTIONS {
    . = 1M;
    .text : {
        *(.multiboot)    /* Must be first! */
        *(.text)
    }
}
```

### 2. Triple Fault / Reset Loop

**Symptom**: QEMU constantly resets; `debug.log` shows CPU reset

**Diagnosis**:
```
check_exception old: 0xffffffff new 0xe  # Page fault
check_exception old: 0xffffffff new 0xd  # General protection
```

**Common causes**:
- Invalid IDT entry
- Stack overflow (increase `.stack` size in linker script)
- Unmapped memory access (beyond 512MB)

### 3. INVALID OPCODE Exception (INT 0x06)

**Symptom**: `check_exception old: 0xffffffff new 0x6`

**Cause**: SSE not enabled in CPU. Ensure `boot.asm` enables SSE:

```asm
; Enable SSE
mov rax, cr0
and ax, 0xFFFB          ; Clear CR0.EM
or ax, 0x2              ; Set CR0.MP
mov cr0, rax

mov rax, cr4
or ax, 3 shl 9          ; Set CR4.OSFXSR and CR4.OSXMMEXCPT
mov cr4, rax
```

### 4. Page Fault (INT 0x0E)

**Symptom**: `check_exception … new 0xe` with `CR2=<faulting address>`

**Mapped range**: 0x00000000 – 0x1FFFFFFF (512MB)

**Causes**:
- Access beyond 512MB
- Null pointer dereference (`CR2=0x00000000`)

### 5. Heap Corruption

**Symptoms**: `kmalloc` returns NULL, `kfree` crashes, random data corruption

**Debug**:
```c
if (!kheap_validate()) {
    tty_print("HEAP CORRUPTED!\n");
    kheap_dump();
}
```

**Common causes**:
- Buffer overflow (use `strncpy` with size bounds)
- Double free (set pointer to NULL after free)
- Use after free

---

## Debugging Techniques

### Strategic Print Debugging

```c
void kmain(void)
{
    tty_initialize();
    tty_print("=== BOOT START ===\n");

    tty_print("Step 1: Multiboot\n");
    tty_print("Step 2: IDT\n");
    tty_print("Step 3: Heap\n");

    tty_print("=== BOOT COMPLETE ===\n");
}
```

### Hex Printing

```c
tty_print("Value: ");
tty_print_hex(value);
tty_print("\n");
```

### Assertions

```c
#define ASSERT(cond, msg) \
    do { \
        if (!(cond)) { \
            tty_print("ASSERTION FAILED: " msg "\n"); \
            while(1) { __asm__ volatile("cli; hlt"); } \
        } \
    } while(0)

ASSERT(ptr != NULL, "Null pointer");
ASSERT(size > 0, "Invalid size");
```

### Memory Corruption Detection

```c
#define CANARY_VALUE 0xDEADBEEFCAFEBABE

struct guarded_allocation {
    uint64_t canary_before;
    uint8_t data[SIZE];
    uint64_t canary_after;
};
```

---

## Performance Profiling

### RDTSC Timing

```c
static inline uint64_t rdtsc(void)
{
    uint32_t lo, hi;
    __asm__ volatile("rdtsc" : "=a"(lo), "=d"(hi));
    return ((uint64_t)hi << 32) | lo;
}

uint64_t start = rdtsc();
my_function();
uint64_t cycles = rdtsc() - start;
```

---

## Debugging Checklist

Before reporting a bug:

- [ ] Clean rebuild (`make clean && make`)
- [ ] Check compiler warnings
- [ ] Run with debug output (`-d int,cpu_reset`)
- [ ] Check memory bounds
- [ ] Validate all pointers
- [ ] Check for null dereferences
- [ ] Verify alignment
- [ ] Check heap integrity with `kheap_validate()`
- [ ] Disassemble crash address
- [ ] Try GDB debugging

---

## x86_64 Exception Codes

| Code | Exception |
|------|-----------|
| 0x00 | Divide Error |
| 0x01 | Debug |
| 0x03 | Breakpoint |
| 0x06 | Invalid Opcode |
| 0x08 | Double Fault |
| 0x0D | General Protection |
| 0x0E | Page Fault |
| 0x10 | x87 FPU Error |
| 0x11 | Alignment Check |

---

## See Also

- [Build Guide](/docs/build) — Build instructions and QEMU setup
- [Memory Management](/docs/memory) — Heap implementation
- [BufferFix](/docs/bufferfix) — Framebuffer allocation issues
