import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { embedUrl, pdfHref } from "@/lib/course-files";
import { PdfUpload } from "@/components/PdfUpload";
import { updateLesson, deleteLesson } from "../../../actions";

export default async function EditLesson({ params }: PageProps<"/admin/courses/[id]/lesson/[lessonId]">) {
  const { id: courseId, lessonId } = await params;
  const session = await getSession();
  if (!session?.user || !session.roles.includes("admin")) redirect("/");
  const db = session.supabase;
  const [{ data: lesson }, { data: modules }] = await Promise.all([
    db.from("lessons").select("*").eq("id", lessonId).maybeSingle(),
    db.from("modules").select("id, title_en").eq("course_id", courseId).order("sort_order"),
  ]);
  if (!lesson) notFound();
  const pdf = await pdfHref(lesson.pdf_url);
  const back = `/admin/courses/${courseId}`;

  return (
    <div className="space-y-6 max-w-3xl">
      <Link href={back}>← Back to course</Link>
      <h1 className="text-3xl">{lesson.title_en}</h1>

      <form action={updateLesson} className="card grid gap-3">
        <input type="hidden" name="id" value={lesson.id} />
        <input type="hidden" name="course_id" value={courseId} />
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="space-y-1"><span className="text-sm">Title (English)</span>
            <input name="title_en" className="input" defaultValue={lesson.title_en} required /></label>
          <label className="space-y-1"><span className="text-sm">Titel (Afrikaans)</span>
            <input name="title_af" className="input" defaultValue={lesson.title_af} /></label>
        </div>
        <label className="space-y-1"><span className="text-sm">Module</span>
          <select name="module_id" className="input" defaultValue={lesson.module_id}>
            {(modules ?? []).map((m) => <option key={m.id} value={m.id}>{m.title_en}</option>)}
          </select></label>
        <label className="space-y-1">
          <span className="text-sm">Video link (YouTube, Vimeo or Google Drive)</span>
          <input name="video_url" type="url" className="input" defaultValue={lesson.video_url ?? ""} placeholder="https://youtu.be/..." />
          <span className="text-xs text-muted">Tip: on YouTube use &quot;Unlisted&quot;; on Google Drive share the file as &quot;Anyone with the link can view&quot;.</span>
        </label>
        <label className="space-y-1"><span className="text-sm">Lesson text (English)</span>
          <textarea name="body_en" rows={8} className="input" defaultValue={lesson.body_en ?? ""} /></label>
        <label className="space-y-1"><span className="text-sm">Lesteks (Afrikaans)</span>
          <textarea name="body_af" rows={8} className="input" defaultValue={lesson.body_af ?? ""} /></label>
        <label className="space-y-1">
          <span className="text-sm">PDF (upload below, or paste a link)</span>
          <input name="pdf_url" className="input" defaultValue={lesson.pdf_url ?? ""} placeholder="https://..." />
        </label>
        <label className="flex items-center gap-2">
          <input type="checkbox" name="is_free_preview" defaultChecked={lesson.is_free_preview} />
          Free preview (any signed-in member can watch this lesson without buying)
        </label>
        <button className="btn justify-self-start">Save lesson</button>
      </form>

      <section className="card space-y-2">
        <h2 className="text-xl">Upload a PDF</h2>
        <p className="text-sm text-muted">Stored privately. Only people who can open this lesson get a download link.</p>
        {pdf && <p><a href={pdf} target="_blank" rel="noreferrer">📄 Current PDF</a></p>}
        <PdfUpload lessonId={lesson.id} />
      </section>

      {lesson.video_url && (
        <section className="space-y-2">
          <h2 className="text-xl">Video preview</h2>
          <div className="aspect-video rounded-xl overflow-hidden bg-black">
            <iframe src={embedUrl(lesson.video_url)} className="w-full h-full" allowFullScreen title="Preview" />
          </div>
        </section>
      )}

      <form action={deleteLesson}>
        <input type="hidden" name="id" value={lesson.id} />
        <input type="hidden" name="course_id" value={courseId} />
        <button className="text-sm text-maroon underline">Delete this lesson</button>
      </form>
    </div>
  );
}
