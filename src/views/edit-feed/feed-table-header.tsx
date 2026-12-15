import { TableHead, TableHeader, TableRow } from "~/shared/ui/table";

type FeedTableHeaderProps = {
  idLabel: string;
  nameLabel: string;
};

export default function FeedTableHeader({
  idLabel,
  nameLabel,
}: FeedTableHeaderProps) {
  return (
    <TableHeader>
      <TableRow>
        <TableHead className="max-w-12.5">SL No</TableHead>
        <TableHead>{nameLabel}</TableHead>
        <TableHead>{idLabel}</TableHead>
        <TableHead />
      </TableRow>
    </TableHeader>
  );
}