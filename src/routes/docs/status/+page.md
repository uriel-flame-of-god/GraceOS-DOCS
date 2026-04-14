# GraceOS Implementation Status

**Last Updated**: 2026-04-14
**Version**: v0.7.0 (Kernel v0.0.3-dev)

---

## Code Size Snapshot

Measured with `cloc drivers kernel userland` on April 13, 2026:

| Language | Files | Blank | Comment | Code |
|----------|------:|------:|--------:|-----:|
| C | 95 | 4903 | 3605 | 20996 |
| C/C++ Header | 78 | 1093 | 1653 | 2810 |
| Assembly | 7 | 169 | 199 | 526 |
| Linker Script | 1 | 9 | 24 | 39 |
| **Total** | **181** | **6174** | **5481** | **24371** |

---

## Fully Implemented

### Core Kernel

**Boot Process**:
- GRUB2 Multiboot2 boot
- 32-bit to 64-bit long mode transition
- Identity-mapped paging with 256 × 2MB huge pages (512MB)
- GDT setup with kernel code and data segments
- Stack initialization

**Interrupt and Exception Handling**:
- IDT with 256 entries
- All CPU exception handlers (0x00–0x1F)
- 8259 PIC initialization and remapping
- IRQ handlers for hardware interrupts (IRQ0–15)
- PS/2 keyboard on IRQ1
- PIT timer on IRQ0 at 1000 Hz
- Timer IRQ invokes scheduler tick — preemptive multitasking active
- EOI sent to PIC before `sched_tick()` to prevent IRQ0 masking on context switch

**Memory Management**:
- Physical Memory Manager using bitmap allocation
- Virtual Memory Manager with 4-level paging
- Kernel heap for dynamic allocation
- SASY segment allocator with handle-based access
- Multiboot memory map parsing

**Security Policy Manager (SPM)**:
- Initialised in `kmain` before the process manager via `spm_init()`
- Manages security policies that govern process behaviour
- Syscall interface exposed via `kernel/sys/sys_spm.c`

**Process Manager**:
- Full NT-style Process Control Block
- Process table supporting up to 8192 processes
- Process states: NEW, READY, RUNNING, WAIT, BLOCKED, ZOMBIE, DEAD
- Hybrid scheduler combining SJF, FCFS, and aging
- Preemptive scheduling: `sched_tick()` called on every PIT IRQ0
- Context switching implemented in assembly
- fork(), exec(), wait(), waitpid(), exit()
- Zombie cleanup and CSID job control
- Capability-based security validation
- Timer-based sleep: `sys_sleep` blocks process until timer expiry
- `pipe()` syscall for anonymous IPC pipes (64 pipes, 4 KB ring buffers)
- minit orchestration layer: named service tree, pre-allocated stack pool

**Syscall Interface**:
- INT 0x80 handler with register-based ABI
- Dispatcher handling 70+ syscalls
- Basic I/O: read, write, exit (1–11)
- Time management: time, clock_gettime, gettimeofday, settimeofday (25–28)
- SASY segments: create, lock, unlock, free, resize, info (30–39)
- Process management: fork, wait, kill, getpid, getppid, yield, sleep (40–49)
- IPC: pipe (70)
- Power management: shutdown, reboot (50–51)
- System info: sysinfo (20)
- Networking: 120–126
- SPM security syscalls

### Drivers

**VGA/TTY**: 80×25 text, 16 colors, hardware cursor, scrolling, backspace, carriage return

**Keyboard**: PS/2 scancode translation, US QWERTY, Shift/Ctrl/Alt, Caps Lock, 256-byte circular buffer, extended keys (arrows, Home/End/PgUp/PgDn/Ins/Del), keyboard service under minit

**RTC**: CMOS clock, BCD conversion, year/month/day/hour/minute/second extraction

**BranchFS**:
- B+ tree with O(log n) operations
- Memory-backed RAM disk
- File operations: create, find, delete, list
- Full B+ tree node splitting
- Directory support with `bfs_list_dir()`

**Power Management**: Reboot via keyboard controller (0xFE to 0x64), shutdown via QEMU ACPI (0x2000 to 0x604), halt

### Libraries

**libc**: strlen, strcmp, strcpy, memset, memcpy, integer types uint8_t–uint64_t, time functions, `strftime`, custom `format_time()`

**libgrace**: Syscall wrappers, process API, segment API, power API, I/O API

### Shell

Command prompt running as a minit-managed kernel service ("shell"). Input with 256-byte buffer and command history (up/down arrow navigation).

**Built-in commands**: help, clear, about, echo, sysinfo, pmmstat, vmstat, segstat, ls (directory-aware), cd/chdir, mkdir, mkfile, find, rm, now, chivm/run, netstat, ifconfig, ping, fetch, shutdown/reboot/halt, exit, spm

### Userland Applications

**Snake Game**: Classic gameplay, framebuffer rendering, keyboard control

**ChibiVM (Step 1)**: Interactive REPL, source-to-CMDT compilation, integer variable/input/output runtime

### Networking Stack

- Legacy virtio-net PCI device detection and virtqueue setup
- TX/RX paths, static IP configuration
- Ethernet/ARP/IPv4/TCP/HTTP/1.1 layers
- ICMP echo request/reply with RTT
- Shell `fetch` command with BranchFS output

### LLM Runtime

- GGUF v2/v3 model loader (up to 4 models concurrent)
- Transformer forward pass: LLaMA-style RoPE, GQA, SwiGLU
- Quantization: Q4_0, Q4_1, Q5_0, Q8_0, Q4_K, Q5_K, Q6_K
- 6 sampling algorithms
- Tokenizer: BPE / SentencePiece compatible
- Chat templates: ChatML, Llama-2/3, Mistral, Vicuna, Alpaca
- LoRA adapter loading
- 13 LLM syscalls (150–162)

### Audio (VoiceBox)

- VoiceBox core/server in kernel
- `mplayer` command for WAV/MP3 playback
- SB16 default, AC97 secondary
- Background audio clock service under minit

---

## Partially Implemented

**Audio backend parity**:
- Intel HDA path is not production-ready
- ISA speaker backend is fallback only (degraded quality)
- SB16/AC97 still has minor jitter/artifacts

---

## Not Yet Implemented

- ATA/IDE driver (stubs present)
- AHCI/SATA driver (stubs present)
- Disk-backed filesystem persistence
- Shared memory segments, semaphores, POSIX-style signals
- Virtual screens and screen switching
- Ring 3 execution and user/kernel memory separation

---

## Syscall Table

| Number | Name | Status |
|--------|------|--------|
| 1 | SYS_WRITE | Done |
| 2 | SYS_READ | Done |
| 3 | SYS_EXIT | Done |
| 4 | SYS_EXEC | Done |
| 5 | SYS_ALLOC | Done |
| 6 | SYS_FREE | Done |
| 7 | SYS_OPEN | Done |
| 8 | SYS_CLOSE | Done |
| 9 | SYS_LIST | Done |
| 10 | SYS_GETKEY | Done |
| 11 | SYS_HASKEY | Done |
| 20 | SYS_SYSINFO | Done |
| 25 | SYS_TIME | Done |
| 26 | SYS_CLOCK_GETTIME | Done |
| 27 | SYS_GETTIMEOFDAY | Done |
| 28 | SYS_SETTIMEOFDAY | Done |
| 30 | SYS_SEG_CREATE | Done |
| 31 | SYS_SEG_LOCK | Done |
| 32 | SYS_SEG_UNLOCK | Done |
| 33 | SYS_SEG_FREE | Done |
| 34 | SYS_SEG_RESIZE | Done |
| 35 | SYS_SEG_INFO | Done |
| 40 | SYS_FORK | Done |
| 41 | SYS_WAIT | Done |
| 42 | SYS_KILL | Done |
| 43 | SYS_GETPID | Done |
| 44 | SYS_GETPPID | Done |
| 45 | SYS_SETSID | Done |
| 46 | SYS_YIELD | Done |
| 47 | SYS_SLEEP | Done (timer-based blocking) |
| 48 | SYS_GETUID | Done |
| 49 | SYS_SETUID | Done |
| 50 | SYS_SHUTDOWN | Done |
| 51 | SYS_REBOOT | Done |
| 70 | SYS_PIPE | Done |
| 120 | SYS_NET_INIT | Done |
| 121 | SYS_NET_STATUS | Done |
| 122 | SYS_HTTP_FETCH | Done |
| 123 | SYS_HTTP_STREAM | Done |
| 124 | SYS_NET_GET_IP | Done |
| 125 | SYS_ICMP_PING | Done |
| 126 | SYS_NET_SET_IP | Done |
| 150 | SYS_LLM_LOAD_MODEL | Done |
| 151 | SYS_LLM_UNLOAD_MODEL | Done |
| 152 | SYS_LLM_CREATE_CONTEXT | Done |
| 153 | SYS_LLM_DESTROY_CONTEXT | Done |
| 154 | SYS_LLM_TOKENIZE | Done |
| 155 | SYS_LLM_DETOKENIZE | Done |
| 156 | SYS_LLM_EVAL | Done |
| 157 | SYS_LLM_SAMPLE | Done |
| 158 | SYS_LLM_CHAT_BEGIN | Done |
| 159 | SYS_LLM_CHAT_APPEND | Done |
| 160 | SYS_LLM_CHAT_GENERATE | Done |
| 161 | SYS_LLM_CHAT_RESET | Done |
| 162 | SYS_LLM_GET_INFO | Done |

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| v0.1.0 | 2025 | Initial kernel, boot, drivers, shell |
| v0.2.0 | Jan 2026 | PMM, VMM, SASY, Process Manager, Power Management |
| v0.3.0 | Jan 2026 | Time system, RTC driver, PIT timer, now command with streaming |
| v0.4.0 | Feb 2026 | Preemptive scheduling, timer-based sleep, extended keyboard keys, shell history, BranchFS node splitting, IPC pipes |
| v0.5.0 | Feb 2026 | LLM Runtime: GGUF loader, transformer inference, quantization, sampling, chat templates, LoRA adapters, 13 LLM syscalls |
| v0.6.0 | Mar 2026 | Networking stack: virtio-net PCI driver, Ethernet/ARP/IPv4/TCP, HTTP/1.1 client, 5 networking syscalls |
| v0.6.1 | Mar 2026 | Networking hardening: ICMP support, gateway ARP warmup, ICMP ping syscall, net_set_ip, virtio RX ring fixes |
| v0.7.0 | Apr 2026 | SPM security manager, minit orchestration, keyboard kernel service, shell cd/ls/mkdir, BranchFS directories, scheduler EOI-before-tick fix |
