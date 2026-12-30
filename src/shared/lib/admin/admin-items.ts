import type { DocumentSnapshot } from "firebase-admin/firestore";

import { Timestamp } from "firebase-admin/firestore";

import { admin } from "~/shared/lib/firebase/admin";
import { refs } from "~/shared/lib/firebase/refs";
import Log from "~/shared/utils/terminal-logger";

import type {
  AdminItem,
  AdminItemType,
  AdminItemUpdatePayload,
} from "~/views/admin/types";

const USER_COLLECTION = { feed: "feeds", pick: "picks" } as const;
const TOP_LEVEL = { feed: refs.feeds, pick: refs.picks } as const;

/** Robustly convert Firestore timestamp-ish values to an ISO string. */
function toISO(value: unknown): string | null {
  if (!value) {
    return null;
  }
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  // Admin SDK also exposes plain { toDate() } objects (e.g. from other SDKs).
  if (
    typeof value === "object" &&
    value !== null &&
    "toDate" in value &&
    typeof (value as { toDate: () => Date }).toDate === "function"
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  if (typeof value === "number") {
    return new Date(value).toISOString();
  }
  return null;
}

/** Extract the owning user's UID from the document's `videoRef` (users/{uid}/...). */
function ownerFromVideoRef(value: unknown): string | null {
  if (
    typeof value === "object" &&
    value !== null &&
    "parent" in value &&
    typeof (value as { parent: unknown }).parent === "object" &&
    (value as { parent: { parent?: { id?: string } | null } }).parent?.parent
      ?.id
  ) {
    return (value as { parent: { parent: { id: string } } }).parent.parent.id;
  }
  return null;
}

function mapSnapshot(
  doc: DocumentSnapshot,
  type: AdminItemType
): AdminItem | null {
  const data = doc.data();
  if (!data) {
    return null;
  }
  const createdAt =
    toISO(data.createdAt) ?? toISO(doc.createTime) ?? new Date(0).toISOString();
  const updatedAt =
    toISO(data?.data?.updatedAt) ??
    toISO(data?.lastUpdatedAt) ??
    toISO(doc.updateTime) ??
    createdAt;

  return {
    createdAt,
    description: String(data.description ?? ""),
    id: doc.id,
    isPublic: Boolean(data.isPublic),
    title: String(data.title ?? ""),
    type,
    updatedAt,
    userId: ownerFromVideoRef(data.videoRef) ?? "unknown",
  };
}

export async function listAdminItems(): Promise<AdminItem[]> {
  const [feedsSnap, picksSnap] = await Promise.all([
    refs.feeds.get(),
    refs.picks.get(),
  ]);

  const items: AdminItem[] = [];
  for (const doc of feedsSnap.docs) {
    const mapped = mapSnapshot(doc, "feed");
    if (mapped) {
      items.push(mapped);
    }
  }
  for (const doc of picksSnap.docs) {
    const mapped = mapSnapshot(doc, "pick");
    if (mapped) {
      items.push(mapped);
    }
  }

  return items.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function updateAdminItem(
  type: AdminItemType,
  id: string,
  payload: AdminItemUpdatePayload
): Promise<boolean> {
  const ref = TOP_LEVEL[type].doc(id);
  const snapshot = await ref.get();
  if (!snapshot.exists) {
    return false;
  }
  await ref.update({
    description: payload.description,
    isPublic: payload.isPublic,
    lastUpdatedAt: new Date(),
    title: payload.title,
  });
  return true;
}

export type DeleteAdminItemResult =
  | { status: "deleted"; warning?: string }
  | { status: "not-found" };

export async function deleteAdminItem(
  type: AdminItemType,
  id: string
): Promise<DeleteAdminItemResult> {
  const topLevelRef = TOP_LEVEL[type].doc(id);
  const snapshot = await topLevelRef.get();
  if (!snapshot.exists) {
    return { status: "not-found" };
  }

  const data = snapshot.data();
  const ownerId = ownerFromVideoRef(data?.videoRef);

  try {
    const batch = admin.db.batch();
    batch.delete(topLevelRef);
    if (ownerId) {
      const userDoc = refs.users
        .doc(ownerId)
        .collection(USER_COLLECTION[type])
        .doc(id);
      batch.delete(userDoc);
    }
    await batch.commit();
  } catch (err) {
    Log.fail(`Failed to delete ${type} ${id}: ${String(err)}`);
    throw err;
  }

  return ownerId
    ? { status: "deleted" }
    : {
        status: "deleted",
        warning:
          "Owner reference missing; deleted only the top-level document.",
      };
}