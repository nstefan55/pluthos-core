// SPDX-License-Identifier: AGPL-3.0-only
import { SyncEngine, uuidV7, type ViewRow } from "@pluthos/domain";
import { getRandomBytes } from "expo-crypto";
import { useNetworkState } from "expo-network";
import { createContext, type ReactNode, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { AppState } from "react-native";
import { openDeviceStore } from "./device-store";
import { SyncHttpError, syncTransport } from "./transport";

export type SyncStatus = "starting" | "syncing" | "synced" | "offline" | "error";

interface SyncContextValue {
  /** Null while signed out or while the device store opens. */
  engine: SyncEngine | null;
  status: SyncStatus;
  lastSyncedAt: Date | null;
}

const SyncContext = createContext<SyncContextValue>({ engine: null, status: "starting", lastSyncedAt: null });

/** New rows get their UUIDv7 here, on the device, so they can be made offline (decision 2026-11-29). */
const newId = () => uuidV7((count) => getRandomBytes(count));

/** A sync every few minutes while the app is open, besides the ones below. */
const SYNC_EVERY_MS = 5 * 60 * 1000;
/** Local writes are sent this long after the last one, so a burst of edits goes in one push. */
const AFTER_WRITE_MS = 1000;

async function openEngine(userId: string | null): Promise<SyncEngine | null> {
  const store = await openDeviceStore();
  // Signed out, or the store holds another user's data: it must not stay on the device.
  if (!userId || (await store.owner()) !== userId) await store.clear();
  if (!userId) return null;
  await store.setOwner(userId);
  return SyncEngine.open(store, syncTransport, newId);
}

interface SyncProviderProps {
  /** The signed-in user, or null while signed out or while the session is unknown. */
  userId: string | null;
  /** True only when the server has said nobody is signed in; an unreachable server is not that. */
  signedOut: boolean;
  children: ReactNode;
}

/**
 * Keeps the device's copy in step with the server for the signed-in user: on start, when the
 * device comes back online, when the app returns to the foreground, shortly after a local write,
 * and every few minutes. Signing out closes the engine and clears the device store; a session
 * that can't be checked (offline, server error) leaves the store as it is.
 */
export function SyncProvider({ userId, signedOut, children }: SyncProviderProps) {
  const [opened, setOpened] = useState<{ userId: string; engine: SyncEngine } | null>(null);
  const [status, setStatus] = useState<SyncStatus>("starting");
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const network = useNetworkState();
  const online = network.isConnected !== false && network.isInternetReachable !== false;
  const engine = opened && opened.userId === userId ? opened.engine : null;

  useEffect(() => {
    // Unknown session: neither open the store for anyone nor clear it.
    if (!userId && !signedOut) return;
    let current: SyncEngine | null = null;
    let cancelled = false;
    openEngine(userId).then(
      (engine) => {
        current = engine;
        if (cancelled) engine?.close();
        else if (engine && userId) setOpened({ userId, engine });
      },
      () => !cancelled && setStatus("error"),
    );
    return () => {
      cancelled = true;
      current?.close();
    };
  }, [userId, signedOut]);

  useEffect(() => {
    if (!engine || !online) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const run = () => {
      setStatus("syncing");
      engine.sync().then(
        () => {
          setStatus("synced");
          setLastSyncedAt(new Date());
        },
        (error: unknown) => setStatus(error instanceof SyncHttpError ? "error" : "offline"),
      );
    };
    const unsubscribe = engine.subscribe((change) => {
      if (change !== "local") return;
      clearTimeout(timer);
      timer = setTimeout(run, AFTER_WRITE_MS);
    });
    const interval = setInterval(run, SYNC_EVERY_MS);
    const foreground = AppState.addEventListener("change", (state) => state === "active" && run());
    run();
    return () => {
      unsubscribe();
      clearTimeout(timer);
      clearInterval(interval);
      foreground.remove();
    };
  }, [engine, online]);

  return (
    <SyncContext.Provider value={{ engine, status: online ? status : "offline", lastSyncedAt }}>{children}</SyncContext.Provider>
  );
}

export function useSync(): SyncContextValue {
  return useContext(SyncContext);
}

const NO_ROWS: ViewRow[] = [];

/** The rows of one entity as the app shows them (local changes included), kept up to date. */
export function useSyncedRows(entity: string): ViewRow[] {
  const { engine } = useSync();
  return useSyncExternalStore(
    (onChange) => (engine ? engine.subscribe(onChange) : () => {}),
    () => (engine ? engine.rows(entity) : NO_ROWS),
  );
}
