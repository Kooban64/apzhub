import { inflateRawSync } from "node:zlib";

import { ApplicationBaselineIngestError, INGEST_ERROR_CODES } from "./errors";

const EOCD_SIGNATURE = 0x06054b50;
const CD_SIGNATURE = 0x02014b50;
const LOCAL_SIGNATURE = 0x04034b50;
const S_IFLNK = 0o120000;

function u16(bytes: Uint8Array, offset: number): number {
  return bytes[offset]! | (bytes[offset + 1]! << 8);
}

function u32(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset]! |
      (bytes[offset + 1]! << 8) |
      (bytes[offset + 2]! << 16) |
      (bytes[offset + 3]! << 24)) >>>
    0
  );
}

function findEocd(bytes: Uint8Array): number {
  const min = Math.max(0, bytes.byteLength - 22 - 65535);
  for (let offset = bytes.byteLength - 22; offset >= min; offset -= 1) {
    if (u32(bytes, offset) === EOCD_SIGNATURE) {
      const commentLength = u16(bytes, offset + 20);
      if (offset + 22 + commentLength === bytes.byteLength) {
        return offset;
      }
    }
  }
  throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
}

export type ZipListedMember = {
  readonly name: string;
  readonly directory: boolean;
  readonly encrypted: boolean;
  readonly compression: number;
  readonly compressedSize: number;
  readonly uncompressedSize: number;
  readonly localHeaderOffset: number;
  readonly symlink: boolean;
};

export function listZipMembers(bytes: Uint8Array): readonly ZipListedMember[] {
  if (bytes.byteLength < 22) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  const eocd = findEocd(bytes);
  const entryCount = u16(bytes, eocd + 10);
  const cdSize = u32(bytes, eocd + 12);
  const cdOffset = u32(bytes, eocd + 16);
  if (entryCount === 0xffff || cdOffset === 0xffffffff) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  if (cdOffset + cdSize > bytes.byteLength) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  const members: ZipListedMember[] = [];
  let cursor = cdOffset;
  for (let index = 0; index < entryCount; index += 1) {
    if (cursor + 46 > bytes.byteLength || u32(bytes, cursor) !== CD_SIGNATURE) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
    }
    const versionMadeBy = u16(bytes, cursor + 4);
    const flags = u16(bytes, cursor + 8);
    const compression = u16(bytes, cursor + 10);
    const compressedSize = u32(bytes, cursor + 20);
    const uncompressedSize = u32(bytes, cursor + 24);
    const nameLength = u16(bytes, cursor + 28);
    const extraLength = u16(bytes, cursor + 30);
    const commentLength = u16(bytes, cursor + 32);
    const externalAttrs = u32(bytes, cursor + 38);
    const localHeaderOffset = u32(bytes, cursor + 42);
    const nameStart = cursor + 46;
    const nameEnd = nameStart + nameLength;
    if (nameEnd > bytes.byteLength) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
    }
    const name = new TextDecoder("utf-8", { fatal: false }).decode(
      bytes.subarray(nameStart, nameEnd),
    );
    const unixMode = versionMadeBy >> 8 === 3 ? (externalAttrs >>> 16) & 0xffff : 0;
    const symlink = (unixMode & 0o170000) === S_IFLNK;
    members.push({
      name,
      directory: name.endsWith("/") || name.endsWith("\\"),
      encrypted: (flags & 0x0001) === 0x0001,
      compression,
      compressedSize,
      uncompressedSize,
      localHeaderOffset,
      symlink,
    });
    cursor = nameEnd + extraLength + commentLength;
  }
  return members;
}

export function extractZipMember(
  bytes: Uint8Array,
  member: ZipListedMember,
  maxOutputBytes: number,
): Uint8Array {
  if (member.encrypted) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveEncrypted);
  }
  if (member.uncompressedSize > maxOutputBytes) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.oversize);
  }
  const offset = member.localHeaderOffset;
  if (offset + 30 > bytes.byteLength || u32(bytes, offset) !== LOCAL_SIGNATURE) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  const nameLength = u16(bytes, offset + 26);
  const extraLength = u16(bytes, offset + 28);
  const dataStart = offset + 30 + nameLength + extraLength;
  const dataEnd = dataStart + member.compressedSize;
  if (dataEnd > bytes.byteLength) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
  }
  const payload = bytes.subarray(dataStart, dataEnd);
  if (member.compression === 0) {
    if (payload.byteLength !== member.uncompressedSize) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
    }
    return new Uint8Array(payload);
  }
  if (member.compression !== 8) {
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveNotAuthorised);
  }
  try {
    const inflated = inflateRawSync(payload, {
      maxOutputLength: Math.min(member.uncompressedSize, maxOutputBytes),
    });
    if (inflated.byteLength !== member.uncompressedSize) {
      throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveMalformed);
    }
    return new Uint8Array(inflated);
  } catch (error) {
    if (error instanceof ApplicationBaselineIngestError) {
      throw error;
    }
    throw new ApplicationBaselineIngestError(INGEST_ERROR_CODES.archiveBomb);
  }
}
