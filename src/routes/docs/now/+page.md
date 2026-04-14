# now Command

The `now` command displays the current date and time in GraceOS.

## Usage

```
now [OPTIONS]
```

## Options

| Option | Description |
|--------|-------------|
| `--date` | Show only the date |
| `--time` | Show only the time |
| `--format=1` | Use 12-hour format with AM/PM |
| `--format=2` | Use 24-hour format (default) |
| `--stream` | Continuously update the display until Ctrl+C |
| `--help` | Show help message |

---

## Examples

### Default (24-hour format)

```
now
```

Output: `31-01-2026 14:30:45`

### Date only

```
now --date
```

Output: `31-01-2026`

### Time only

```
now --time
```

Output: `14:30:45`

### 12-hour format

```
now --time --format=1
```

Output: `02:30:45 PM`

### Everything in 12-hour format

```
now --date --time --format=1
```

Output: `31-01-2026 02:30:45 PM`

### Live updating clock

```
now --stream
```

Press Ctrl+C to stop. Combine with other options:

```
now --stream --time --format=1
```

---

## Date Format

Dates are displayed as `DD-MM-YYYY` where:
- `DD` = day (01–31)
- `MM` = month (01–12)
- `YYYY` = four-digit year

## Time Formats

| Format | Range | Example |
|--------|-------|---------|
| 24-hour (`--format=2`) | HH: 00–23 | `14:30:45` |
| 12-hour (`--format=1`) | hh: 01–12 | `02:30:45 PM` |

---

## Streaming Mode

When you use `--stream`, the command enters a loop that updates the time display on the same line. The time refreshes whenever the second changes. Press **Ctrl+C** to exit and return to the shell prompt.

Streaming mode works with all other options.

---

## Time Source

Time comes from the kernel's system clock, initialized from the hardware RTC at boot and kept current by the PIT timer running at 1000 Hz. The displayed time uses the active time profile's offset, so it reflects local time rather than UTC.

---

## Files

- Source: `userland/coreutils/now.c`
- Header: `userland/coreutils/now.h`

---

## See Also

- [Time System](/docs/time-system) — Kernel timekeeping details
- [Overview](/docs/overview) — All shell commands
