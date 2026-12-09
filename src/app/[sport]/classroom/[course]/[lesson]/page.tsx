import Link from "next/link";
import { notFound } from "next/navigation";
import { getDict, loc } from "@/lib/i18n";
import { requireSport } from "@/lib/sport";
import { completeLesson } from "../../../actions";
import { Locked } from "@/components/Locked";

function embedUrl(url: string) {
  const yt = url.match(/(?:youtu\.be\/|v=)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return url;
}

export default async function LessonPage({ params }: PageProps<"/[sport]/classroom/[course]/[lesson]">) {
  const { sport: slug, course: courseSlug, lesson: lessonId } = await params;
  const { session } = await requireSport(slug);
  const { supabase, user } = session;
  const { locale, t } = await getDict();
  const { data: lesson } = await supabase.from("lessons")
    .select("*, module:modules(course_id, course:courses(slug,title_en,title_af))").eq("id", lessonId).maybeSingle();
  if (!lesson) notFound();
  const mod = lesson.module as { course_id: string; course: { slug: string } };
  if (mod.course.slug !== courseSlug) notFound();
  const { data: canAccess } = await supabase.rpc("can_access_course", { c: mod.course_id });
  const back = `/${slug}/classroom/${courseSlug}`;
  if (!canAccess && !lesson.is_free_preview) return <Locked t={t} />;

  const { data: done } = await supabase.from("lesson_progress").select("lesson_id")
    .eq("profile_id", user!.id).eq("lesson_id", lessonId).maybeSingle();
  const path = `${back}/${lessonId}`;

  return (
    <article className="max-w-3xl space-y-4">
      <Link href={back}>← {loc(mod.course as Record<string, unknown>, "title", locale)}</Link>
      <h2 className="text-3xl">{loc(lesson, "title", locale)}</h2>
      {lesson.video_url && (
        <div className="aspect-video rounded-xl overflow-hidden bg-black">
          <iframe src={embedUrl(lesson.video_url)} className="w-full h-full" allowFullScreen
            allow="accelerometer; encrypted-media; picture-in-picture" title={loc(lesson, "title", locale)} />
        </div>
      )}
      <div className="whitespace-pre-wrap">{loc(lesson, "body", locale)}</div>
      {lesson.pdf_url && <a href={lesson.pdf_url} className="btn btn-ghost" target="_blank" rel="noreferrer">PDF</a>}
      <form action={completeLesson}>
        <input type="hidden" name="lesson_id" value={lessonId} />
        <input type="hidden" name="path" value={path} />
        <button className="btn" disabled={Boolean(done)}>{done ? `✅ ${t.completed}` : t.markComplete}</button>
      </form>
    </article>
  );
}
