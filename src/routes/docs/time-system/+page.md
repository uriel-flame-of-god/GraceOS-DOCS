# GraceOS Time System

This document describes how time works in GraceOS, from the hardware clock through kernel timekeeping to userland time functions.

## Overview

GraceOS tracks time using the **Unix epoch** (seconds since January 1, 1970 00:00:00 UTC). At boot, the kernel reads the hardware real-time clock to get the current time. A programmable timer then fires 1000 times per second to keep the system clock advancing.

---

## Hardware Layer

### Real-Time Clock (RTC)

The RTC is a battery-backed clock that keeps time even when the computer is off. GraceOS reads it **once at boot** to initialize the system time.

**Files**: `drivers/storage/rtc.h`, `drivers/storage/rtc.c`

The `rtc_init()` function:
1. Reads year, month, day, hour, minute, second from CMOS ports `0x70` and `0x71`
2. Converts BCD values to normal integers
3. Calls `rtc_init_time()` to convert to Unix time

### Programmable Interval Timer (PIT)

The PIT generates interrupts at 1000 Hz (every millisecond). Each interrupt calls `timer_tick()` which increments the system time by one millisecond.

The PIT is configured during IDT initialization in `kernel/arch/x86_64/idt.c`. Base frequency: 1193182 Hz ÷ divisor = 1000 Hz.

---

## Kernel Layer

### Two Clocks

| Clock | Description |
|-------|-------------|
| `system_time` | Real-world UTC time. Can be adjusted by `SYS_SETTIMEOFDAY`. |
| `monotonic_time` | Always moves forward, never adjusted. Useful for elapsed-time measurements. |

Both use `struct timespec` (seconds + nanoseconds). PIT gives millisecond precision, but the structure is ready for nanosecond updates.

**Files**: `kernel/include/time.h`, `kernel/core/time.c`

### Timer Tick

Every millisecond, IRQ0 calls `timer_tick()`:

```c
void timer_tick(void) {
    // Add 1,000,000 nanoseconds (1ms) to both clocks
    system_time.tv_nsec += 1000000;
    if (system_time.tv_nsec >= 1000000000) {
        system_time.tv_nsec -= 1000000000;
        system_time.tv_sec++;
    }
    // Same for monotonic_time
}
```

### Time Syscalls

| Syscall | Number | Description |
|---------|--------|-------------|
| `SYS_TIME` | 25 | Returns seconds since epoch; optionally stores in pointer |
| `SYS_CLOCK_GETTIME` | 26 | Fills a `timespec` with current time (REALTIME or MONOTONIC) |
| `SYS_GETTIMEOFDAY` | 27 | Legacy interface: fills `timeval` (seconds + microseconds) |
| `SYS_SETTIMEOFDAY` | 28 | Sets system time (requires root) |

**Files**: `kernel/sys/sys_time.c`

---

## Userland Layer

### libc Time API

| Function | Description |
|----------|-------------|
| `time(t)` | Returns seconds since epoch |
| `clock_gettime(clk, ts)` | High-resolution time into `timespec` |
| `gmtime_r(time, tm)` | Unix time → broken-down UTC |
| `localtime_r(time, tm)` | Unix time → local time (via time profile offset) |
| `mktime(tm)` | Broken-down time → Unix seconds |
| `strftime(buf, size, fmt, tm)` | POSIX format string |
| `format_time(tm, fmt, buf, size)` | GraceOS format tokens |

**Files**: `lib/libc/time.h`, `lib/libc/time.c`, `lib/libc/time_syscall.c`

### Format Tokens

The `format_time()` function supports:

| Token | Meaning |
|-------|---------|
| `DD` | Day of month, zero-padded (01–31) |
| `MM` | Month, zero-padded (01–12) |
| `YYYY` | Four-digit year |
| `HH` | Hour in 24-hour format (00–23) |
| `hh` | Hour in 12-hour format (01–12) |
| `mm` | Minutes (00–59) |
| `ss` | Seconds (00–59) |
| `A` | AM or PM |

**Example**: `format_time(tm, "DD-MM-YYYY HH:mm:ss", buf, sizeof(buf))` → `31-01-2026 14:30:45`

### Time Profiles

A time profile specifies an offset from UTC and a preferred display format:

```
name = Profile Name
offset = +05:30
format = DD-MM-YYYY HH:mm:ss A
```

The offset uses `+HH:MM` or `-HH:MM` notation (e.g., `+05:30` = 19800 seconds).

**Files**: `lib/libc/timeprofile.c`

---

## Boot Sequence

1. Kernel starts
2. `kmain()` calls `rtc_init()` — reads hardware clock
3. `rtc_init()` converts RTC values to Unix time, stores in `system_time`
4. `idt_init()` configures PIT at 1000 Hz, unmasks IRQ0
5. `sti` — interrupts enabled
6. Every millisecond: `timer_tick()` increments both clocks
7. Shell starts; user runs `now` which calls `time()` syscall

---

## Accuracy

- Millisecond resolution from PIT
- RTC has one-second resolution
- No network time synchronization (NTP) yet → clock may drift

---

## Future Work

- NTP client for network time synchronization
- Writing back to the RTC on shutdown
- Daylight saving time rules
- High precision timing using HPET or TSC
- Alarm signals for processes

---

## See Also

- [now Command](/docs/now) — Shell time display command
- [Kernel](/docs/kernel) — Kernel internals
- [API Reference](/docs/api) — Time syscalls (25–28)
