"use client";

import { useParams } from "next/navigation";

import withAuth from "~/features/auth/with-auth-hoc";

import EditFeed from "~/views/edit-feed";

type EditFeedPageParams = {
  feedId: string;
};

function EditFeedPage() {
  const { feedId } = useParams<EditFeedPageParams>();
  return <EditFeed feedId={feedId} />;
}

export default withAuth(EditFeedPage);