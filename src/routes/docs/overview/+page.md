# GraceOS (Lumina Kernel)

**Version**: v0.6.0 (Kernel v0.0.3-dev)

A minimal 64-bit operating system built on the **Lumina Kernel**, inspired by Windows NT and MS-DOS 4.0.

## Overview

GraceOS (formerly Grace-Kernel) is a hobby operating system built from scratch for x86_64. It features true multitasking, segment-based memory management, a B+ tree filesystem, and a syscall-based userland interface.

### Features

- **Preemptive Multitasking**: Hybrid SJF/FCFS scheduler with aging
- **Lumina Kernel**: NT-style executive with full PCB and job trees
- **Memory Management**: SASY segment allocator with handle-based access
- **Security**: SPM policy manager with user/permission tables and userland `spm` tool
- **Filesystem**: BranchFS using in-memory B+ trees
- **Graphics**: VBE Framebuffer with Raylib compatibility layer
- **Service Orchestration**: minit service tree with restart policy for core services
- **Input**: PS/2 keyboard driver with IRQ + polling service
- **Audio**: VoiceBox playback with SB16 as default, AC97 as secondary, ISA fallback, and HDA experimental path
- **Networking**: virtio-net PCI driver, Ethernet/ARP/IPv4/ICMP/TCP stack, HTTP/1.1 client
- **LLM Runtime**: In-kernel GGUF inference engine — transformer forward pass, quantization, chat templates, LoRA
- **Userland**: Interactive shell, Snake game, custom syscall interface (INT 0x80)
- **libtranslate**: POSIX-style libc shim for non-POSIX userland apps
- **Time**: Real-time clock, PIT-based timekeeping, sub-millisecond precision
- **Power**: ACPI shutdown and reboot support

## Quick Start

### Requirements

- Windows 10/11 with WSL (for GRUB)
- QEMU (for emulation)
- FASM and Clang/LLVM (see [Build Guide](/docs/build))

### Build and Run

```cmd
cd E:\Projects\GraceOS
make clean
make run
```

This builds the kernel, creates a bootable ISO, and launches QEMU.

### Shell Commands

| Command | Description |
|---------|-------------|
| `help` | Show available commands |
| `sysinfo` | Display system and kernel information |
| `ls`, `mkfile`, `find`, `rm`, `cat` | BranchFS file operations |
| `cd [path]`, `chdir [path]` | Change current directory |
| `mkdir <name>` | Create directory at current path |
| `now` | Show current date and time |
| `netstat` | Show active network device status |
| `ifconfig [ip gw mask]` | Show or set static IP config |
| `ping <ip> [count]` | ICMP echo test |
| `fetch <ip> [path] [outfile]` | HTTP GET, optionally save response body to BranchFS |
| `quill <file>` | Text editor |
| `chivm` / `chivm build` / `run` | ChibiVM REPL, compiler, and program launcher |
| `mplayer <file>` | Play WAV/MP3 via VoiceBox |
| `mplayer --sample` | Play embedded sample |
| `snake` | Play Snake game |
| `spm ...` | Security Policy Manager user/permission commands |
| `shutdown`, `reboot`, `halt` | Power controls |

## Architecture

```
User Applications (Shell, Snake, GraceBASIC)
            |
    Syscall Interface (INT 0x80, 80+ calls)
            |
    Lumina Kernel Executive
    - Process Manager (PCB, CSID, fork/exec/wait)
    - Memory Manager (SASY segments, PMM, VMM)
    - Scheduler (Hybrid SJF/FCFS)
    - Graphics (Framebuffer, Blitting)
    - LLM Runtime (GGUF inference, 13 syscalls)
    - Network Stack (Ethernet/ARP/IPv4/ICMP/TCP/HTTP)
            |
    Device Drivers
    - VGA/TTY & VBE Framebuffer
    - PS/2 Keyboard
    - RTC & PIT
    - BranchFS
    - virtio-net (QEMU usermode networking)
            |
    Hardware Abstraction
    - PMM Bitmap
    - 4-Level Paging
    - IDT/ISR
```

## Documentation Index

- **[API Reference](/docs/api)** — System API and Syscall Reference
- **[Audio](/docs/audio)** — Audio backend status and playback notes
- **[ChibiVM](/docs/chivm)** — ChibiVM language, REPL, and CMDT workflow
- **[Contributors](/docs/contributors)** — Project Credits
- **[Status](/docs/status)** — Feature Matrix
- **[Kernel](/docs/kernel)** — Kernel Internals
- **[LLM Runtime](/docs/llm)** — LLM Runtime Reference
- **[Architecture](/docs/architecture)** — System Architecture
- **[Video](/docs/video)** — Graphics Subsystem

## Code Size Snapshot

Source: `cloc drivers kernel userland` (April 13, 2026)

| Language | Files | Blank | Comment | Code |
|----------|------:|------:|--------:|-----:|
| C | 95 | 4903 | 3605 | 20996 |
| C/C++ Header | 78 | 1093 | 1653 | 2810 |
| Assembly | 7 | 169 | 199 | 526 |
| Linker Script | 1 | 9 | 24 | 39 |
| **Total** | **181** | **6174** | **5481** | **24371** |

## License

MIT

## Acknowledgments

Design inspiration from Windows NT for the process and object model, from the MS-DOS 4.0 beta for segment-based memory and CSID job control, and from the OSDev Wiki for x86_64 tutorials.
