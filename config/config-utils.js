
/**
 * ============================================================
 * Project: josjis-code
 * File: config/config-utils.js
 * Description: Provides reusable utilities for the centralized
 * configuration system.
 *
 * Responsibilities:
 * - Remove documentation-only configuration properties.
 * - Deep-freeze objects and nested values.
 * - Parse and compare semantic versions.
 * - Validate addresses, URLs, dates, and numeric values.
 * - Access nested object properties safely.
 * - Normalize and compare Ethereum-compatible addresses.
 *
 * Dependencies:
 * - Native JavaScript APIs only.
 *
 * Public API:
 * - removeDocumentationProperties()
 * - deepFreeze()
 * - parseVersion()
 * - compareVersions()
 * - isValidAddress()
 * - isValidUrl()
 * - isPositiveInteger()
 * - isNonNegativeInteger()
 * - isIntegerInRange()
 * - isNonEmptyString()
 * - isValidDate()
 * - isPlainObject()
 * - wait()
 * - getNestedValue()
 * - normalizeAddress()
 * - addressesEqual()
 * - ConfigUtils
 *
 * Architecture:
 * - ES Module
 * - Modular design
 * - Configuration-integrated utilities
 * ============================================================
 */

// ------------------------------------------------------------
// Imports
// ------------------------------------------------------------

// No external dependencies.

// ------------------------------------------------------------
// Constants
// ------------------------------------------------------------

const BLOCKED_PROPERTY_NAMES = new Set([
    "__proto__",
    "prototype",
    "constructor"
]);

// ------------------------------------------------------------
// Private Functions
// ------------------------------------------------------------

/**
 * Private helpers for EIP-55 checksum validation.
 */

/**
 * Calculate the Keccak-256 hash used by EIP-55.
 *
 * @param {string} input
 * @returns {string}
 */
function keccak256(input) {
    if (
        typeof input !== "string" ||
        !/^[\\x00-\\x7F]*$/.test(input)
    ) {
        throw new TypeError("Keccak-256 input must be an ASCII string.");
    }

    const MASK = (1n << 64n) - 1n;
    const ROTATION = [
        0, 1, 62, 28, 27,
        36, 44, 6, 55, 20,
        3, 10, 43, 25, 39,
        41, 45, 15, 21, 8,
        18, 2, 61, 56, 14
    ];
    const ROUND_CONSTANTS = [
        0x0000000000000001n, 0x0000000000008082n,
        0x800000000000808an, 0x8000000080008000n,
        0x000000000000808bn, 0x0000000080000001n,
        0x8000000080008081n, 0x8000000000008009n,
        0x000000000000008an, 0x0000000000000088n,
        0x0000000080008009n, 0x000000008000000an,
        0x000000008000808bn, 0x800000000000008bn,
        0x8000000000008089n, 0x8000000000008003n,
        0x8000000000008002n, 0x8000000000000080n,
        0x000000000000800an, 0x800000008000000an,
        0x8000000080008081n, 0x8000000000008080n,
        0x0000000080000001n, 0x8000000080008008n
    ];

    const rotate = (value, shift) => {
        if (shift === 0) return value;
        const amount = BigInt(shift);
        return ((value << amount) | (value >> (64n - amount))) & MASK;
    };

    const permutation = (state) => {
        for (const roundConstant of ROUND_CONSTANTS) {
            const columns = new Array(5);
            for (let x = 0; x < 5; x++) {
                columns[x] = state[x] ^ state[x + 5] ^
                    state[x + 10] ^ state[x + 15] ^ state[x + 20];
            }

            const delta = columns.map((_, x) =>
                columns[(x + 4) % 5] ^
                rotate(columns[(x + 1) % 5], 1)
            );

            for (let y = 0; y < 5; y++) {
                for (let x = 0; x < 5; x++) {
                    state[x + 5 * y] ^= delta[x];
                }
            }

            const moved = new Array(25).fill(0n);
            for (let y = 0; y < 5; y++) {
                for (let x = 0; x < 5; x++) {
                    const index = x + 5 * y;
                    const targetX = y;
                    const targetY = (2 * x + 3 * y) % 5;
                    moved[targetX + 5 * targetY] =
                        rotate(state[index], ROTATION[index]);
                }
            }

            for (let y = 0; y < 5; y++) {
                for (let x = 0; x < 5; x++) {
                    state[x + 5 * y] = moved[x + 5 * y] ^
                        ((~moved[(x + 1) % 5 + 5 * y]) &
                            moved[(x + 2) % 5 + 5 * y]);
                }
            }

            state[0] ^= roundConstant;
        }
    };

    const bytes = Array.from(input, character =>
        character.charCodeAt(0)
    );
    const rate = 136;
    bytes.push(0x01);
    while (bytes.length % rate !== rate - 1) bytes.push(0);
    bytes.push(0x80);

    const state = new Array(25).fill(0n);
    for (let offset = 0; offset < bytes.length; offset += rate) {
        for (let index = 0; index < rate; index++) {
            const lane = Math.floor(index / 8);
            const shift = BigInt((index % 8) * 8);
            state[lane] ^= BigInt(bytes[offset + index]) << shift;
        }
        permutation(state);
    }

    let output = "";
    for (let index = 0; index < 4; index++) {
        output += state[index].toString(16).padStart(16, "0")
            .match(/../g).reverse().join("");
    }
    return output;
}

/**
 * Check an address against its EIP-55 checksum.
 *
 * Uniform lowercase and uppercase addresses are valid.
 *
 * @param {string} address
 * @returns {boolean}
 */
function hasValidAddressChecksum(address) {
    if (
        typeof address !== "string" ||
        !/^0x[a-fA-F0-9]{40}$/.test(address)
    ) {
        return false;
    }

    const body = address.slice(2);

    if (
        body === body.toLowerCase() ||
        body === body.toUpperCase()
    ) {
        return true;
    }

    const hash = keccak256(body.toLowerCase());

    if (!/^[a-f0-9]{64}$/.test(hash)) {
        return false;
    }

    for (let index = 0; index < body.length; index++) {
        const character = body[index];

        if (!/[a-fA-F]/.test(character)) {
            continue;
        }

        const shouldBeUppercase = Number.parseInt(hash[index], 16) >= 8;
        const isUppercase = character >= "A" && character <= "F";

        if (shouldBeUppercase !== isUppercase) {
            return false;
        }
    }

    return true;
}

// ------------------------------------------------------------
// Public Functions
// ------------------------------------------------------------

/**
 * Remove documentation-only properties recursively.
 *
 * Properties starting with "_" are excluded.
 *
 * @param {*} value
 * @returns {*}
 */
export function removeDocumentationProperties(value) {
    if (Array.isArray(value)) {
        return value.map(removeDocumentationProperties);
    }

    if (!isPlainObject(value)) {
        return value;
    }

    const result = Object.create(null);

    for (const [key, item] of Object.entries(value)) {
        if (key.startsWith("_")) {
            continue;
        }

        Object.defineProperty(result, key, {
            value: removeDocumentationProperties(item),
            enumerable: true,
            configurable: true,
            writable: true
        });
    }

    return result;
}

/**
 * Deep-freeze an object and all nested objects.
 *
 * Handles circular references and symbol properties.
 *
 * @param {*} value
 * @param {WeakSet} visited
 * @returns {*}
 */
export function deepFreeze(value, visited = new WeakSet()) {
    if (
        value === null ||
        (typeof value !== "object" &&
            typeof value !== "function")
    ) {
        return value;
    }

    if (!(visited instanceof WeakSet)) {
        throw new TypeError("Invalid deep-freeze tracking object.");
    }

    if (visited.has(value)) {
        return value;
    }

    visited.add(value);

    for (const key of Reflect.ownKeys(value)) {
        const descriptor = Object.getOwnPropertyDescriptor(
            value,
            key
        );

        if (descriptor && "value" in descriptor) {
            deepFreeze(descriptor.value, visited);
        }
    }

    if (!Object.isFrozen(value)) {
        Object.freeze(value);
    }

    return value;
}

/**
 * Parse a semantic version string.
 *
 * Supported format:
 * MAJOR.MINOR.PATCH
 *
 * @param {string} version
 * @returns {{ major: number, minor: number, patch: number }}
 */
export function parseVersion(version) {
    if (typeof version !== "string") {
        throw new Error("Version must be a string.");
    }

    const match = version.match(
        /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
    );

    if (!match) {
        throw new Error(
            `Invalid semantic version: ${version}.`
        );
    }

    const major = Number(match[1]);
    const minor = Number(match[2]);
    const patch = Number(match[3]);

    if (
        !Number.isSafeInteger(major) ||
        !Number.isSafeInteger(minor) ||
        !Number.isSafeInteger(patch)
    ) {
        throw new Error(
            `Semantic version contains an unsafe integer: ${version}.`
        );
    }

    return { major, minor, patch };
}

/**
 * Compare two semantic versions.
 *
 * @param {string} versionA
 * @param {string} versionB
 * @returns {number}
 */
export function compareVersions(versionA, versionB) {
    const a = parseVersion(versionA);
    const b = parseVersion(versionB);

    if (a.major !== b.major) {
        return a.major > b.major ? 1 : -1;
    }

    if (a.minor !== b.minor) {
        return a.minor > b.minor ? 1 : -1;
    }

    if (a.patch !== b.patch) {
        return a.patch > b.patch ? 1 : -1;
    }

    return 0;
}

/**
 * Validate an Ethereum-compatible address using EIP-55 when mixed case is used.
 *
 * Uniform lowercase and uppercase addresses remain accepted.
 * The zero address is rejected unless explicitly allowed.
 *
 * @param {*} address
 * @param {boolean} allowZero
 * @returns {boolean}
 */
export function isValidAddress(address, allowZero = false) {
    if (
        typeof address !== "string" ||
        !/^0x[a-fA-F0-9]{40}$/.test(address) ||
        typeof allowZero !== "boolean"
    ) {
        return false;
    }

    if (!allowZero && /^0x0{40}$/i.test(address)) {
        return false;
    }

    try {
        return hasValidAddressChecksum(address);
    } catch {
        return false;
    }
}

/**
 * Validate an absolute URL.
 *
 * @param {*} value
 * @param {string[]} allowedProtocols
 * @returns {boolean}
 */
export function isValidUrl(
    value,
    allowedProtocols = ["https:"]
) {
    if (
        typeof value !== "string" ||
        value.length === 0 ||
        value !== value.trim() ||
        !Array.isArray(allowedProtocols) ||
        allowedProtocols.length === 0
    ) {
        return false;
    }

    const normalizedProtocols = [];

    for (const protocol of allowedProtocols) {
        if (
            typeof protocol !== "string" ||
            !/^[a-z][a-z0-9+.-]*:$/i.test(protocol)
        ) {
            return false;
        }

        normalizedProtocols.push(
            protocol.toLowerCase()
        );
    }

    try {
        const url = new URL(value);

        return (
            normalizedProtocols.includes(url.protocol) &&
            Boolean(url.hostname) &&
            !url.username &&
            !url.password
        );
    } catch {
        return false;
    }
}

/**
 * Check whether a value is a positive safe integer.
 *
 * @param {*} value
 * @returns {boolean}
 */
export function isPositiveInteger(value) {
    return (
        Number.isSafeInteger(value) &&
        value > 0
    );
}

/**
 * Check whether a value is a non-negative safe integer.
 *
 * @param {*} value
 * @returns {boolean}
 */
export function isNonNegativeInteger(value) {
    return (
        Number.isSafeInteger(value) &&
        value >= 0
    );
}

/**
 * Check whether a value is an integer within a range.
 *
 * @param {*} value
 * @param {number} minimum
 * @param {number} maximum
 * @returns {boolean}
 */
export function isIntegerInRange(
    value,
    minimum,
    maximum
) {
    return (
        Number.isSafeInteger(value) &&
        Number.isFinite(minimum) &&
        Number.isFinite(maximum) &&
        minimum <= maximum &&
        value >= minimum &&
        value <= maximum
    );
}

/**
 * Check whether a value is a non-empty string.
 *
 * @param {*} value
 * @returns {boolean}
 */
export function isNonEmptyString(value) {
    return (
        typeof value === "string" &&
        value.trim().length > 0
    );
}

/**
 * Validate a calendar date in YYYY-MM-DD format.
 *
 * @param {*} value
 * @returns {boolean}
 */
export function isValidDate(value) {
    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return false;
    }

    const [year, month, day] = value
        .split("-")
        .map(Number);

    const date = new Date(0);

    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

/**
 * Check whether a value is a plain object.
 *
 * @param {*} value
 * @returns {boolean}
 */
export function isPlainObject(value) {
    if (
        value === null ||
        typeof value !== "object"
    ) {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);

    return (
        prototype === Object.prototype ||
        prototype === null
    );
}

/**
 * Wait for a specified duration.
 *
 * @param {number} milliseconds
 * @returns {Promise<void>}
 */
export function wait(milliseconds) {
    if (
        !Number.isSafeInteger(milliseconds) ||
        milliseconds < 0
    ) {
        return Promise.reject(
            new Error("Invalid wait duration.")
        );
    }

    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

/**
 * Get a nested value using a dot-separated path.
 *
 * Unsafe property names are rejected.
 *
 * @param {Object} object
 * @param {string} path
 * @param {*} fallback
 * @returns {*}
 */
export function getNestedValue(
    object,
    path,
    fallback = undefined
) {
    if (
        object === null ||
        typeof object !== "object" ||
        typeof path !== "string" ||
        path.trim() === ""
    ) {
        return fallback;
    }

    const keys = path.split(".");

    if (
        keys.some(
            key =>
                key.length === 0 ||
                BLOCKED_PROPERTY_NAMES.has(key)
        )
    ) {
        return fallback;
    }

    let current = object;

    for (const key of keys) {
        if (
            current === null ||
            (typeof current !== "object" &&
                typeof current !== "function") ||
            !Object.prototype.hasOwnProperty.call(
                current,
                key
            )
        ) {
            return fallback;
        }

        current = current[key];
    }

    return current === undefined
        ? fallback
        : current;
}

/**
 * Normalize an Ethereum-compatible address.
 *
 * @param {*} address
 * @returns {string|null}
 */
export function normalizeAddress(address) {
    if (!isValidAddress(address, true)) {
        return null;
    }

    return address.toLowerCase();
}

/**
 * Compare two Ethereum-compatible addresses.
 *
 * @param {*} addressA
 * @param {*} addressB
 * @returns {boolean}
 */
export function addressesEqual(addressA, addressB) {
    const normalizedA = normalizeAddress(addressA);
    const normalizedB = normalizeAddress(addressB);

    if (
        normalizedA === null ||
        normalizedB === null
    ) {
        return false;
    }

    return normalizedA === normalizedB;
}

// ------------------------------------------------------------
// Module Exports
// ------------------------------------------------------------

export const ConfigUtils = Object.freeze({
    removeDocumentationProperties,
    deepFreeze,
    parseVersion,
    compareVersions,
    isValidAddress,
    isValidUrl,
    isPositiveInteger,
    isNonNegativeInteger,
    isIntegerInRange,
    isNonEmptyString,
    isValidDate,
    isPlainObject,
    wait,
    getNestedValue,
    normalizeAddress,
    addressesEqual
});

export default ConfigUtils;
