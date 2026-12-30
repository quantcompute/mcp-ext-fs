import type { Contents } from '../core/index.js'

/**
 * Content accepted by {@linkcode ResourceOperationsClient.create} and
 * {@linkcode ResourceOperationsClient.update}: the core text or blob shape,
 * with blob bytes as a `Uint8Array` rather than the wire's base64 string.
 */
export type ResourceContentsInput = { mimeType?: string; text: string } | { mimeType?: string; blob: Uint8Array }

const BASE64_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

/** Base64-encodes bytes without relying on `Buffer`, `btoa`, or another host global. */
export function encodeBase64(bytes: Uint8Array): string {
    let encoded = ''
    for (let index = 0; index < bytes.length; index += 3) {
        const first = bytes[index] ?? 0
        const second = bytes[index + 1]
        const third = bytes[index + 2]
        encoded += BASE64_ALPHABET.charAt(first >> 2)
        encoded += BASE64_ALPHABET.charAt(((first & 0b11) << 4) | ((second ?? 0) >> 4))
        encoded += second === undefined ? '=' : BASE64_ALPHABET.charAt(((second & 0b1111) << 2) | ((third ?? 0) >> 6))
        encoded += third === undefined ? '=' : BASE64_ALPHABET.charAt(third & 0b111111)
    }
    return encoded
}

/** Converts caller content to the wire shape, base64-encoding blob bytes. */
export function encodeContents(contents: ResourceContentsInput): Contents {
    if ('text' in contents) {
        return contents.mimeType === undefined ? { text: contents.text } : { mimeType: contents.mimeType, text: contents.text }
    }
    const blob = encodeBase64(contents.blob)
    return contents.mimeType === undefined ? { blob } : { mimeType: contents.mimeType, blob }
}
