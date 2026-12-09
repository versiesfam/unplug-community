"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, createServiceClient } from "@/lib/supabase/server";
import { PDF_BUCKET } from "@/lib/course-files";

async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: ok } = await supabase.rpc("has_role", { r: "admin" });
  if (!ok) redirect("/");
  return supabase;
}

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const opt = (f: FormData, k: string) => str(f, k) || null;
const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function done(courseId?: string) {
  revalidatePath("/admin/courses", "layout");
  revalidatePath("/", "layout");
  if (courseId) redirect(`/admin/courses/${courseId}`);
}

/* ---------- courses ---------- */

export async function createCourse(f: FormData) {
  const db = await requireAdmin();
  const title = str(f, "title_en");
  const { data, error } = await db.from("courses").insert({
    title_en: title,
    title_af: str(f, "title_af") || title,
    slug: `${slugify(title)}-${Math.random().toString(36).slice(2, 6)}`,
    sport_id: opt(f, "sport_id"),
    sort_order: 50,
  }).select("id").single();
  if (error) throw new Error(error.message);
  done(data.id);
}

export async function updateCourse(f: FormData) {
  const db = await requireAdmin();
  const id = str(f, "id");
  const slug = slugify(str(f, "slug"));
  const { error } = await db.from("courses").update({
    title_en: str(f, "title_en"),
    title_af: str(f, "title_af") || str(f, "title_en"),
    summary_en: opt(f, "summary_en"),
    summary_af: opt(f, "summary_af"),
    sport_id: opt(f, "sport_id"),
    product_id: opt(f, "product_id"),
    is_published: f.get("is_published") === "on",
    ...(slug ? { slug } : {}),
  }).eq("id", id);
  if (error) throw new Error(error.message);
  done(id);
}

export async function deleteCourse(f: FormData) {
  const db = await requireAdmin();
  if (str(f, "confirm") !== "DELETE") throw new Error("Type DELETE to confirm");
  await db.from("courses").delete().eq("id", str(f, "id"));
  revalidatePath("/", "layout");
  redirect("/admin/courses");
}

/* ---------- modules ---------- */

export async function addModule(f: FormData) {
  const db = await requireAdmin();
  const courseId = str(f, "course_id");
  const title = str(f, "title_en");
  const { count } = await db.from("modules").select("id", { count: "exact", head: true }).eq("course_id", courseId);
  await db.from("modules").insert({
    course_id: courseId, title_en: title, title_af: str(f, "title_af") || title, sort_order: (count ?? 0) + 1,
  });
  done(courseId);
}

export async function updateModule(f: FormData) {
  const db = await requireAdmin();
  await db.from("modules").update({
    title_en: str(f, "title_en"), title_af: str(f, "title_af") || str(f, "title_en"),
  }).eq("id", str(f, "id"));
  done(str(f, "course_id"));
}

export async function deleteModule(f: FormData) {
  const db = await requireAdmin();
  await db.from("modules").delete().eq("id", str(f, "id"));
  done(str(f, "course_id"));
}

/* ---------- lessons ---------- */

export async function addLesson(f: FormData) {
  const db = await requireAdmin();
  const moduleId = str(f, "module_id");
  const title = str(f, "title_en");
  const { count } = await db.from("lessons").select("id", { count: "exact", head: true }).eq("module_id", moduleId);
  const { data, error } = await db.from("lessons").insert({
    module_id: moduleId, title_en: title, title_af: title, sort_order: (count ?? 0) + 1,
  }).select("id").single();
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect(`/admin/courses/${str(f, "course_id")}/lesson/${data.id}`);
}

export async function updateLesson(f: FormData) {
  const db = await requireAdmin();
  const { error } = await db.from("lessons").update({
    title_en: str(f, "title_en"),
    title_af: str(f, "title_af") || str(f, "title_en"),
    body_en: opt(f, "body_en"),
    body_af: opt(f, "body_af"),
    video_url: opt(f, "video_url"),
    pdf_url: opt(f, "pdf_url"),
    is_free_preview: f.get("is_free_preview") === "on",
    module_id: str(f, "module_id"),
  }).eq("id", str(f, "id"));
  if (error) throw new Error(error.message);
  done(str(f, "course_id"));
}

export async function deleteLesson(f: FormData) {
  const db = await requireAdmin();
  await db.from("lessons").delete().eq("id", str(f, "id"));
  done(str(f, "course_id"));
}

/* ---------- ordering ---------- */

export async function move(f: FormData) {
  const db = await requireAdmin();
  const table = str(f, "table") === "lessons" ? "lessons" : "modules";
  const parentCol = table === "lessons" ? "module_id" : "course_id";
  const id = str(f, "id");
  const { data: row } = await db.from(table).select(parentCol).eq("id", id).single();
  if (!row) return;
  const parent = (row as Record<string, string>)[parentCol];
  const { data: rows } = await db.from(table).select("id").eq(parentCol, parent).order("sort_order").order("id");
  const ids = (rows ?? []).map((r) => r.id as string);
  const i = ids.indexOf(id);
  const j = str(f, "dir") === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= ids.length) return done(str(f, "course_id"));
  [ids[i], ids[j]] = [ids[j], ids[i]];
  await Promise.all(ids.map((rid, n) => db.from(table).update({ sort_order: n + 1 }).eq("id", rid)));
  done(str(f, "course_id"));
}

/* ---------- PDF uploads (private storage, signed upload URL) ---------- */

export async function createPdfUpload(lessonId: string, fileName: string) {
  await requireAdmin();
  const storage = createServiceClient().storage;
  const { data: bucket } = await storage.getBucket(PDF_BUCKET);
  if (!bucket) {
    const { error } = await storage.createBucket(PDF_BUCKET, { public: false, allowedMimeTypes: ["application/pdf"] });
    if (error && !/exists/i.test(error.message)) throw new Error(error.message);
  }
  const safe = fileName.replace(/[^\w.-]+/g, "_").slice(-80);
  const path = `lessons/${lessonId}/${Date.now()}-${safe}`;
  const { data, error } = await storage.from(PDF_BUCKET).createSignedUploadUrl(path);
  if (error) throw new Error(error.message);
  return { path, token: data.token };
}

export async function attachPdf(lessonId: string, path: string) {
  const db = await requireAdmin();
  await db.from("lessons").update({ pdf_url: `storage:${path}` }).eq("id", lessonId);
  revalidatePath("/", "layout");
}
