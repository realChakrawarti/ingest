import { Separator } from "~/shared/ui/separator";

import FeedView from "./feed-view";
import PickView from "./pick-view";

export default function Dashboard() {
  return (
    <div className="flex flex-col gap-3 first:pt-3 last:pb-3">
      <h1 className="px-3 text-2xl tracking-wide">Dashboard</h1>
      <Separator />
      <FeedView />
      <Separator />
      <PickView />
    </div>
  );
}