"use client";
import { useState, useEffect, useCallback } from "react";
import { NativeBiometric } from "capacitor-native-biometric";
import { Capacitor } from "@capacitor/core";
import { useAuthStore } from "@/store/authStore";

/**
 * Enterprise Biometric Auth Hook.
 * Handles Fingerprint/FaceID login via Capacitor plugin
 * with graceful web fallbacks or hiding when unavailable.
 */
export function useBiometricAuth() {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [isNative, setIsNative] = useState(false);
  const { token, setToken } = useAuthStore();

  useEffect(() => {
    const checkAvailability = async () => {
      const native = Capacitor.isNativePlatform();
      setIsNative(native);

      if (native) {
        try {
          // Extra safety check for plugin registration
          if (NativeBiometric && typeof NativeBiometric.isAvailable === "function") {
            const result = await NativeBiometric.isAvailable();
            setIsAvailable(result.isAvailable);
          } else {
            console.warn("NativeBiometric plugin not found or not synced.");
            setIsAvailable(false);
          }
          
          // Check if user has toggled it on in our app settings
          const enrolled = localStorage.getItem("ng_biometric_enrolled") === "true";
          setIsEnrolled(enrolled);
        } catch (e) {
          setIsAvailable(false);
        }
      } else {
        setIsAvailable(false);
      }
    };

    checkAvailability();
  }, []);

  const enroll = useCallback(async (enable: boolean) => {
    if (!isAvailable) return false;

    if (enable) {
      try {
        // Verify current identity before enrolling
        await NativeBiometric.verifyIdentity({
          reason: "Confirm your identity to enable biometric login",
          title: "Biometric Enrollment"
        });

        localStorage.setItem("ng_biometric_enrolled", "true");
        // Store current JWT securely for biometric re-auth
        localStorage.setItem("ng_biometric_token", token || "");
        setIsEnrolled(true);
        return true;
      } catch (e) {
        console.error("Biometric enrollment failed", e);
        return false;
      }
    } else {
      localStorage.removeItem("ng_biometric_enrolled");
      localStorage.removeItem("ng_biometric_token");
      setIsEnrolled(false);
      return true;
    }
  }, [isAvailable, token]);

  const authenticate = useCallback(async () => {
    if (!isAvailable || !isEnrolled) return false;

    try {
      await NativeBiometric.verifyIdentity({
        reason: "Unlock NeuroGuardian",
        title: "Security"
      });

      const storedToken = localStorage.getItem("ng_biometric_token");
      if (storedToken) {
        setToken(storedToken);
        return true;
      }
    } catch (e) {
      console.error("Biometric auth failed", e);
    }
    return false;
  }, [isAvailable, isEnrolled, setToken]);

  return {
    isAvailable,
    isEnrolled,
    isNative,
    enroll,
    authenticate
  };
}
