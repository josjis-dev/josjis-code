/**
 * ============================================================
 * Project: josjis-code
 * File: core/transaction/diagnostics.js
 * Description: Shared Core diagnostics module.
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


/**
 * ============================================================
 * PROJECT: josjis-code
 * MODULE: TRANSACTION DIAGNOSTICS
 * FILE: core/transaction/diagnostics.js
 * ============================================================
 *
 * PURPOSE:
 * Provides wallet signer diagnostics.
 */

// ============================================================
// 1. SIGNER DIAGNOSTICS
// ============================================================

import {
    diagnoseWalletSigner as diagnoseSigner
} from "./signer-manager.js";

// ============================================================
// 2. DIAGNOSE WALLET SIGNER
// ============================================================

export async function diagnoseWalletSigner() {
    try {
        const result = await diagnoseSigner();

        return {
            success: result.success === true,
            walletAddress: result.walletAddress ?? null,
            signerAddress: result.signerAddress ?? null,
            chainId: result.chainId ?? null,
            matched: result.matched === true,
            correctNetwork: result.correctNetwork === true,
            error: result.error ?? null
        };
    } catch (error) {
        return {
            success: false,
            walletAddress: null,
            signerAddress: null,
            chainId: null,
            matched: false,
            correctNetwork: false,
            error: error?.message || String(error)
        };
    }
}

// ============================================================
// 3. DEFAULT EXPORT
// ============================================================

export default {
    diagnoseWalletSigner
};
