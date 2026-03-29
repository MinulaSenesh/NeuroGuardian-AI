"use client";
import { useEffect, useRef, useCallback } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";

/**
 * Enterprise-grade WebSocket hook for real-time wellness updates.
 * Connects to the Spring Boot STOMP broker and listens for AI prediction broadcasts.
 * Falls back gracefully if the WebSocket connection fails — the existing polling continues to work.
 */
export function useWellnessWebSocket(
  userId: number | string | null | undefined,
  onUpdate: (data: any) => void
) {
  const clientRef = useRef<Client | null>(null);
  const onUpdateRef = useRef(onUpdate);
  onUpdateRef.current = onUpdate;

  const connect = useCallback(() => {
    if (!userId) return;

    const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1";
    // Derive the WS base from the API URL (strip /api/v1)
    const wsBase = API_BASE.replace(/\/api\/v1$/, "");

    const client = new Client({
      webSocketFactory: () => new SockJS(`${wsBase}/ws`),
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      debug: (str) => {
        // Only log in development
        if (process.env.NODE_ENV === "development") {
          console.log("[WS]", str);
        }
      },
      onConnect: () => {
        console.log("[WS] Connected — subscribing to /topic/wellness/" + userId);
        client.subscribe(`/topic/wellness/${userId}`, (message) => {
          try {
            const payload = JSON.parse(message.body);
            console.log("[WS] Real-time wellness update received:", payload);
            onUpdateRef.current(payload);
          } catch (e) {
            console.error("[WS] Failed to parse message:", e);
          }
        });
      },
      onStompError: (frame) => {
        console.warn("[WS] STOMP error:", frame.headers["message"]);
      },
      onWebSocketClose: () => {
        console.log("[WS] Connection closed — will auto-reconnect in 5s");
      },
    });

    client.activate();
    clientRef.current = client;
  }, [userId]);

  useEffect(() => {
    connect();
    return () => {
      if (clientRef.current?.active) {
        clientRef.current.deactivate();
        console.log("[WS] Disconnected cleanly");
      }
    };
  }, [connect]);
}
