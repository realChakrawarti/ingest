import PageInformation from "~/widgets/page-information";

type FeedInformationProps = {
  title: string;
  description: string;
  pageviews: number;
};

export default function FeedInformation({
  title,
  description,
  pageviews,
}: FeedInformationProps) {
  return (
    <PageInformation
      count={pageviews}
      description={description}
      title={title}
    />
  );
}