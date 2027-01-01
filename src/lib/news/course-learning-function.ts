import { authMiddleware } from "@/lib/auth/middleware";
import { createServerFn } from "@tanstack/react-start";

export const getCourseLearningFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.getCourseLearningFn({ data, context });
  });

export const getCourseLearningPublicFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.getCourseLearningPublicFn({ data, context });
  });

export const getCourseNoteFn = createServerFn({ method: "GET" })
  .validator((d: { noteId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.getCourseNoteFn({ data, context });
  });

export const markNoteCompleteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { noteId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.markNoteCompleteFn({ data, context });
  });

export const startExamFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { examId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.startExamFn({ data, context });
  });

export const submitExamFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { attemptId: string; answers: Record<string, number> }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.submitExamFn({ data, context });
  });

export const getExamAttemptFn = createServerFn({ method: "GET" })
  .validator((d: { attemptId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.getExamAttemptFn({ data, context });
  });

export const issueCertificateFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.issueCertificateFn({ data, context });
  });

export const getCertificateFn = createServerFn({ method: "GET" })
  .validator((d: { code: string }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.getCertificateFn({ data, context });
  });

export const markCoursePaidFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string; paymentRef?: string; method?: string; paidCents?: number }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.markCoursePaidFn({ data, context });
  });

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
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.adminSaveCourseNoteFn({ data, context });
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
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.adminSaveExamFn({ data, context });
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
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.adminSaveExamQuestionFn({ data, context });
  });

export const adminGenerateExamFromNotesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { courseId: string; timeMinutes?: number; passPercent?: number }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.adminGenerateExamFromNotesFn({ data, context });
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
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.adminUpdateCourseLearningSettingsFn({ data, context });
  });

export const adminSaveCertificateBrandingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    issuerName?: string;
    stampText?: string;
    stampUrl?: string;
    footer?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.adminSaveCertificateBrandingFn({ data, context });
  });

export const listMyNotificationsFn = createServerFn({ method: "GET" })
  .handler(async ({ context }: any) => {
    const m = await import("./course-learning.server");
    return m.listMyNotificationsFn({ context });
  });

export const markNotificationReadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id?: string; all?: boolean }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.markNotificationReadFn({ data, context });
  });

export const examinerMarkAttemptFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    attemptId: string;
    scorePercent: number;
    passed: boolean;
    note?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    const m = await import("./course-learning.server");
    return m.examinerMarkAttemptFn({ data, context });
  });

export const listPendingExamReviewsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    const m = await import("./course-learning.server");
    return m.listPendingExamReviewsFn({ context });
  });
