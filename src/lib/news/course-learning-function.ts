import { createServerFn } from "@tanstack/react-start";

export const getCourseLearningFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.getCourseLearningFn({ data });
  });

export const getCourseLearningPublicFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.getCourseLearningPublicFn({ data });
  });

export const getCourseNoteFn = createServerFn({ method: "GET" })
  .validator((d: { noteId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.getCourseNoteFn({ data });
  });

export const markNoteCompleteFn = createServerFn({ method: "POST" })
  .validator((d: { noteId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.markNoteCompleteFn({ data });
  });

export const startExamFn = createServerFn({ method: "POST" })
  .validator((d: { examId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.startExamFn({ data });
  });

export const submitExamFn = createServerFn({ method: "POST" })
  .validator((d: { attemptId: string; answers: Record<string, number> }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.submitExamFn({ data });
  });

export const getExamAttemptFn = createServerFn({ method: "GET" })
  .validator((d: { attemptId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.getExamAttemptFn({ data });
  });

export const issueCertificateFn = createServerFn({ method: "POST" })
  .validator((d: { courseId: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.issueCertificateFn({ data });
  });

export const getCertificateFn = createServerFn({ method: "GET" })
  .validator((d: { code: string }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.getCertificateFn({ data });
  });

export const markCoursePaidFn = createServerFn({ method: "POST" })
  .validator((d: { courseId: string; paymentRef?: string; method?: string; paidCents?: number }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.markCoursePaidFn({ data });
  });

export const adminSaveCourseNoteFn = createServerFn({ method: "POST" })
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
    const m = await import("./course-learning.server");
    return m.adminSaveCourseNoteFn({ data });
  });

export const adminSaveExamFn = createServerFn({ method: "POST" })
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
    const m = await import("./course-learning.server");
    return m.adminSaveExamFn({ data });
  });

export const adminSaveExamQuestionFn = createServerFn({ method: "POST" })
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
    const m = await import("./course-learning.server");
    return m.adminSaveExamQuestionFn({ data });
  });

export const adminGenerateExamFromNotesFn = createServerFn({ method: "POST" })
  .validator((d: { courseId: string; timeMinutes?: number; passPercent?: number }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.adminGenerateExamFromNotesFn({ data });
  });

export const adminUpdateCourseLearningSettingsFn = createServerFn({ method: "POST" })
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
    const m = await import("./course-learning.server");
    return m.adminUpdateCourseLearningSettingsFn({ data });
  });

export const adminSaveCertificateBrandingFn = createServerFn({ method: "POST" })
  .validator((d: {
    issuerName?: string;
    stampText?: string;
    stampUrl?: string;
    footer?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.adminSaveCertificateBrandingFn({ data });
  });

export const listMyNotificationsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./course-learning.server");
    return m.listMyNotificationsFn();
  });

export const markNotificationReadFn = createServerFn({ method: "POST" })
  .validator((d: { id?: string; all?: boolean }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.markNotificationReadFn({ data });
  });

export const examinerMarkAttemptFn = createServerFn({ method: "POST" })
  .validator((d: {
    attemptId: string;
    scorePercent: number;
    passed: boolean;
    note?: string;
  }) => d)
  .handler(async ({ data }) => {
    const m = await import("./course-learning.server");
    return m.examinerMarkAttemptFn({ data });
  });

export const listPendingExamReviewsFn = createServerFn({ method: "GET" })
  .handler(async () => {
    const m = await import("./course-learning.server");
    return m.listPendingExamReviewsFn();
  });
