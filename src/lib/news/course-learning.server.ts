import { brandNotificationTitle, brandNotificationBody } from "./ledgerlinepress-branding";
/**
 * Course learning: notes, timed exams, certificates.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

function certCode() {
  const a = Date.now().toString(36).toUpperCase();
  const b = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `LL-${a}-${b}`;
}

async function getCourseBySlug(slug: string) {
  return q1(`select * from courses where slug = $1 and published = true`, [slug]);
}

async function getEnrollment(courseId: string, userId: string) {
  return q1(
    `select * from course_enrollments where course_id = $1 and user_id = $2`,
    [courseId, userId],
  );
}

async function ensureEnrollment(courseId: string, userId: string, course: any) {
  let en = await getEnrollment(courseId, userId);
  if (en) return en;
  const free =
    !course.price_cents ||
    course.price_cents <= 0 ||
    course.access_mode === "study_first";
  const id = crypto.randomUUID();
  await q(
    `insert into course_enrollments (id, course_id, user_id, paid_cents, status, access_granted)
     values ($1,$2,$3,0,'active',$4)
     on conflict (course_id, user_id) do nothing`,
    [id, courseId, userId, free],
  );
  return getEnrollment(courseId, userId);
}

function canAccessNotes(course: any, enrollment: any | null, userId: string | null) {
  if (!userId) return false;
  if (!course.price_cents || course.price_cents <= 0) return true;
  if (course.access_mode === "study_first") return true;
  // pay_first
  return !!(enrollment && (enrollment.access_granted || enrollment.paid_cents > 0));
}

function canTakeExam(course: any, enrollment: any | null) {
  if (!enrollment) return false;
  if (course.access_mode === "pay_first") {
    return !!(enrollment.access_granted || enrollment.paid_cents > 0);
  }
  // study_first: allow exam; cert may still need payment depending on admin — we require enrollment row
  return true;
}

// ─── Public / learner ───────────────────────────────────────────────────────

export const getCourseLearningFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { slug: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id || null;
    const course = await getCourseBySlug(data.slug);
    if (!course) return { course: null };

    const notes = await q(
      `select id, title, sort_order, estimated_minutes, published
       from course_notes where course_id = $1 and published = true order by sort_order, created_at`,
      [course.id],
    );
    const exams = await q(
      `select id, title, description, time_minutes, pass_percent, published
       from course_exams where course_id = $1 and published = true order by sort_order`,
      [course.id],
    );

    let enrollment = null;
    let completedNoteIds: string[] = [];
    let certificate = null;
    let attempts: any[] = [];

    if (userId) {
      enrollment = await ensureEnrollment(course.id, userId, course);
      const prog = await q(
        `select note_id from course_note_progress where course_id = $1 and user_id = $2`,
        [course.id, userId],
      );
      completedNoteIds = prog.map((p: any) => p.note_id);
      certificate = await q1(
        `select * from course_certificates where course_id = $1 and user_id = $2`,
        [course.id, userId],
      );
      attempts = await q(
        `select id, exam_id, score_percent, passed, status, submitted_at, started_at, ends_at
         from course_exam_attempts where course_id = $1 and user_id = $2
         order by started_at desc limit 20`,
        [course.id, userId],
      );
    }

    const notesDone =
      notes.length === 0 || notes.every((n: any) => completedNoteIds.includes(n.id));
    const accessNotes = canAccessNotes(course, enrollment, userId);
    const accessExam = userId ? canTakeExam(course, enrollment) : false;

    const branding = await q1(
      `select certificate_issuer_name, certificate_stamp_text, certificate_stamp_url, certificate_footer
       from site_settings limit 1`,
    );

    return {
      course,
      notes,
      exams,
      enrollment,
      completedNoteIds,
      notesDone,
      accessNotes,
      accessExam,
      certificate,
      attempts,
      branding: branding || {
        certificate_issuer_name: "Ledgerline",
        certificate_stamp_text: "Ledgerline Press",
        certificate_stamp_url: "",
        certificate_footer: "",
      },
      userId,
    };
  });

/** Unauthenticated course shell (for CTA before login) */
export const getCourseLearningPublicFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const course = await getCourseBySlug(data.slug);
    if (!course) return { course: null, notesCount: 0, examsCount: 0 };
    const notesCount = (
      await q1(
        `select count(*)::int as c from course_notes where course_id = $1 and published = true`,
        [course.id],
      )
    )?.c;
    const examsCount = (
      await q1(
        `select count(*)::int as c from course_exams where course_id = $1 and published = true`,
        [course.id],
      )
    )?.c;
    return { course, notesCount: notesCount || 0, examsCount: examsCount || 0 };
  });

export const getCourseNoteFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { noteId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const note = await q1(`select * from course_notes where id = $1 and published = true`, [
      data.noteId,
    ]);
    if (!note) throw new Error("Note not found");
    const course = await q1(`select * from courses where id = $1`, [note.course_id]);
    if (!course) throw new Error("Course not found");
    const enrollment = await ensureEnrollment(course.id, userId, course);
    if (!canAccessNotes(course, enrollment, userId)) {
      throw new Error("Payment required before reading notes (pay first mode).");
    }
    return { note, course };
  });

export const markNoteCompleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { noteId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const note = await q1(`select * from course_notes where id = $1`, [data.noteId]);
    if (!note) throw new Error("Note not found");
    await q(
      `insert into course_note_progress (id, note_id, course_id, user_id)
       values ($1,$2,$3,$4) on conflict (note_id, user_id) do nothing`,
      [crypto.randomUUID(), note.id, note.course_id, userId],
    );
    // Update enrollment notes_completed if all done
    const total = await q1(
      `select count(*)::int as c from course_notes where course_id = $1 and published = true`,
      [note.course_id],
    );
    const done = await q1(
      `select count(*)::int as c from course_note_progress where course_id = $1 and user_id = $2`,
      [note.course_id, userId],
    );
    if (total && done && done.c >= total.c) {
      await q(
        `update course_enrollments set notes_completed = true where course_id = $1 and user_id = $2`,
        [note.course_id, userId],
      );
    }
    return { ok: true };
  });

export const startExamFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { examId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const exam = await q1(`select * from course_exams where id = $1 and published = true`, [
      data.examId,
    ]);
    if (!exam) throw new Error("Exam not found");
    const course = await q1(`select * from courses where id = $1`, [exam.course_id]);
    if (!course) throw new Error("Course not found");
    const enrollment = await ensureEnrollment(course.id, userId, course);
    if (!canTakeExam(course, enrollment)) {
      throw new Error("Complete payment before taking the exam.");
    }
    if (course.require_all_notes) {
      const total = await q1(
        `select count(*)::int as c from course_notes where course_id = $1 and published = true`,
        [course.id],
      );
      const done = await q1(
        `select count(*)::int as c from course_note_progress where course_id = $1 and user_id = $2`,
        [course.id, userId],
      );
      if (total && total.c > 0 && (!done || done.c < total.c)) {
        throw new Error("Complete all course notes before the exam.");
      }
    }
    // Cancel any open attempt
    await q(
      `update course_exam_attempts set status = 'expired'
       where exam_id = $1 and user_id = $2 and status = 'in_progress'`,
      [exam.id, userId],
    );
    const mins = exam.time_minutes || course.exam_time_minutes || 30;
    const prev = await q1(
      `select count(*)::int as c from course_exam_attempts where exam_id = $1 and user_id = $2`,
      [exam.id, userId],
    );
    const attemptNumber = (prev?.c || 0) + 1;
    const maxA = exam.max_attempts || 0;
    if (maxA > 0 && attemptNumber > maxA) {
      throw new Error(`Maximum attempts (${maxA}) reached for this exam.`);
    }
    const shuffle =
      exam.shuffle_on_redo !== false &&
      (course.exam_shuffle_on_redo !== false) &&
      attemptNumber > 1;
    // pickQuestionSet is defined later in file — inline shuffle here for safety
    let questions = await q(
      `select id, prompt, choices_json, points, sort_order, correct_index
       from course_exam_questions where exam_id = $1 order by sort_order`,
      [exam.id],
    );
    try {
      const bank = await q(
        `select id, prompt, choices_json, points, correct_index from course_exam_question_bank
         where course_id = $1 and active = true`,
        [course.id],
      );
      const seen = new Set(questions.map((x: any) => x.prompt));
      for (const b of bank || []) {
        if (!seen.has(b.prompt)) {
          questions.push({ ...b, sort_order: 999 });
          seen.add(b.prompt);
        }
      }
    } catch { /* bank optional */ }
    if (shuffle && questions.length > 1) {
      for (let i = questions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [questions[i], questions[j]] = [questions[j], questions[i]];
      }
      // Also shuffle choices per question for redo
      questions = questions.map((qu: any) => {
        let choices = JSON.parse(qu.choices_json || "[]");
        const correct = choices[qu.correct_index];
        for (let i = choices.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [choices[i], choices[j]] = [choices[j], choices[i]];
        }
        const newIdx = Math.max(0, choices.indexOf(correct));
        return { ...qu, choices_json: JSON.stringify(choices), correct_index: newIdx };
      });
    }
    const id = crypto.randomUUID();
    const qids = questions.map((qu: any) => qu.id);
    await q(
      `insert into course_exam_attempts
       (id, exam_id, course_id, user_id, ends_at, status, attempt_number, question_set_json, marking_status)
       values ($1,$2,$3,$4, now() + ($5 || ' minutes')::interval, 'in_progress', $6, $7, 'none')`,
      [id, exam.id, course.id, userId, String(mins), attemptNumber, JSON.stringify(qids)],
    );
    const safe = questions.map((qu: any) => ({
      id: qu.id,
      prompt: qu.prompt,
      choices: JSON.parse(qu.choices_json || "[]"),
      points: qu.points,
    }));
    const attempt = await q1(`select * from course_exam_attempts where id = $1`, [id]);
    return {
      attemptId: id,
      endsAt: attempt?.ends_at,
      timeMinutes: mins,
      passPercent: exam.pass_percent || course.pass_percent || 70,
      questions: safe,
      attemptNumber,
      shuffled: shuffle,
      markingMode: exam.marking_mode || course.exam_marking_mode || "auto",
    };
  });

export const submitExamFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { attemptId: string; answers: Record<string, number> }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const attempt = await q1(`select * from course_exam_attempts where id = $1 and user_id = $2`, [
      data.attemptId,
      userId,
    ]);
    if (!attempt) throw new Error("Attempt not found");
    if (attempt.status !== "in_progress") throw new Error("Attempt already closed");

    const now = Date.now();
    const ends = new Date(attempt.ends_at).getTime();
    const expired = now > ends + 5000; // 5s grace

    const questions = await q(`select * from course_exam_questions where exam_id = $1`, [
      attempt.exam_id,
    ]);
    let earned = 0;
    let total = 0;
    for (const qu of questions) {
      const pts = Number(qu.points) || 1;
      total += pts;
      const ans = data.answers?.[qu.id];
      if (ans !== undefined && Number(ans) === Number(qu.correct_index)) {
        earned += pts;
      }
    }
    const percent = total > 0 ? Math.round((earned / total) * 10000) / 100 : 0;
    const exam = await q1(`select * from course_exams where id = $1`, [attempt.exam_id]);
    const course = await q1(`select * from courses where id = $1`, [attempt.course_id]);
    const passAt = exam?.pass_percent || course?.pass_percent || 70;
    const passed = !expired && percent >= passAt;

    await q(
      `update course_exam_attempts set
        submitted_at = now(),
        answers_json = $2,
        score_percent = $3,
        passed = $4,
        status = $5
       where id = $1`,
      [
        attempt.id,
        JSON.stringify(data.answers || {}),
        percent,
        passed,
        expired ? "expired" : "submitted",
      ],
    );

    const markingMode = exam?.marking_mode || course?.exam_marking_mode || "auto";
    const courseSlug = course?.slug || "";
    const learnHref = courseSlug ? `/courses/${courseSlug}/learn` : "/courses";

    if (markingMode === "examiner" && !expired) {
      await q(
        `update course_exam_attempts set
          submitted_at = now(),
          answers_json = $2,
          score_percent = null,
          passed = false,
          status = 'submitted',
          marking_status = 'pending_review'
         where id = $1`,
        [attempt.id, JSON.stringify(data.answers || {})],
      );
      await notify(
        userId,
        "exam",
        "Exam submitted for review",
        `Your answers for "${course?.title || "the exam"}" were sent to the examiner. You will get a notification when marked.`,
        learnHref,
      );
      return {
        scorePercent: null,
        passPercent: passAt,
        passed: false,
        expired: false,
        pendingReview: true,
        message: "Submitted for examiner review. You will be notified when marked.",
      };
    }

    if (passed) {
      await q(
        `update course_enrollments set exam_passed = true where course_id = $1 and user_id = $2`,
        [attempt.course_id, userId],
      );
      await notify(
        userId,
        "success",
        "Exam passed",
        `You passed "${course?.title || "the exam"}" with ${percent}%. You can request your certificate from the learning path.`,
        learnHref,
      );
    } else {
      await notify(
        userId,
        "fail",
        "Exam not passed",
        expired
          ? `Time ran out on "${course?.title || "the exam"}". You can redo with a new set of questions.`
          : `You scored ${percent}% (need ${passAt}%) on "${course?.title || "the exam"}". You can try again — new questions may be set.`,
        learnHref,
      );
    }

    return {
      scorePercent: percent,
      passPercent: passAt,
      passed,
      expired,
      pendingReview: false,
      message: expired
        ? "Time expired. You can redo the exam."
        : passed
          ? "Congratulations — you passed."
          : `Score ${percent}%. Required ${passAt}%. You can redo with different questions.`,
      canRedo: !passed,
    };
  });

export const issueCertificateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const course = await q1(`select * from courses where id = $1`, [data.courseId]);
    if (!course) throw new Error("Course not found");
    if (!course.certificate_enabled) throw new Error("Certificates disabled for this course.");

    const enrollment = await getEnrollment(course.id, userId);
    if (!enrollment) throw new Error("Enroll first.");

    // Pay first: must have paid for cert
    if (course.price_cents > 0 && course.access_mode === "pay_first") {
      if (!(enrollment.access_granted || enrollment.paid_cents > 0)) {
        throw new Error("Payment required before certificate.");
      }
    }
    // study_first with price: still require payment before cert
    if (course.price_cents > 0 && course.access_mode === "study_first") {
      if (!(enrollment.access_granted || enrollment.paid_cents > 0)) {
        throw new Error("Complete payment to unlock your certificate.");
      }
    }

    if (course.require_all_notes) {
      const total = await q1(
        `select count(*)::int as c from course_notes where course_id = $1 and published = true`,
        [course.id],
      );
      const done = await q1(
        `select count(*)::int as c from course_note_progress where course_id = $1 and user_id = $2`,
        [course.id, userId],
      );
      if (total && total.c > 0 && (!done || done.c < total.c)) {
        throw new Error("Complete all notes first.");
      }
    }

    if (course.require_exam) {
      const best = await q1(
        `select * from course_exam_attempts
         where course_id = $1 and user_id = $2 and passed = true
         order by score_percent desc limit 1`,
        [course.id, userId],
      );
      if (!best) throw new Error("Pass the exam before requesting a certificate.");
    }

    const existing = await q1(
      `select * from course_certificates where course_id = $1 and user_id = $2`,
      [course.id, userId],
    );
    if (existing) return { certificate: existing };

    const profile = await q1(
      `select display_name, handle from profiles where user_id = $1 limit 1`,
      [userId],
    );
    const branding = await q1(
      `select certificate_issuer_name, certificate_stamp_text from site_settings limit 1`,
    );
    const best = await q1(
      `select id, score_percent from course_exam_attempts
       where course_id = $1 and user_id = $2 and passed = true
       order by score_percent desc limit 1`,
      [course.id, userId],
    );

    const id = crypto.randomUUID();
    const code = certCode();
    await q(
      `insert into course_certificates
       (id, course_id, user_id, exam_attempt_id, certificate_code, recipient_name, course_title,
        score_percent, issuer_name, stamp_text)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [
        id,
        course.id,
        userId,
        best?.id || "",
        code,
        profile?.display_name || profile?.handle || "Learner",
        course.title,
        best?.score_percent || 0,
        branding?.certificate_issuer_name || "Ledgerline",
        branding?.certificate_stamp_text || "Ledgerline Press",
      ],
    );
    await q(
      `update course_enrollments set certificate_id = $3 where course_id = $1 and user_id = $2`,
      [course.id, userId, id],
    );
    const certificate = await q1(`select * from course_certificates where id = $1`, [id]);
    return { certificate };
  });

export const getCertificateFn = createServerFn({ method: "GET" })
  .validator((d: { code: string }) => d)
  .handler(async ({ data }) => {
    const certificate = await q1(
      `select * from course_certificates where certificate_code = $1`,
      [data.code],
    );
    const branding = await q1(
      `select certificate_issuer_name, certificate_stamp_text, certificate_stamp_url, certificate_footer
       from site_settings limit 1`,
    );
    return { certificate, branding };
  });

export const markCoursePaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string; paymentRef?: string; method?: string; paidCents?: number }) => d)
  .handler(async ({ data, context }) => {
    // Called after successful payment webhook or admin grant; also allows manual mark for testing
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const course = await q1(`select * from courses where id = $1`, [data.courseId]);
    if (!course) throw new Error("Course not found");
    await ensureEnrollment(course.id, userId, course);
    await q(
      `update course_enrollments set
        access_granted = true,
        paid_cents = coalesce($3, paid_cents),
        payment_method = coalesce($4, payment_method),
        payment_ref = coalesce($5, payment_ref),
        status = 'active'
       where course_id = $1 and user_id = $2`,
      [
        course.id,
        userId,
        data.paidCents ?? course.price_cents,
        data.method || "",
        data.paymentRef || "",
      ],
    );
    return { ok: true };
  });


export const getExamAttemptFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((d: { attemptId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const attempt = await q1(
      `select * from course_exam_attempts where id = $1 and user_id = $2`,
      [data.attemptId, userId],
    );
    if (!attempt) throw new Error("Attempt not found");
    const exam = await q1(`select * from course_exams where id = $1`, [attempt.exam_id]);
    const questions = await q(
      `select id, prompt, choices_json, points from course_exam_questions where exam_id = $1 order by sort_order`,
      [attempt.exam_id],
    );
    return {
      attempt,
      exam,
      questions: questions.map((qu: any) => ({
        id: qu.id,
        prompt: qu.prompt,
        choices: JSON.parse(qu.choices_json || "[]"),
        points: qu.points,
      })),
    };
  });

// ─── Admin ──────────────────────────────────────────────────────────────────

export const adminSaveCourseNoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    courseId: string;
    title: string;
    bodyMd?: string;
    sortOrder?: number;
    estimatedMinutes?: number;
    published?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const id = data.id || crypto.randomUUID();
    if (data.id) {
      await q(
        `update course_notes set title=$2, body_md=$3, sort_order=$4, estimated_minutes=$5,
         published=$6, updated_at=now() where id=$1`,
        [
          data.id,
          data.title,
          data.bodyMd || "",
          data.sortOrder ?? 100,
          data.estimatedMinutes ?? 5,
          data.published !== false,
        ],
      );
    } else {
      await q(
        `insert into course_notes (id, course_id, title, body_md, sort_order, estimated_minutes, published)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [
          id,
          data.courseId,
          data.title,
          data.bodyMd || "",
          data.sortOrder ?? 100,
          data.estimatedMinutes ?? 5,
          data.published !== false,
        ],
      );
    }
    return { ok: true, id };
  });

export const adminSaveExamFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    courseId: string;
    title?: string;
    description?: string;
    timeMinutes?: number;
    passPercent?: number;
    published?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const id = data.id || crypto.randomUUID();
    if (data.id) {
      await q(
        `update course_exams set title=$2, description=$3, time_minutes=$4, pass_percent=$5, published=$6
         where id=$1`,
        [
          data.id,
          data.title || "Final exam",
          data.description || "",
          data.timeMinutes ?? 30,
          data.passPercent ?? 70,
          data.published !== false,
        ],
      );
    } else {
      await q(
        `insert into course_exams (id, course_id, title, description, time_minutes, pass_percent, published)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [
          id,
          data.courseId,
          data.title || "Final exam",
          data.description || "",
          data.timeMinutes ?? 30,
          data.passPercent ?? 70,
          data.published !== false,
        ],
      );
    }
    return { ok: true, id };
  });

export const adminSaveExamQuestionFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    examId: string;
    prompt: string;
    choices: string[];
    correctIndex: number;
    points?: number;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data }) => {
    const id = data.id || crypto.randomUUID();
    if (data.id) {
      await q(
        `update course_exam_questions set prompt=$2, choices_json=$3, correct_index=$4, points=$5, sort_order=$6
         where id=$1`,
        [
          data.id,
          data.prompt,
          JSON.stringify(data.choices || []),
          data.correctIndex,
          data.points ?? 1,
          data.sortOrder ?? 100,
        ],
      );
    } else {
      await q(
        `insert into course_exam_questions (id, exam_id, prompt, choices_json, correct_index, points, sort_order)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [
          id,
          data.examId,
          data.prompt,
          JSON.stringify(data.choices || []),
          data.correctIndex,
          data.points ?? 1,
          data.sortOrder ?? 100,
        ],
      );
    }
    return { ok: true, id };
  });

/** Generate a simple exam from note titles (system-set exam) */
export const adminGenerateExamFromNotesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string; timeMinutes?: number; passPercent?: number }) => d)
  .handler(async ({ data }) => {
    const notes = await q(
      `select title from course_notes where course_id = $1 and published = true order by sort_order`,
      [data.courseId],
    );
    if (!notes.length) throw new Error("Add course notes first so the system can generate questions.");
    const examId = crypto.randomUUID();
    await q(
      `insert into course_exams (id, course_id, title, description, time_minutes, pass_percent, is_system_generated, published)
       values ($1,$2,$3,$4,$5,$6,true,true)`,
      [
        examId,
        data.courseId,
        "System exam",
        "Auto-generated from course notes. LedgerlinePress can edit questions.",
        data.timeMinutes ?? 30,
        data.passPercent ?? 70,
      ],
    );
    let order = 10;
    for (const n of notes) {
      const prompt = `Which topic did you study regarding: “${n.title}”?`;
      const choices = [
        n.title,
        "Unrelated topic A",
        "Unrelated topic B",
        "None of the above",
      ];
      await q(
        `insert into course_exam_questions (id, exam_id, prompt, choices_json, correct_index, points, sort_order)
         values ($1,$2,$3,$4,0,1,$5)`,
        [crypto.randomUUID(), examId, prompt, JSON.stringify(choices), order],
      );
      order += 10;
    }
    return { ok: true, examId, questions: notes.length };
  });

export const adminUpdateCourseLearningSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    courseId: string;
    accessMode?: string;
    passPercent?: number;
    examTimeMinutes?: number;
    certificateEnabled?: boolean;
    requireAllNotes?: boolean;
    requireExam?: boolean;
    priceCents?: number;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `update courses set
        access_mode = coalesce($2, access_mode),
        pass_percent = coalesce($3, pass_percent),
        exam_time_minutes = coalesce($4, exam_time_minutes),
        certificate_enabled = coalesce($5, certificate_enabled),
        require_all_notes = coalesce($6, require_all_notes),
        require_exam = coalesce($7, require_exam),
        price_cents = coalesce($8, price_cents),
        updated_at = now()
       where id = $1`,
      [
        data.courseId,
        data.accessMode ?? null,
        data.passPercent ?? null,
        data.examTimeMinutes ?? null,
        data.certificateEnabled ?? null,
        data.requireAllNotes ?? null,
        data.requireExam ?? null,
        data.priceCents ?? null,
      ],
    );
    return { ok: true };
  });

export const adminSaveCertificateBrandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    issuerName?: string;
    stampText?: string;
    stampUrl?: string;
    footer?: string;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `update site_settings set
        certificate_issuer_name = coalesce($1, certificate_issuer_name),
        certificate_stamp_text = coalesce($2, certificate_stamp_text),
        certificate_stamp_url = coalesce($3, certificate_stamp_url),
        certificate_footer = coalesce($4, certificate_footer)`,
      [
        data.issuerName ?? null,
        data.stampText ?? null,
        data.stampUrl ?? null,
        data.footer ?? null,
      ],
    );
    return { ok: true };
  });



// ─── Notifications ──────────────────────────────────────────────────────────

async function notify(userId: string, kind: string, title: string, body: string, href = "") {
  try {
    await q(
      `insert into user_notifications (id, user_id, kind, title, body, href)
       values ($1,$2,$3,$4,$5,$6)`,
      [crypto.randomUUID(), userId, kind, title, body, href],
    );
  } catch {
    /* table may not exist until migration */
  }
}

export const listMyNotificationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) return { notifications: [] };
    try {
      const notifications = await q(
        `select * from user_notifications where user_id = $1 order by created_at desc limit 50`,
        [userId],
      );
      return { notifications };
    } catch {
      return { notifications: [] };
    }
  });

export const markNotificationReadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; all?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    if (data.all) {
      await q(`update user_notifications set read = true where user_id = $1`, [userId]);
    } else if (data.id) {
      await q(`update user_notifications set read = true where id = $1 and user_id = $2`, [
        data.id,
        userId,
      ]);
    }
    return { ok: true };
  });

/** Examiner marks a pending attempt */
export const examinerMarkAttemptFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    attemptId: string;
    scorePercent: number;
    passed: boolean;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const attempt = await q1(`select * from course_exam_attempts where id = $1`, [data.attemptId]);
    if (!attempt) throw new Error("Attempt not found");
    await q(
      `update course_exam_attempts set
        score_percent = $2,
        passed = $3,
        marking_status = 'marked',
        examiner_note = $4,
        status = 'submitted',
        submitted_at = coalesce(submitted_at, now())
       where id = $1`,
      [data.attemptId, data.scorePercent, data.passed, data.note || ""],
    );
    const course = await q1(`select title, slug from courses where id = $1`, [attempt.course_id]);
    const href = course?.slug ? `/courses/${course.slug}/learn` : "/courses";
    if (data.passed) {
      await q(
        `update course_enrollments set exam_passed = true where course_id = $1 and user_id = $2`,
        [attempt.course_id, attempt.user_id],
      );
      await notify(
        attempt.user_id,
        "success",
        "Exam passed",
        `You passed "${course?.title || "the exam"}" with ${data.scorePercent}%. You can request your certificate.`,
        href,
      );
    } else {
      await notify(
        attempt.user_id,
        "fail",
        "Exam not passed",
        `You scored ${data.scorePercent}% on "${course?.title || "the exam"}". You can try again with a new question set.`,
        href,
      );
    }
    return { ok: true };
  });

export const listPendingExamReviewsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const rows = await q(
      `select a.*, c.title as course_title, c.slug as course_slug
       from course_exam_attempts a
       left join courses c on c.id = a.course_id
       where a.marking_status = 'pending_review'
       order by a.started_at asc limit 100`,
    );
    return { attempts: rows };
  });

/** On redo: pick shuffled / alternate questions from bank + exam */
export async function pickQuestionSet(examId: string, courseId: string, shuffle: boolean) {
  let questions = await q(
    `select id, prompt, choices_json, correct_index, points from course_exam_questions where exam_id = $1 order by sort_order`,
    [examId],
  );
  const bank = await q(
    `select id, prompt, choices_json, correct_index, points from course_exam_question_bank
     where course_id = $1 and active = true and (exam_id = '' or exam_id = $2)`,
    [courseId, examId],
  ).catch(() => []);
  // Merge unique by prompt
  const seen = new Set(questions.map((x: any) => x.prompt));
  for (const b of bank || []) {
    if (!seen.has(b.prompt)) {
      questions.push(b);
      seen.add(b.prompt);
    }
  }
  if (shuffle && questions.length > 1) {
    for (let i = questions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [questions[i], questions[j]] = [questions[j], questions[i]];
    }
  }
  // Cap at original exam size or 10
  const baseCount = Math.max(
    3,
    (
      await q1(`select count(*)::int as c from course_exam_questions where exam_id = $1`, [examId])
    )?.c || 5,
  );
  return questions.slice(0, Math.min(questions.length, Math.max(baseCount, 5)));
}
