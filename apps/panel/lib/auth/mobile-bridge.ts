"use client";

/**
 * Mobile Bridge Client
 * Handles communication between Panel (web) and React Native app
 *
 * Tokens go through `window.NargoldTokenBridge` when the native shell injects
 * one, and to localStorage otherwise (browser, PWA, and shells without native
 * token storage).
 *
 * `window.NargoldBridge` is a different object: the shell's hardware bridge
 * (biometric keys, share, clipboard — see `lib/native`). Never send token
 * messages to it.
 */
import { syncSessionMarker } from "./session-cookie";

/**
 * Token pair type for authentication
 */
export interface TokenPair {
  userUuid: string;
  accessToken: string;
  refreshToken: string;
  expiresAt?: number;
}

/**
 * Check if the app is running inside the mobile WebView
 */
export function isMobileApp(): boolean {
  if (typeof window === "undefined") return false;
  return !!(window as unknown as { isNargoldMobileApp?: boolean }).isNargoldMobileApp;
}

/**
 * Get the native token bridge if the shell injected one
 */
function getTokenBridge(): NargoldTokenBridge | null {
  if (typeof window === "undefined") return null;
  return (
    (window as unknown as { NargoldTokenBridge?: NargoldTokenBridge }).NargoldTokenBridge ?? null
  );
}

/**
 * Native token storage bridge (injected by the shell next to the app marker)
 */
interface NargoldTokenBridge {
  postMessage: (type: string, payload?: unknown) => void;
  request: <T>(type: string, payload?: unknown) => Promise<T>;
}

/**
 * Token storage keys for web fallback
 */
const STORAGE_KEYS = {
  USER_UUID: "nargold_user_uuid",
  ACCESS_TOKEN: "nargold_access_token",
  REFRESH_TOKEN: "nargold_refresh_token",
  EXPIRES_AT: "nargold_token_expires_at",
};

export function getStoredUserUuid(): string | null {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem(STORAGE_KEYS.USER_UUID) ?? null;
  }
  return null;
}

/**
 * Mobile Bridge Client class
 * Provides a unified API for token management across platforms
 */
class MobileBridgeClient {
  private initialized = false;
  private mobileReadyPromise: Promise<void> | null = null;

  /**
   * Wait for the mobile bridge to be ready
   * Resolves immediately if not in mobile app
   */
  async waitForBridge(): Promise<void> {
    if (typeof window === "undefined") return;

    // If already initialized or not in mobile context, resolve immediately
    if (this.initialized || !isMobileApp()) {
      this.initialized = true;
      return;
    }

    // Wait for bridge ready event if not already waiting
    this.mobileReadyPromise ??= new Promise((resolve) => {
      // The shell sets the marker, the hardware bridge and any token bridge in one
      // injected script, so either bridge being present means it has finished
      if (getTokenBridge() ?? (window as { NargoldBridge?: unknown }).NargoldBridge) {
        this.initialized = true;
        resolve();
        return;
      }

      // Otherwise wait for the ready event
      const handler = () => {
        this.initialized = true;
        window.removeEventListener("nargold-mobile-ready", handler);
        resolve();
      };

      window.addEventListener("nargold-mobile-ready", handler);

      // Timeout after 5 seconds
      setTimeout(() => {
        window.removeEventListener("nargold-mobile-ready", handler);
        this.initialized = true;
        resolve();
      }, 5000);
    });

    return this.mobileReadyPromise;
  }

  /**
   * Store tokens
   * Uses native storage in mobile, localStorage in web
   */
  async storeTokens(tokens: TokenPair): Promise<boolean> {
    await this.waitForBridge();

    const bridge = getTokenBridge();
    if (bridge) {
      try {
        bridge.postMessage("AUTH_STORE_TOKENS", {
          userUuid: tokens.userUuid,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          expiresAt: tokens.expiresAt,
        });

        // Wait for confirmation (with timeout)
        const stored = await new Promise<boolean>((resolve) => {
          const handler = (event: CustomEvent<{ type?: string; success?: boolean }>) => {
            const message = event.detail;
            if (message.type === "AUTH_TOKENS_STORED") {
              window.removeEventListener("nargold-auth-response", handler as EventListener);
              resolve(message.success ?? false);
            }
          };

          window.addEventListener("nargold-auth-response", handler as EventListener);

          // Timeout after 5 seconds
          setTimeout(() => {
            window.removeEventListener("nargold-auth-response", handler as EventListener);
            resolve(false);
          }, 5000);
        });
        if (stored) syncSessionMarker(tokens);
        return stored;
      } catch (error) {
        console.error("[MobileBridge] Failed to store tokens:", error);
        return false;
      }
    }

    // Fallback to localStorage for web
    try {
      localStorage.setItem(STORAGE_KEYS.USER_UUID, tokens.userUuid);
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refreshToken);
      if (tokens.expiresAt != null && tokens.expiresAt !== 0) {
        localStorage.setItem(STORAGE_KEYS.EXPIRES_AT, tokens.expiresAt.toString());
      }
      syncSessionMarker(tokens);
      return true;
    } catch (error) {
      console.error("[MobileBridge] Failed to store tokens in localStorage:", error);
      return false;
    }
  }

  /**
   * Retrieve tokens
   * Uses native storage in mobile, localStorage in web
   */
  async getTokens(): Promise<TokenPair | null> {
    await this.waitForBridge();

    const bridge = getTokenBridge();
    if (bridge) {
      try {
        const response = await bridge.request<{ tokens: TokenPair | null }>("AUTH_GET_TOKENS");
        return response.tokens;
      } catch (error) {
        console.error("[MobileBridge] Failed to get tokens:", error);
        return null;
      }
    }

    // Fallback to localStorage for web
    try {
      const userUuid = localStorage.getItem(STORAGE_KEYS.USER_UUID);
      const accessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      const expiresAtStr = localStorage.getItem(STORAGE_KEYS.EXPIRES_AT);

      if (!accessToken || !refreshToken || !userUuid) {
        return null;
      }

      return {
        userUuid,
        accessToken,
        refreshToken,
        expiresAt: expiresAtStr ? parseInt(expiresAtStr, 10) : undefined,
      };
    } catch (error) {
      console.error("[MobileBridge] Failed to get tokens from localStorage:", error);
      return null;
    }
  }

  /**
   * Clear tokens (logout)
   * Uses native storage in mobile, localStorage in web
   */
  async clearTokens(): Promise<boolean> {
    await this.waitForBridge();

    const bridge = getTokenBridge();
    if (bridge) {
      try {
        bridge.postMessage("AUTH_CLEAR_TOKENS");
        syncSessionMarker(null);

        // Wait for confirmation
        return await new Promise((resolve) => {
          const handler = (event: CustomEvent<{ type?: string; success?: boolean }>) => {
            const message = event.detail;
            if (message.type === "AUTH_TOKENS_CLEARED") {
              window.removeEventListener("nargold-auth-response", handler as EventListener);
              resolve(message.success ?? false);
            }
          };

          window.addEventListener("nargold-auth-response", handler as EventListener);

          setTimeout(() => {
            window.removeEventListener("nargold-auth-response", handler as EventListener);
            resolve(false);
          }, 5000);
        });
      } catch (error) {
        console.error("[MobileBridge] Failed to clear tokens:", error);
        return false;
      }
    }

    // Fallback to localStorage for web
    try {
      localStorage.removeItem(STORAGE_KEYS.USER_UUID);
      localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      localStorage.removeItem(STORAGE_KEYS.EXPIRES_AT);
      syncSessionMarker(null);
      return true;
    } catch (error) {
      console.error("[MobileBridge] Failed to clear tokens from localStorage:", error);
      return false;
    }
  }

  /**
   * Check if tokens exist and are valid
   */
  async hasValidTokens(): Promise<boolean> {
    const tokens = await this.getTokens();
    if (!tokens) return false;

    // Check expiry if available
    if (tokens.expiresAt != null && tokens.expiresAt !== 0) {
      const buffer = 30 * 1000; // 30 second buffer
      return Date.now() < tokens.expiresAt - buffer;
    }

    return true;
  }
}

// Export singleton instance
export const mobileBridge = new MobileBridgeClient();
