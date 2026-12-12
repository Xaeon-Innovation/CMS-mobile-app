import type {
  AssessPayload,
  AssessResult,
  AssessStreamEvent,
  AssessmentHistoryItem,
} from '@/features/check/types';

let history: AssessmentHistoryItem[] = [
  {
    id: 'assess-hist-1',
    memberId: 'member-layla',
    memberName: 'Layla',
    summary: 'Likely eye strain / tension headache',
    urgency: 'low',
    specialtyId: 'eye',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
  },
];

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function* streamText(text: string): AsyncGenerator<AssessStreamEvent> {
  const words = text.split(/(\s+)/);
  let buffer = '';
  for (const word of words) {
    buffer += word;
    if (buffer.length >= 8 || word.includes('\n')) {
      yield { type: 'token', text: buffer };
      buffer = '';
      await delay(28);
    }
  }
  if (buffer) yield { type: 'token', text: buffer };
}

function detectSpecialty(text: string): string {
  const t = text.toLowerCase();
  if (/rash|itch|skin|حكة|طفح/.test(t)) return 'derm';
  if (/eye|vision|blur|عين|رؤية/.test(t)) return 'eye';
  if (/back|joint|knee|shoulder|ظهر|مفصل/.test(t)) return 'ortho';
  if (/chest|heart|قلب|صدر/.test(t)) return 'cardio';
  if (/fever|tired|flu|حمى|إرهاق|تعب/.test(t)) return 'gp';
  if (/headache|migraine|صداع/.test(t)) return 'neuro';
  return 'gp';
}

function isEmergencySignal(text: string): boolean {
  return /chest pain|can't breathe|cannot breathe|stroke|unconscious|bleeding heavily|ألم صدر|لا أستطيع التنفس|نزيف/.test(
    text.toLowerCase(),
  );
}

function buildResult(payload: AssessPayload, specialtyId: string, emergency: boolean): AssessResult {
  const summaries: Record<string, { en: string; ar: string }> = {
    eye: {
      en: 'Likely eye strain / tension headache',
      ar: 'على الأرجح إجهاد عين / صداع توتري',
    },
    derm: {
      en: 'Likely mild skin irritation',
      ar: 'على الأرجح تهيج جلدي خفيف',
    },
    ortho: {
      en: 'Likely muscle strain or joint ache',
      ar: 'على الأرجح شد عضلي أو ألم مفصلي',
    },
    neuro: {
      en: 'Likely tension-type headache',
      ar: 'على الأرجح صداع توتري',
    },
    gp: {
      en: 'Likely a common viral-type illness',
      ar: 'على الأرجح وعكة شائعة شبيهة بالفيروسات',
    },
    cardio: {
      en: 'Chest symptoms need urgent review',
      ar: 'أعراض الصدر تحتاج مراجعة عاجلة',
    },
  };

  const locale = payload.locale;
  const summary = (summaries[specialtyId] ?? summaries.gp)[locale];
  const hydration = payload.context?.hydrationMl;
  const goal = payload.context?.hydrationGoalMl;
  const selfCareEn = [
    'Rest in a quiet, dim space for 20–30 minutes',
    'Sip water steadily through the day',
    'Avoid screens if light or screens worsen symptoms',
    'Note when symptoms started and what makes them better or worse',
  ];
  const selfCareAr = [
    'استرح في مكان هادئ معتم لمدة ٢٠–٣٠ دقيقة',
    'اشرب الماء بانتظام خلال اليوم',
    'قلل الشاشات إذا زاد الضوء أو الشاشات الأعراض',
    'سجّل متى بدأت الأعراض وما الذي يخففها أو يزيدها',
  ];

  let selfCare = locale === 'ar' ? [...selfCareAr] : [...selfCareEn];
  if (hydration != null && goal != null && hydration < goal) {
    const shortL = ((goal - hydration) / 1000).toFixed(1).replace(/\.0$/, '');
    selfCare = [
      locale === 'ar'
        ? `أنت أقل من هدف الماء اليوم بمقدار ${shortL} لتر`
        : `You’re ${shortL} L below your water goal today`,
      ...selfCare.slice(0, 3),
    ];
  }

  const redFlagsEn = [
    'sudden severe headache',
    'vision loss or double vision',
    'stiff neck with fever',
    'confusion or fainting',
  ];
  const redFlagsAr = ['صداع شديد مفاجئ', 'فقدان رؤية أو ازدواجية', 'تصلب رقبة مع حمى', 'ارتباك أو إغماء'];

  return {
    summary: emergency
      ? locale === 'ar'
        ? 'أعراض قد تكون طارئة — اطلب الرعاية الآن'
        : 'Symptoms that may need emergency care'
      : summary,
    urgency: emergency ? 'emergency' : specialtyId === 'cardio' ? 'high' : specialtyId === 'derm' ? 'low' : 'medium',
    selfCare: emergency ? [] : selfCare.slice(0, 4),
    specialtyId: emergency ? 'gp' : specialtyId,
    redFlags: locale === 'ar' ? redFlagsAr : redFlagsEn,
    doctorNote:
      locale === 'ar'
        ? `ملخص تقييم ذكي (إرشاد فقط، ليس تشخيصاً):\n- الشكوى: ${payload.messages.filter((m) => m.role === 'user').map((m) => m.content).join(' | ')}\n- الاقتراح: ${summary}\n- التخصص المقترح: ${specialtyId}`
        : `AI assessment summary (guidance only, not a diagnosis):\n- Reported: ${payload.messages.filter((m) => m.role === 'user').map((m) => m.content).join(' | ')}\n- Likely: ${summary}\n- Suggested specialty: ${specialtyId}`,
  };
}

export async function* streamFixtureAssess(payload: AssessPayload): AsyncGenerator<AssessStreamEvent> {
  const userMessages = payload.messages.filter((m) => m.role === 'user');
  const last = userMessages[userMessages.length - 1]?.content ?? '';
  const specialtyId = detectSpecialty(payload.messages.map((m) => m.content).join(' '));
  const emergency = isEmergencySignal(last) || userMessages.some((m) => isEmergencySignal(m.content));

  await delay(350);

  if (emergency && userMessages.length >= 1) {
    const intro =
      payload.locale === 'ar'
        ? 'قد تشير أعراضك إلى حالة طارئة. سأتخطى النصائح المنزلية وأرشدك للرعاية الفورية.'
        : 'Your symptoms may need emergency care. I’ll skip home tips and point you to urgent help.';
    yield* streamText(intro);
    const result = buildResult(payload, specialtyId, true);
    yield { type: 'result', result };
    yield { type: 'done' };
    return;
  }

  if (userMessages.length < 2) {
    const question =
      payload.locale === 'ar'
        ? 'شكراً. هل لديك أي مما يلي أيضاً؟'
        : 'Thanks. Do any of these also apply?';
    yield* streamText(question);
    yield {
      type: 'followUp',
      questions: [
        payload.locale === 'ar' ? 'هل لديك أعراض أخرى؟' : 'Any other warning signs?',
      ],
      quickReplies:
        specialtyId === 'eye' || /headache|صداع/.test(last.toLowerCase())
          ? payload.locale === 'ar'
            ? ['رؤية مشوشة', 'حمى', 'تصلب الرقبة', 'لا شيء من هذا']
            : ['Blurred vision', 'Fever', 'Stiff neck', 'None of these']
          : specialtyId === 'derm'
            ? payload.locale === 'ar'
              ? ['ينتشر بسرعة', 'مؤلم أو ناز', 'بعد دواء جديد', 'لا شيء من هذا']
              : ['Spreading fast', 'Painful or oozing', 'After a new medicine', 'None of these']
            : payload.locale === 'ar'
              ? ['ضيق تنفس', 'ألم صدر', 'دوخة شديدة', 'لا شيء من هذا']
              : ['Shortness of breath', 'Chest pain', 'Severe dizziness', 'None of these'],
    };
    yield { type: 'done' };
    return;
  }

  if (userMessages.length < 3 && !/none|لا شيء/i.test(last)) {
    const question =
      payload.locale === 'ar'
        ? 'منذ متى بدأت الأعراض تقريباً؟'
        : 'About how long have these symptoms been going on?';
    yield* streamText(question);
    yield {
      type: 'followUp',
      questions: [question],
      quickReplies:
        payload.locale === 'ar'
          ? ['أقل من يوم', '١–٣ أيام', 'أكثر من أسبوع', 'لست متأكداً']
          : ['Under a day', '1–3 days', 'Over a week', 'Not sure'],
    };
    yield { type: 'done' };
    return;
  }

  const wrap =
    payload.locale === 'ar'
      ? 'بناءً على ما وصفته، إليك إرشاد بسيط — وليس تشخيصاً.'
      : 'Based on what you shared, here is simple guidance — not a diagnosis.';
  yield* streamText(wrap);
  const result = buildResult(payload, specialtyId, false);
  yield { type: 'result', result };
  yield { type: 'done' };
}

export function getAssessmentHistory(memberId?: string): AssessmentHistoryItem[] {
  if (!memberId) return [...history];
  return history.filter((item) => item.memberId === memberId);
}

export function saveAssessmentHistory(item: Omit<AssessmentHistoryItem, 'id' | 'createdAt'>): AssessmentHistoryItem {
  const saved: AssessmentHistoryItem = {
    ...item,
    id: `assess-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  history = [saved, ...history];
  return saved;
}
