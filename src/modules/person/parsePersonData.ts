/*
Reads public/dancer/person.bin: a header with three counts, then one block of
numbers after the other.
*/

/** Contents of public/dancer/person.bin */
export interface PersonData {
  pointCount: number;
  segmentCount: number;
  frameCount: number;
  /** Points on the body at rest, and the direction the skin faces there */
  positions: Float32Array;
  normals: Float32Array;
  /** Each point follows up to six segments, so the skin bends without opening */
  owners: Uint8Array;
  weights: Uint8Array;
  /** The point each segment turns about on the body at rest */
  pivots: Float32Array;
  /** Position and rotation of every segment, frame after frame */
  segmentPositions: Float32Array;
  segmentRotations: Float32Array;
}

export const SEGMENTS_PER_POINT = 6;

const HEADER_BYTES = 16;
const POSITION_SCALE = 16000;
const ROTATION_SCALE = 32767;
const NORMAL_SCALE = 127;

/** Reads the numbers of a binary file one block after the other */
class BlockReader {
  private readonly buffer: ArrayBuffer;
  private offset = HEADER_BYTES;

  public constructor(buffer: ArrayBuffer) {
    this.buffer = buffer;
  }

  /** Signed 16-bit numbers, divided by `scale` */
  public readShorts(count: number, scale: number): Float32Array {
    const block = new Int16Array(this.buffer, this.offset, count);
    this.offset += block.byteLength;
    return Float32Array.from(block, value => value / scale);
  }

  /** Signed 8-bit numbers, divided by `scale` */
  public readSignedBytes(count: number, scale: number): Float32Array {
    const block = new Int8Array(this.buffer, this.offset, count);
    this.offset += block.byteLength;
    return Float32Array.from(block, value => value / scale);
  }

  public readBytes(count: number): Uint8Array {
    const block = new Uint8Array(this.buffer, this.offset, count);
    this.offset += block.byteLength;
    return block;
  }
}

export function parsePersonData(buffer: ArrayBuffer): PersonData {
  const [pointCount, segmentCount, frameCount] = new Uint32Array(buffer, 0, 3);
  const reader = new BlockReader(buffer);

  // The order of the fields is the order of the blocks in the file
  return {
    pointCount,
    segmentCount,
    frameCount,
    positions: reader.readShorts(pointCount * 3, POSITION_SCALE),
    pivots: reader.readShorts(segmentCount * 3, POSITION_SCALE),
    segmentPositions: reader.readShorts(frameCount * segmentCount * 3, POSITION_SCALE),
    segmentRotations: reader.readShorts(frameCount * segmentCount * 4, ROTATION_SCALE),
    normals: reader.readSignedBytes(pointCount * 3, NORMAL_SCALE),
    owners: reader.readBytes(pointCount * SEGMENTS_PER_POINT),
    weights: reader.readBytes(pointCount * SEGMENTS_PER_POINT)
  };
}
