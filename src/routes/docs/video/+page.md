# GraceOS Video Subsystem

## Overview

The video subsystem consists of four layers:

```
+---------------+
|    raygui     |  Widget rendering (GuiButton, etc.)
+---------------+
|    raylib     |  API translation (DrawRectangle, etc.)
+---------------+
|   Syscalls    |  SYS_FB_CIRCLE, SYS_FB_LINE, SYS_FB_BLIT
+---------------+
| Framebuffer   |  Pixel storage + presentation
+---------------+
|  VBE / BIOS   |  Hardware mode switching
+---------------+
```

---

## Layer 1: VBE (Hardware)

**Files:** `kernel/arch/x86_64/vbe.c`, `kernel/arch/x86_64/vbe.h`

### Initialization Flow

1. `vbe_init_auto()` → BIOS INT 10h thunk to enumerate modes
2. Finds best 32-bit mode (prefers 1024x768+, fallback 800x600+)
3. Sets mode via BIOS call
4. Returns `vbe_mode_info` with physical base, pitch, dimensions

### Critical Addresses

| Address | Purpose |
|---------|---------|
| `0x6000` | Real-mode data exchange area |
| `0x6200` | VBE info block |
| `0x6400` | VBE mode info block |
| `0x7000` | Real-mode code stub |

---

## Layer 2: Framebuffer Driver

**Files:** `drivers/video/fb.c`, `drivers/video/fb.h`

### Initialization Flow (fb_init)

1. Check `multiboot_get_framebuffer()` — if GRUB provided framebuffer
2. If not, call `vbe_init_auto()` to set VBE mode
3. Validate: bpp must be 32, dimensions must be > 0
4. Map physical memory via VMM
5. Allocate backbuffer from kernel heap
6. Clear to black, present

### State Structure

```c
struct fb_state {
    uint64_t addr;          // Physical framebuffer address
    uint32_t width;         // Screen width in pixels
    uint32_t height;        // Screen height in pixels
    uint32_t pitch;         // Bytes per row
    uint8_t bpp;            // Bits per pixel (must be 32)
    uint8_t ready;          // 1 = usable
    uint32_t* backbuffer;   // Heap-allocated backbuffer
};
```

### Drawing Flow

```
DrawRectangle()
    → fb_matrix_fill_rect()
        → fb_fill32()
            → writes to backbuffer

EndDrawing()
    → fb_present()
        → fb_copy8()
            → copies backbuffer → physical fb
```

---

## Layer 3: Raylib Shim

**Files:** `userland/raylib/raylib.c`, `userland/raylib/raylib.h`

### InitWindow

```c
void InitWindow(int width, int height, const char* title)
{
    if (!fb_ready())
        fb_init();

    struct fb_state* state = fb_get_state();
    rl_width = state->width;
    rl_height = state->height;
    rl_ready = fb_ready();

    fb_matrix_get(&rl_mat);
}
```

---

## Layer 4: Raygui

**Files:** `userland/raygui/raygui.c`, `userland/raygui/raygui.h`

Provides widget rendering on top of the Raylib shim.

---

## Color Format

All colors are 32-bit ARGB:

```
| A (8 bits) | R (8 bits) | G (8 bits) | B (8 bits) |
|  31-24     |  23-16     |  15-8      |  7-0       |
```

> **Note**: VBE typically expects BGR order. Check `red_pos`, `green_pos`, `blue_pos` from VBE mode info to verify.

---

## GRUB Configuration

To let GRUB set up framebuffer (more reliable than BIOS VBE thunk):

```
set gfxmode=1024x768x32
set gfxpayload=keep

menuentry "GraceOS" {
    multiboot2 /boot/kernel.elf
    boot
}
```

This provides framebuffer info via Multiboot2 tag, avoiding VBE BIOS thunk.

---

## Debugging

### Verify VBE Mode Set

```c
struct vbe_mode_info vbe;
if (!vbe_init_auto(&vbe)) {
    klog_error("VBE: No valid mode");
    return;
}
klog_log("VBE phys: "); klog_hex(vbe.phys_base);
```

### Verify Framebuffer Ready

```c
if (!fb_ready()) {
    klog_error("FB not ready");
    return;
}
struct fb_state* s = fb_get_state();
klog_log("FB: "); klog_hex(s->width); klog_log("x"); klog_hex(s->height);
```

### Solid Color Test

```c
fb_clear(0xFF0000FF);  // Blue — should show blue screen
fb_present();
```

---

## Quick Diagnosis Table

| Symptom | Likely Cause | Check |
|---------|--------------|-------|
| Black screen, no boot | VBE mode set failed | Add klog in vbe_init_auto |
| Black screen, boots | fb_init failed | Check fb.ready |
| Gray screen, no widgets | Drawing works, widget code broken | Add klog in gui_run loop |
| Colored garbage | Wrong pitch or color format | Verify pitch, check BGR vs RGB |
| Flicker/tearing | No vsync (expected) | Normal for bare-metal |
| Cursor moves, nothing else | Draw calls fail | Check rl_mat.data |

---

## See Also

- [BufferFix](/docs/bufferfix) — Framebuffer backbuffer allocation fixes
- [API Reference](/docs/api) — Framebuffer syscalls (60–69)
- [Debugging](/docs/debugging) — General debugging guide
