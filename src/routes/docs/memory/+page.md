# Memory Management in GraceOS

## Overview

GraceOS uses a layered memory management system:

1. **Identity-mapped paging** for virtual memory
2. **Block-based kernel heap allocator** for dynamic memory
3. **PMM bitmap allocator** for physical frame management
4. **SASY segment allocator** for handle-based process memory
5. **Fixed 512MB memory limit** for simplicity

## Memory Layout

### Physical Memory Map

```
┌──────────────────────────────────────────┬──────────────┐
│ Region                                   │ Size         │
├──────────────────────────────────────────┼──────────────┤
│ 0x00000000 - 0x00000FFF  BIOS/IVT       │ 4 KB         │
│ 0x00001000 - 0x00001FFF  PML4 Table     │ 4 KB         │
│ 0x00002000 - 0x00002FFF  PDP Table      │ 4 KB         │
│ 0x00003000 - 0x00003FFF  PD Table       │ 4 KB         │
│ 0x00100000 - 0x001FFFFF  Kernel Code    │ ~1 MB        │
│ 0x00200000 - 0x003FFFFF  Kernel Heap    │ 2 MB         │
│ 0x00400000 - 0x1FFFFFFF  Free RAM       │ ~508 MB      │
│ 0x20000000+              Unmapped       │ —            │
└──────────────────────────────────────────┴──────────────┘
```

## Paging System

### Page Table Hierarchy

GraceOS uses x86_64 4-level paging with 2MB huge pages:

```
PML4 (Page Map Level 4)
  └─ PDPT (Page Directory Pointer Table)
       └─ PD (Page Directory)
            ├─ 2MB Page 0 (0x00000000 - 0x001FFFFF)
            ├─ 2MB Page 1 (0x00200000 - 0x003FFFFF)
            └─ ...
                └─ 2MB Page 255 (0x1FE00000 - 0x1FFFFFFF)
```

### Identity Mapping

Virtual Address = Physical Address. This means every kernel pointer translates directly to its physical location — simple, fast, and with no TLB misses for kernel code.

```c
void* ptr = (void*)0x500000;  // Virtual address
// Points directly to physical 0x500000
```

**Benefits**: Simple, no TLB misses, fast hardware access  
**Drawbacks**: No memory protection, no address space isolation, fixed 512MB limit

## Kernel Heap Allocator

**Location**: `kernel/mm/kheap.c`

The heap uses a first-fit explicit free list allocator with boundary tags.

### Block Structure

```c
struct kheap_block {
    uint64_t size;      // Block size (including header)
    uint64_t magic;     // Magic number (0xDEADBEEF)
    uint8_t free;       // 1 = free, 0 = allocated
    uint8_t padding[7]; // Align to 24 bytes
    // Payload follows here
};
```

### Allocation (kmalloc)

1. Align requested size to 8 bytes
2. Walk the free list for a block ≥ requested size
3. Split the block if remainder > 32 bytes
4. Mark as allocated, return payload pointer

### Deallocation (kfree)

1. Validate magic number
2. Mark block as free
3. Coalesce with adjacent free blocks (immediate coalescing)
4. Return to free list

## Memory Limitations

| Limit | Value |
|-------|-------|
| Total addressable memory | 512 MB |
| Kernel heap size | 2 MB (configurable) |
| Max single allocation | Limited by heap size |

**Fragmentation**: Immediate coalescing on free minimizes fragmentation. First-fit policy is generally better than best-fit for fragmentation in practice.

## Memory Debugging

### Heap Statistics

```c
void kheap_stats(void)
{
    // Walks all blocks, reports free vs allocated bytes
    // and total block count
}
```

### Corruption Detection

```c
int kheap_validate(void)
{
    // Checks magic numbers and alignment for every block
    // Returns 0 if corruption found
}
```

## Future Enhancements

### Slab Allocator

```c
struct kmem_cache* task_cache =
    kmem_cache_create(sizeof(struct task), 16);
struct task* t = kmem_cache_alloc(task_cache);
```

### Buddy Allocator

For efficient power-of-2 allocations with reduced fragmentation.

### Virtual Memory Manager

For user processes:
- Per-process page tables
- Copy-on-write
- Demand paging
- Swap space

---

## See Also

- [SASY Allocator](/docs/sasy) — Handle-based segment allocator
- [Architecture](/docs/architecture) — System architecture
- [Kernel](/docs/kernel) — Kernel internals
- [BufferFix](/docs/bufferfix) — Large buffer allocation guide
