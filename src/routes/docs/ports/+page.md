# GraceOS Ports

This document describes the BSD-style ports tree for third-party software adapted to GraceOS.

## Overview

Ports live under the top-level `ports/` directory. Each port contains upstream source code plus GraceOS-specific patches and shims.

---

## Build

### Build All Ports

```cmd
make PORTS=1
```

### Build a Single Port

```cmd
make port-libsodium
make port-7zip
```

> **Note**: `port-7zip` depends on `port-libsodium` and will build it first.

---

## Current Ports

### libsodium

- **Upstream**: https://github.com/jedisct1/libsodium
- **Location**: `ports/libsodium`
- **Output**: static library `libsodium.a`
- **Purpose**: crypto library for userland ports

**GraceOS patches**:
- GraceOS shim headers under `ports/libsodium/grace/`
- Custom `randombytes` provider (`randombytes_grace.c`)

**Known limitations**:
- `randombytes` is a time-seeded PRNG until a kernel entropy source exists
- Upstream test suite is not wired into the GraceOS build yet

---

### 7zip

- **Upstream**: https://github.com/ip7z/7zip
- **Location**: `ports/7zip`
- **Output**: static library `7zdec.a`
- **Scope**: C-only decoder build
- **I/O**: BranchFS-backed file access
- **Crypto**: uses libsodium for SHA-256; keeps 7zip AES for encryption
- **Security**: gated by SPM permission `crypto/7zip` with `PERM_EXEC`

**Userland tool**: `7c` in `userland/7z/`
- ZIP store-only encode/decode (no compression)
- Default decode outdir: `result`
- `--overwrite` requires `PERM_WRITE` on the existing output path

**GraceOS patches**:
- Port build list in `ports/7zip/grace/BUILD.MD`
- SHA-256 override: `ports/7zip/grace/sha256_sodium.c`
- SPM crypto gate: `ports/7zip/grace/crypto_gate.c`

**Known limitations**:
- 7z is decoder-only (no encoder)
- `7c` ZIP support is store-only (no compression)
- ZIP data descriptors and encryption are not supported yet
- Requires SPM permission `crypto/7zip` with `PERM_EXEC` for hashing

---

## Planned Ports

### SQLite

- **Upstream**: https://github.com/sqlite/sqlite
- **Location**: `ports/sqlite` (not started yet)

---

## Porting Guidance

- Keep upstream source and GraceOS-specific code together in the port directory
- Use [libtranslate](/docs/overview) for POSIX-heavy dependencies where possible
- Document any GraceOS-specific behavior in the port directory

---

## See Also

- [SPM Security](/docs/spm) — Permission management (`crypto/7zip`)
- [Filesystem](/docs/filesystem) — BranchFS file I/O
- [Build Guide](/docs/build) — General build instructions
