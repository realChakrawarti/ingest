import PageInformation from "~/widgets/page-information";

type PickInformationProps = {
  description: string;
  totalVideos: number;
  title: string;
};

export default function PickInformation({
  description,
  totalVideos,
  title,
}: PickInformationProps) {
  return (
    <PageInformation
      count={totalVideos}
      description={description}
      title={title}
    />
  );
}