import { ClubList } from "@/components/ClubList";

export default async function Academies({ params }: PageProps<"/[sport]/academies">) {
  const { sport } = await params;
  return <ClubList slug={sport} kind="academy" />;
}
