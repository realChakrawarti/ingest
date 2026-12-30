"use client";

import { useMemo, useState } from "react";

import { useRouter } from "next/navigation";

import type { AdminItem } from "./types";
import { filterAdminItems, parseAdminQuery } from "./admin-search";
import AdminConsoleHeader from "./admin-console-header";
import AdminConsoleResults from "./admin-console-results";
import AdminItemSheet from "./admin-item-sheet";
import AdminSearch from "./admin-search-input";
import { useAdminSession } from "./use-admin-session";
import { useAdminItems } from "./use-admin-items";

const itemKey = (item: Pick<AdminItem, "id" | "type">) =>
  `${item.type}:${item.id}`;

export default function AdminConsole() {
  const router = useRouter();
  const { lock } = useAdminSession();
  const [query, setQuery] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const { items, status, isBusy, refresh, applyUpdate, applyDelete } =
    useAdminItems();

  const parsedQuery = useMemo(() => parseAdminQuery(query), [query]);
  const filteredItems = useMemo(
    () => filterAdminItems(items, parsedQuery),
    [items, parsedQuery]
  );

  const selectedItem = selectedKey
    ? (items.find((item) => itemKey(item) === selectedKey) ?? null)
    : null;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 lg:p-6">
      <AdminConsoleHeader
        isBusy={isBusy}
        onRefresh={() => void refresh()}
        onExit={() => {
          lock();
          router.push("/");
        }}
      />

      <AdminSearch
        value={query}
        onChange={setQuery}
        invalidType={parsedQuery.invalidType}
        resultCount={status === "ready" ? filteredItems.length : 0}
      />

      <AdminConsoleResults
        status={status}
        itemCount={items.length}
        filteredItems={filteredItems}
        query={query}
        selectedId={selectedItem?.id ?? null}
        onRetry={() => void refresh()}
        onClearQuery={() => setQuery("")}
        onSelect={(item) => setSelectedKey(itemKey(item))}
      />

      <AdminItemSheet
        item={selectedItem}
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedKey(null);
          }
        }}
        onUpdated={(id, type, patch) => applyUpdate(id, type, patch)}
        onDeleted={(id, type) => {
          applyDelete(id, type);
          setSelectedKey(null);
        }}
      />
    </div>
  );
}
