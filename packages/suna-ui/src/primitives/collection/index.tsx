"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactElement,
  type ReactNode,
} from "react";

export interface CollectionItemRecord<T extends HTMLElement = HTMLElement> {
  id: string;
  disabled: boolean;
  textValue?: string;
  ref: Readonly<{ current: T | null }>;
  order: number;
}

export interface CollectionItemInput<T extends HTMLElement = HTMLElement> extends Omit<
  CollectionItemRecord<T>,
  "disabled"
> {
  disabled?: boolean;
}

export interface CollectionStore {
  register<T extends HTMLElement>(item: CollectionItemRecord<T>): () => void;
  subscribe(listener: () => void): () => void;
  getSnapshot(): readonly CollectionItemRecord[];
}

/** Creates an ordered item registry without querying the rendered DOM. */
export function createCollectionStore(): CollectionStore {
  const records = new Map<string, { item: CollectionItemRecord; sequence: number }>();
  const listeners = new Set<() => void>();
  let sequence = 0;
  let snapshot: readonly CollectionItemRecord[] = [];

  function publish(): void {
    snapshot = [...records.values()]
      .sort((left, right) => left.item.order - right.item.order || left.sequence - right.sequence)
      .map(({ item }) => item);
    listeners.forEach((listener) => listener());
  }

  return {
    register<T extends HTMLElement>(item: CollectionItemRecord<T>): () => void {
      if (item.id.length === 0) throw new Error("Collection item IDs must be non-empty.");
      if (!Number.isFinite(item.order)) throw new Error("Collection item order must be finite.");
      if (records.has(item.id)) throw new Error(`Duplicate collection item ID: ${item.id}`);

      const storedItem = item as CollectionItemRecord;
      records.set(item.id, { item: storedItem, sequence: sequence++ });
      publish();

      let registered = true;
      return () => {
        if (!registered) return;
        registered = false;
        if (records.get(item.id)?.item !== storedItem) return;
        records.delete(item.id);
        publish();
      };
    },
    subscribe(listener: () => void): () => void {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnapshot(): readonly CollectionItemRecord[] {
      return snapshot;
    },
  };
}

const CollectionContext = createContext<CollectionStore | null>(null);

export interface CollectionProviderProps {
  children?: ReactNode;
}

/** Provides one isolated registration scope for a composite consumer. */
export function CollectionProvider({ children }: CollectionProviderProps): ReactElement {
  const [store] = useState(createCollectionStore);
  return <CollectionContext.Provider value={store}>{children}</CollectionContext.Provider>;
}

function useStore(): CollectionStore {
  const store = useContext(CollectionContext);
  if (store === null) throw new Error("Collection hooks must be used within CollectionProvider.");
  return store;
}

/** Returns records in explicit render order and updates when registrations change. */
export function useCollectionItems(): readonly CollectionItemRecord[] {
  const store = useStore();
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
}

/** Registers an item for this render order and removes it on unmount or change. */
export function useCollectionItem<T extends HTMLElement>(item: CollectionItemInput<T>): void {
  const store = useStore();
  const { id, disabled = false, textValue, ref, order } = item;

  useEffect(
    () => store.register({ id, disabled, textValue, ref, order }),
    [store, id, disabled, textValue, ref, order],
  );
}
