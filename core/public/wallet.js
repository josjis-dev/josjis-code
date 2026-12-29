/**
 * ============================================================
 * Project: josjis-code
 * File: core/public/wallet.js
 * Description: Shared Core wallet module.
 *
 * Responsibilities:
 * - Provide focused reusable Core functionality.
 * - Validate inputs and handle operational failures.
 *
 * Dependencies:
 * - See the explicit imports below.
 *
 * Public API:
 * - See the named exports in this module.
 *
 * Architecture:
 * - ES Module
 * - Shared infrastructure
 * ============================================================
 */


export * as Wallet from "../wallet-manager.js";

export {
    createCrossOriginWalletBridge
} from "../wallet/cross-origin-bridge.js";
