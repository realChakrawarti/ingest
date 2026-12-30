export type AdminItemType = "feed" | "pick";

export type AdminItem = {
  id: string;
  type: AdminItemType;
  userId: string;
  title: string;
  description: string;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminItemUpdatePayload = {
  title: string;
  description: string;
  isPublic: boolean;
};
