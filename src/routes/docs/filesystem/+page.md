# BranchFS Filesystem

## Overview

BranchFS (BFS) is a B+ tree-based filesystem designed for GraceOS. It provides efficient key-value storage with ordered traversal capabilities.

**Status**: Phase 2 — Persistent memory backend (IDE/NVMe) with RAM fallback

## Design Philosophy

### Goals

1. **Simplicity**: Minimal implementation for educational purposes
2. **Efficiency**: O(log n) search, insert, delete operations
3. **Ordered Access**: Support for range queries and iteration
4. **Extensibility**: Foundation for future enhancements

### Non-Goals (Current Phase)

- Journaling or crash recovery
- Access control or permissions
- Compression or encryption

---

## Architecture

### Storage Model

```
┌─────────────────────────────────────────────┐
│       Persistent Memory (IDE/NVMe)          │
├─────────────────────────────────────────────┤
│ Page 0: Root Descriptor (4KB)               │
│   - Magic number (0x42465301)               │
│   - Version (1)                             │
│   - Root page pointer                       │
│   - Total pages / Free pages                │
│   - File count                              │
├─────────────────────────────────────────────┤
│ Page 1: B+ Tree Root Node (4KB)             │
├─────────────────────────────────────────────┤
│ Page 2+: Data Pages (4KB each)              │
└─────────────────────────────────────────────┘
```

### Persistent Memory Backend

BranchFS stores pages on a persistent memory device selected at boot:

- **NVMe**: preferred when a controller is present
- **IDE (ATA PIO)**: fallback for older/virtualized targets
- **RAM fallback**: used only when no persistent backend is detected

### Page Size

**4096 bytes (4KB)** — matches x86 page size, fits nicely in L1/L2 cache.

---

## Data Structures

### Root Descriptor

```c
struct bfs_root {
    uint32_t magic;           // 0x42465301 ("BFS\x01")
    uint32_t version;         // Filesystem version (1)
    uint64_t root_page;       // Root B+ tree node page number
    uint64_t total_pages;     // Total pages in filesystem
    uint64_t free_pages;      // Number of free pages
    uint64_t next_free;       // Next allocatable page
    uint64_t file_count;      // Number of files
} __attribute__((aligned(8)));
```

### B+ Tree Page

```c
struct bfs_page {
    uint32_t magic;                  // BFS_MAGIC
    uint16_t level;                  // 0 = leaf, >0 = internal
    uint16_t count;                  // Number of keys
    uint64_t next;                   // Next leaf (0 for internal)
    uint64_t parent;                 // Parent page number

    uint64_t keys[BFS_MAX_KEYS];     // Sorted keys
    uint64_t values[BFS_MAX_VALUES]; // Values or child pages
} __attribute__((aligned(8)));
```

**Capacity**: 254 entries per node (4072 usable bytes / 16 bytes per entry).

---

## Core Operations

### Search — O(log n)

1. Start at root
2. Traverse internal nodes following child pointers
3. Binary search in the target leaf

### Insertion — O(log n)

1. Search for insertion point
2. If leaf is full (254 entries): split leaf, propagate key upward
3. Insert key at correct sorted position

### Key Hashing (DJB2)

Filenames are hashed to 64-bit keys:

```c
uint64_t bfs_hash(const char* str)
{
    uint64_t hash = 5381;
    int c;
    while ((c = *str++))
        hash = ((hash << 5) + hash) + c;  // hash * 33 + c
    return hash;
}
```

---

## Directory Support

BranchFS does **not** have separate directory inodes. Directories are represented as **zero-size BFS entries** whose names encode the full path using `/` as a separator.

### Path Format Convention

| BFS key name | Represents |
|---|---|
| `""` (empty string) | filesystem root |
| `home` | directory `/home` |
| `home/user` | directory `/home/user` |
| `home/user/notes.txt` | file `/home/user/notes.txt` |

The shell maintains `shell_cwd` as a `/`-prefixed absolute path (e.g. `/home`) and strips the leading slash when forming BFS key names.

### mkdir

```
GraceOS /home> mkdir docs
```

Internally resolves to BFS path `home/docs` and calls `bfs_create` with `size = 0`.

### bfs_list_dir

```c
int bfs_list_dir(struct bfs_instance* bfs,
                 const char* prefix,
                 char* out,
                 int out_len);
```

Lists the direct children of a directory. Directory entries are written with a trailing `/`. The `ls` command uses this function and colours directory names blue and file names grey.

**Example**:

```c
char buf[4096];
int count = bfs_list_dir(&bfs, "home", buf, sizeof(buf));
// buf contains: "user/\0notes.txt\0\0"
// count = 2
```

---

## Future Enhancements

### Phase 2: Disk Persistence

- Block device driver (IDE/AHCI)
- Write-back caching
- Journal for crash recovery

### Phase 3: Advanced Features

- File permissions and timestamps
- Hard links and symbolic links
- Extended attributes

### Phase 4: Performance

- Extent trees for large files
- Buffer cache and prefetching

### Phase 5: Reliability

- Checksums for data integrity
- Snapshots and online fsck

---

## See Also

- [Architecture](/docs/architecture) — System architecture
- [Memory Management](/docs/memory) — Memory system
- [Debugging](/docs/debugging) — Debugging techniques
