import "server-only";
import { FileBlob } from "./models";

// Saves an uploaded file into MongoDB. Returns its id, or an error message.
export async function saveUpload(
  file: File,
  ownerId: string,
  opts: { types: string[]; maxBytes: number; label: string },
): Promise<{ id: string } | { error: string }> {
  if (!opts.types.includes(file.type)) {
    return { error: `${opts.label} must be ${opts.types.map((t) => t.split("/")[1]).join(", ")}.` };
  }
  if (file.size > opts.maxBytes) {
    return { error: `${opts.label} must be under ${Math.round(opts.maxBytes / 1024 / 1024)} MB.` };
  }
  const data = Buffer.from(await file.arrayBuffer());
  const doc = await FileBlob.create({
    name: file.name.slice(0, 120),
    type: file.type,
    size: file.size,
    data,
    owner: ownerId,
  });
  return { id: String(doc._id) };
}

export function hasFile(value: FormDataEntryValue | null): value is File {
  return value instanceof File && value.size > 0;
}

// MongoDB returns binary data as a BSON Binary (lean) or a Buffer (document).
export function toBytes(data: unknown): Uint8Array {
  if (Buffer.isBuffer(data)) return new Uint8Array(data);
  const bin = data as { _bsontype?: string; buffer?: Uint8Array; value?: () => Uint8Array };
  if (bin?._bsontype === "Binary" && bin.buffer instanceof Uint8Array) return bin.buffer;
  throw new Error("Unknown binary format");
}
