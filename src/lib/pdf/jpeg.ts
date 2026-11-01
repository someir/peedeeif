const ZIGZAG = [
  0, 1, 5, 6, 14, 15, 27, 28, 2, 4, 7, 13, 16, 26, 29, 42, 3, 8, 12, 17, 25, 30, 41, 43, 9, 11, 18, 24, 31, 40,
  44, 53, 10, 19, 23, 32, 39, 45, 52, 54, 20, 22, 33, 38, 46, 51, 55, 60, 21, 34, 37, 47, 50, 56, 59, 61, 35, 36,
  48, 49, 57, 58, 62, 63,
];

const Y_QUANT = [
  16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60, 55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29,
  51, 87, 80, 62, 18, 22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64, 78, 87, 103, 121,
  120, 101, 72, 92, 95, 98, 112, 100, 103, 99,
];

const C_QUANT = [
  17, 18, 24, 47, 99, 99, 99, 99, 18, 21, 26, 66, 99, 99, 99, 99, 24, 26, 56, 99, 99, 99, 99, 99, 47, 66, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99, 99,
  99, 99, 99, 99, 99, 99, 99, 99,
];

const DC_BITS = [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
const DC_VAL = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const AC_BITS = [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 125];
const AC_VAL = [
  1, 2, 3, 0, 4, 17, 5, 18, 33, 49, 65, 6, 19, 81, 97, 7, 34, 113, 20, 50, 129, 145, 161, 8, 35, 66, 177, 193, 21,
  82, 209, 240, 36, 51, 98, 114, 130, 9, 10, 22, 23, 24, 25, 26, 37, 38, 39, 40, 41, 42, 52, 53, 54, 55, 56, 57, 58,
  67, 68, 69, 70, 71, 72, 73, 74, 83, 84, 85, 86, 87, 88, 89, 90, 99, 100, 101, 102, 103, 104, 105, 106, 115, 116,
  117, 118, 119, 120, 121, 122, 131, 132, 133, 134, 135, 136, 137, 138, 146, 147, 148, 149, 150, 151, 152, 153, 154,
  162, 163, 164, 165, 166, 167, 168, 169, 170, 178, 179, 180, 181, 182, 183, 184, 185, 186, 194, 195, 196, 197, 198,
  199, 200, 201, 202, 210, 211, 212, 213, 214, 215, 216, 217, 218, 225, 226, 227, 228, 229, 230, 231, 232, 233, 234,
  241, 242, 243, 244, 245, 246, 247, 248, 249, 250,
];

interface Code {
  code: number;
  length: number;
}

function buildCodes(bits: readonly number[], values: readonly number[]): Code[] {
  const codes: Code[] = Array.from({ length: 256 }, () => ({ code: 0, length: 0 }));
  let code = 0;
  let index = 0;
  for (let length = 1; length <= 16; length += 1) {
    for (let count = 0; count < (bits[length - 1] ?? 0); count += 1) {
      const value = values[index];
      if (value !== undefined) {
        codes[value] = { code, length };
      }
      code += 1;
      index += 1;
    }
    code <<= 1;
  }
  return codes;
}

const DC_CODES = buildCodes(DC_BITS, DC_VAL);
const AC_CODES = buildCodes(AC_BITS, AC_VAL);

function scaleQuant(base: readonly number[], quality: number): number[] {
  const q = quality < 50 ? Math.floor(5000 / quality) : 200 - quality * 2;
  return base.map((value) => Math.min(255, Math.max(1, Math.floor((value * q + 50) / 100))));
}

function dct(block: number[]): number[] {
  const out = new Array<number>(64).fill(0);
  for (let v = 0; v < 8; v += 1) {
    for (let u = 0; u < 8; u += 1) {
      let sum = 0;
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const sample = block[y * 8 + x] ?? 0;
          sum += sample * Math.cos(((2 * x + 1) * u * Math.PI) / 16) * Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        }
      }
      const cu = u === 0 ? 1 / Math.sqrt(2) : 1;
      const cv = v === 0 ? 1 / Math.sqrt(2) : 1;
      out[v * 8 + u] = (cu * cv * sum) / 4;
    }
  }
  return out;
}

class BitWriter {
  private bytes: number[] = [];
  private bit = 0;
  private current = 0;

  write(code: number, length: number): void {
    for (let shift = length - 1; shift >= 0; shift -= 1) {
      this.current = (this.current << 1) | ((code >> shift) & 1);
      this.bit += 1;
      if (this.bit === 8) {
        this.bytes.push(this.current);
        if (this.current === 0xff) {
          this.bytes.push(0);
        }
        this.current = 0;
        this.bit = 0;
      }
    }
  }

  finish(): Uint8Array {
    if (this.bit > 0) {
      this.write(0x7f, 8 - this.bit);
    }
    return Uint8Array.from(this.bytes);
  }
}

function writeBlock(writer: BitWriter, samples: number[], quant: readonly number[], previousDc: number): number {
  const freq = dct(samples);
  const zz = ZIGZAG.map((index, order) => {
    const value = freq[index] ?? 0;
    const divisor = quant[order] ?? 1;
    return Math.round(value / divisor);
  });
  const dc = zz[0] ?? 0;
  writeCoeff(writer, dc - previousDc, DC_CODES);
  let zero = 0;
  for (let index = 1; index < 64; index += 1) {
    const coeff = zz[index] ?? 0;
    if (coeff === 0) {
      zero += 1;
      continue;
    }
    while (zero >= 16) {
      const code = AC_CODES[0xf0];
      if (code) {
        writer.write(code.code, code.length);
      }
      zero -= 16;
    }
    writeCoeff(writer, coeff, AC_CODES, zero);
    zero = 0;
  }
  if (zero > 0) {
    const eob = AC_CODES[0];
    if (eob) {
      writer.write(eob.code, eob.length);
    }
  }
  return dc;
}

function writeCoeff(writer: BitWriter, value: number, table: readonly Code[], run = 0): void {
  const magnitude = Math.abs(value);
  let size = 0;
  let probe = magnitude;
  while (probe > 0) {
    size += 1;
    probe >>= 1;
  }
  const symbol = (run << 4) | size;
  const code = table[symbol];
  if (!code || code.length === 0) {
    return;
  }
  writer.write(code.code, code.length);
  if (size > 0) {
    const bits = value < 0 ? (1 << size) - 1 + value : magnitude;
    writer.write(bits, size);
  }
}

function marker(bytes: number[], markerId: number): void {
  bytes.push(0xff, markerId);
}

function quantTable(bytes: number[], id: number, table: readonly number[]): void {
  marker(bytes, 0xdb);
  bytes.push(0, 67, id);
  for (const value of table) {
    bytes.push(value);
  }
}

function huffmanTable(bytes: number[], classId: number, bits: readonly number[], values: readonly number[]): void {
  marker(bytes, 0xc4);
  const length = 2 + 1 + 16 + values.length;
  bytes.push((length >> 8) & 0xff, length & 0xff, classId);
  for (const bit of bits) {
    bytes.push(bit);
  }
  for (const value of values) {
    bytes.push(value);
  }
}

export function encodeJpeg(width: number, height: number, rgb: Uint8Array, quality: number): Uint8Array {
  const level = Math.min(95, Math.max(5, Math.round(quality * 100)));
  const yQuant = scaleQuant(Y_QUANT, level);
  const cQuant = scaleQuant(C_QUANT, level);
  const header: number[] = [0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0];
  quantTable(header, 0, yQuant);
  quantTable(header, 1, cQuant);
  marker(header, 0xc0);
  header.push(0, 17, 8, (height >> 8) & 0xff, height & 0xff, (width >> 8) & 0xff, width & 0xff, 3);
  header.push(1, 0x11, 0, 2, 0x11, 1, 3, 0x11, 1);
  huffmanTable(header, 0x00, DC_BITS, DC_VAL);
  huffmanTable(header, 0x10, AC_BITS, AC_VAL);
  huffmanTable(header, 0x01, DC_BITS, DC_VAL);
  huffmanTable(header, 0x11, AC_BITS, AC_VAL);
  marker(header, 0xda);
  header.push(0, 12, 3, 1, 0, 2, 0x11, 3, 0x11, 0, 63, 0);

  const writer = new BitWriter();
  let yDc = 0;
  let cbDc = 0;
  let crDc = 0;
  for (let blockY = 0; blockY < height; blockY += 8) {
    for (let blockX = 0; blockX < width; blockX += 8) {
      const yBlock: number[] = [];
      const cbBlock: number[] = [];
      const crBlock: number[] = [];
      for (let y = 0; y < 8; y += 1) {
        for (let x = 0; x < 8; x += 1) {
          const px = Math.min(width - 1, blockX + x);
          const py = Math.min(height - 1, blockY + y);
          const offset = (py * width + px) * 3;
          const red = rgb[offset] ?? 0;
          const green = rgb[offset + 1] ?? 0;
          const blue = rgb[offset + 2] ?? 0;
          yBlock.push(0.299 * red + 0.587 * green + 0.114 * blue - 128);
          cbBlock.push(-0.1687 * red - 0.3313 * green + 0.5 * blue);
          crBlock.push(0.5 * red - 0.4187 * green - 0.0813 * blue);
        }
      }
      yDc = writeBlock(writer, yBlock, yQuant, yDc);
      cbDc = writeBlock(writer, cbBlock, cQuant, cbDc);
      crDc = writeBlock(writer, crBlock, cQuant, crDc);
    }
  }
  const entropy = writer.finish();
  const out = new Uint8Array(header.length + entropy.length + 2);
  out.set(header, 0);
  out.set(entropy, header.length);
  out[out.length - 2] = 0xff;
  out[out.length - 1] = 0xd9;
  return out;
}
