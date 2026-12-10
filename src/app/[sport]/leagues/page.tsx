import { ClubList } from "@/components/ClubList";

export default async function Leagues({ params }: PageProps<"/[sport]/leagues">) {
  const { sport } = await params;
  return <ClubList slug={sport} kind="league" />;
}
