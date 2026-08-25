import { gunzipSync } from "node:zlib";

import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";

const BLOCK = 512;

export type TarListedMember = {
  readonly name: string;
  readonly directory: boolean;
  readonly symlink: boolean;
  readonly hardlink: boolean;
  readonly size: number;
  readonly dataOffset: number;
};

function octal(bytes: Uint8Array, start: number, length: number): number {
  const text = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.subarray(start, start + length))
    .replace(/\0/g, " ")
    .trim();
  if (!text) {
    return 0;
  }
  const value = Number.parseInt(text, 8);
  if (!Number.isFinite(value) || value < 0) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  return value;
}

function cString(bytes: Uint8Array, start: number, length: number): string {
  const slice = bytes.subarray(start, start + length);
  const zero = slice.indexOf(0);
  return new TextDecoder("utf-8", { fatal: false }).decode(
    zero >= 0 ? slice.subarray(0, zero) : slice,
  );
}

function headerChecksum(header: Uint8Array): number {
  let sum = 0;
  for (let index = 0; index < BLOCK; index += 1) {
    const value = index >= 148 && index < 156 ? 32 : header[index]!;
    sum += value;
  }
  return sum;
}

function isZeroBlock(block: Uint8Array): boolean {
  return block.every((value) => value === 0);
}

export function gunzipBounded(bytes: Uint8Array, maxOutputLength: number): Uint8Array {
  try {
    return new Uint8Array(gunzipSync(bytes, { maxOutputLength }));
  } catch {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveBomb);
  }
}

export function listTarMembers(tarBytes: Uint8Array): readonly TarListedMember[] {
  const members: TarListedMember[] = [];
  let offset = 0;
  let trailingZero = 0;
  while (offset + BLOCK <= tarBytes.byteLength) {
    const header = tarBytes.subarray(offset, offset + BLOCK);
    if (isZeroBlock(header)) {
      trailingZero += 1;
      offset += BLOCK;
      if (trailingZero >= 2) {
        break;
      }
      continue;
    }
    trailingZero = 0;
    const recorded = octal(header, 148, 8);
    if (recorded !== headerChecksum(header)) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
    }
    const size = octal(header, 124, 12);
    const typeflag = String.fromCharCode(header[156] ?? 0);
    const name = cString(header, 0, 100);
    const prefix = cString(header, 345, 155);
    const fullName = prefix ? `${prefix}/${name}` : name;
    const dataOffset = offset + BLOCK;
    const padded = Math.ceil(size / BLOCK) * BLOCK;
    if (dataOffset + size > tarBytes.byteLength) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
    }
    members.push({
      name: fullName,
      directory: typeflag === "5" || fullName.endsWith("/"),
      symlink: typeflag === "2",
      hardlink: typeflag === "1",
      size,
      dataOffset,
    });
    offset = dataOffset + padded;
  }
  return members;
}

export function extractTarMember(
  tarBytes: Uint8Array,
  member: TarListedMember,
  maxOutputBytes: number,
): Uint8Array {
  if (member.size > maxOutputBytes) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.oversize);
  }
  return new Uint8Array(
    tarBytes.subarray(member.dataOffset, member.dataOffset + member.size),
  );
}
