import { deflateRawSync, gzipSync } from "node:zlib";

function crc32(data: Uint8Array): number {
  let crc = ~0;
  for (const byte of data) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return ~crc >>> 0;
}

function u16(value: number): Uint8Array {
  return Uint8Array.of(value & 0xff, (value >>> 8) & 0xff);
}

function u32(value: number): Uint8Array {
  return Uint8Array.of(
    value & 0xff,
    (value >>> 8) & 0xff,
    (value >>> 16) & 0xff,
    (value >>> 24) & 0xff,
  );
}

function concat(parts: readonly Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.byteLength;
  }
  return out;
}

export function buildZip(
  entries: readonly {
    readonly name: string;
    readonly bytes: Uint8Array;
    readonly deflate?: boolean;
    readonly encrypted?: boolean;
  }[],
): Uint8Array {
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = new TextEncoder().encode(entry.name);
    const compressed = entry.deflate
      ? new Uint8Array(deflateRawSync(entry.bytes))
      : entry.bytes;
    const method = entry.deflate ? 8 : 0;
    const flags = entry.encrypted ? 0x0001 : 0;
    const crc = crc32(entry.bytes);
    const local = concat([
      Uint8Array.of(0x50, 0x4b, 0x03, 0x04),
      u16(20),
      u16(flags),
      u16(method),
      u16(0),
      u16(0),
      u32(crc),
      u32(compressed.byteLength),
      u32(entry.bytes.byteLength),
      u16(name.byteLength),
      u16(0),
      name,
      compressed,
    ]);
    const central = concat([
      Uint8Array.of(0x50, 0x4b, 0x01, 0x02),
      u16(20),
      u16(20),
      u16(flags),
      u16(method),
      u16(0),
      u16(0),
      u32(crc),
      u32(compressed.byteLength),
      u32(entry.bytes.byteLength),
      u16(name.byteLength),
      u16(0),
      u16(0),
      u16(0),
      u16(0),
      u32(0),
      u32(offset),
      name,
    ]);
    locals.push(local);
    centrals.push(central);
    offset += local.byteLength;
  }
  const centralDir = concat(centrals);
  const eocd = concat([
    Uint8Array.of(0x50, 0x4b, 0x05, 0x06),
    u16(0),
    u16(0),
    u16(entries.length),
    u16(entries.length),
    u32(centralDir.byteLength),
    u32(offset),
    u16(0),
  ]);
  return concat([...locals, centralDir, eocd]);
}

function tarHeader(name: string, size: number, typeflag: string): Uint8Array {
  const header = new Uint8Array(512);
  const write = (offset: number, text: string, length: number) => {
    const encoded = new TextEncoder().encode(text);
    header.set(encoded.subarray(0, Math.min(encoded.byteLength, length)), offset);
  };
  const writeOctal = (offset: number, value: number, length: number) => {
    write(offset, `${value.toString(8).padStart(length - 1, "0")}\0`, length);
  };
  write(0, name.slice(0, 100), 100);
  writeOctal(100, 0o644, 8);
  writeOctal(108, 0, 8);
  writeOctal(116, 0, 8);
  writeOctal(124, size, 12);
  writeOctal(136, Math.floor(Date.now() / 1000), 12);
  header[156] = typeflag.charCodeAt(0);
  write(257, "ustar\0", 6);
  write(263, "00", 2);
  header.fill(32, 148, 156);
  let sum = 0;
  for (const byte of header) {
    sum += byte;
  }
  const checksum = new TextEncoder().encode(`${sum.toString(8).padStart(6, "0")}\0 `);
  header.set(checksum.subarray(0, 8), 148);
  return header;
}

export function buildTarGz(
  entries: readonly { readonly name: string; readonly bytes: Uint8Array }[],
): Uint8Array {
  const parts: Uint8Array[] = [];
  for (const entry of entries) {
    parts.push(tarHeader(entry.name, entry.bytes.byteLength, "0"));
    parts.push(entry.bytes);
    const pad = (512 - (entry.bytes.byteLength % 512)) % 512;
    if (pad) {
      parts.push(new Uint8Array(pad));
    }
  }
  parts.push(new Uint8Array(1024));
  const total = parts.reduce((sum, part) => sum + part.byteLength, 0);
  const tar = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    tar.set(part, offset);
    offset += part.byteLength;
  }
  return new Uint8Array(gzipSync(tar));
}

export function buildTarSymlink(name: string, target: string): Uint8Array {
  const header = tarHeader(name, 0, "2");
  const encoded = new TextEncoder().encode(target.slice(0, 100));
  header.set(encoded, 157);
  header.fill(32, 148, 156);
  let sum = 0;
  for (const byte of header) {
    sum += byte;
  }
  const checksum = new TextEncoder().encode(`${sum.toString(8).padStart(6, "0")}\0 `);
  header.set(checksum.subarray(0, 8), 148);
  const tar = concat([header, new Uint8Array(1024)]);
  return new Uint8Array(gzipSync(tar));
}

export function md(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}
