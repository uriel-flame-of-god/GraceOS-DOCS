# Framebuffer Backbuffer Fix Guide

This document describes all known causes and fixes related to framebuffer backbuffer allocation failures and black screen issues in GraceOS.

**Consult this file whenever graphics initialization fails.**

---

## 1. Problem Summary

**Symptoms**:
- System boots normally
- Graphics mode enabled
- No GUI output; screen remains black
- Log shows: `[ERROR] FB: Backbuffer allocation failed`

**Cause**: The kernel heap cannot allocate a contiguous buffer large enough to hold the framebuffer backbuffer.

---

## 2. Backbuffer Memory Requirements

```
size = width × height × (bpp / 8)
```

| Resolution | Size |
|------------|------|
| 800×600×32 | ~1.8 MB |
| 1024×768×32 | ~3.1 MB |
| 1280×1024×32 | ~5.2 MB |
| 1920×1080×32 | ~8.3 MB |

**Minimum supported target**: ≥ 1024×768×32 → **3 MB**

---

## 3. Root Causes

### 3.1 Heap Too Small

Default heap size is 16 MB. After kernel initialization, available contiguous space may be &lt; 3 MB, causing `kmalloc(3MB) → NULL`.

### 3.2 Heap Fragmentation

Early allocations fragment memory. Even if total free space exists, large contiguous blocks may not.

### 3.3 Incorrect Initialization Order

If framebuffer initializes before heap: `kmalloc()` always fails.

### 3.4 Wrong Allocation Source

Large buffers should not be allocated from the general-purpose kernel heap.

---

## 4. Mandatory Fixes

### 4.1 Increase Kernel Heap Size

```c
// Minimum:
kheap_init(heap_start, 32*1024*1024);   // 32 MB

// Recommended:
kheap_init(heap_start, 64*1024*1024);   // 64 MB (future-proof)
```

### 4.2 Enforce Initialization Order

```
pmm_init()
kheap_init()
fb_init()
tty_init()
gui_init()
```

Framebuffer must **never** initialize before heap.

### 4.3 Add Allocation Assertions

```c
fb.backbuffer = kmalloc(size);

if (!fb.backbuffer) {
    klog_panic("FB: backbuffer alloc failed");
}
```

### 4.4 Log Memory State

```c
// Add before fb_init():
klog_log("Heap free: ");
klog_hex(kheap_free_bytes());
```

---

## 5. Emergency Fallback Mode

If allocation fails in debug builds, fallback to direct rendering:

```c
if (!fb.backbuffer) {
    fb.backbuffer = (uint32_t*)(uintptr_t)fb.addr;
    klog_warn("FB: Direct render fallback");
}
```

This enables display without double buffering. **Not for production use** — causes tearing and visible flicker.

---

## 6. Recommended Architecture (Long-Term)

Backbuffers should be allocated using PMM + VMM, not `kmalloc`:

```c
size_t pages = ALIGN_UP(size, PAGE_SIZE) / PAGE_SIZE;

phys = pmm_alloc_pages(pages);
virt = vmm_map_mmio(phys, size);

fb.backbuffer = virt;
```

**Benefits**: Guaranteed contiguous memory, no heap fragmentation, predictable allocation.

---

## 7. Large Buffer Allocation Policy

| Component | Allocation Method |
|-----------|-------------------|
| Framebuffer backbuffer | PMM |
| Video buffers | PMM |
| Audio buffers | Backend-specific (SB16/AC97 DMA + VoiceBox ring/bounce) |
| DMA buffers | PMM |
| Disk cache | PMM |
| Page cache | PMM |

`kmalloc` is reserved for: small objects, metadata, structures, tables.

---

## 8. Validation Checklist

Before enabling GUI:

- [x] Heap ≥ 32 MB
- [x] Heap initialized before FB
- [x] Backbuffer uses static BSS buffer (4MB)
- [x] `kmalloc` max 64KB enforced
- [x] Magic numbers detect corruption
- [x] Boundary tags for safe coalescing
- [x] Page-aligned heap region
- [x] `kheap_validate()` available
- [x] `fb_present()` called after `tty_print()`

---

## 9. Debug Procedure

When buffer allocation fails:

1. Check heap size
2. Check heap free space before `fb_init()`
3. Check fragmentation pattern
4. Enable fallback mode
5. Increase heap size
6. Switch to PMM allocation

---

## 10. Final Principle

> Large memory buffers require dedicated allocation strategies. General-purpose heaps are unsuitable for high-bandwidth graphics memory. Respect this separation.

---

## See Also

- [Video](/docs/video) — Video subsystem and framebuffer driver
- [Memory Management](/docs/memory) — Heap allocator details
- [Debugging](/docs/debugging) — General debugging guide
