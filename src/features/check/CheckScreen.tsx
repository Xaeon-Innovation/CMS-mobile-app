import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Bone, Brain, History, Scan, Thermometer } from 'lucide-react-native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  type ScrollView as ScrollViewType,
} from 'react-native';
import { useQueryClient } from '@tanstack/react-query';

import { Avatar } from '@/components/ui/Avatar';
import { IconButton } from '@/components/ui/IconButton';
import { PressableScale } from '@/components/ui/PressableScale';
import { Screen } from '@/components/ui/Screen';
import { Text } from '@/components/ui/Text';
import { getHospitalsForSpecialty } from '@/features/booking/fixtures';
import { openBooking } from '@/features/booking/navigate';
import { persistAssessment, streamAssess } from '@/features/check/api';
import { ChatBubble } from '@/features/check/ChatBubble';
import { Composer } from '@/features/check/Composer';
import { useCheckCopy } from '@/features/check/copy';
import { emergencyNumberForCountry } from '@/features/check/emergency';
import { HistorySheet } from '@/features/check/HistorySheet';
import { checkKeys } from '@/features/check/queries';
import { ResultCard } from '@/features/check/ResultCard';
import { TypingIndicator } from '@/features/check/TypingIndicator';
import type {
  AssessResult,
  ChatAttachment,
  ChatMessage,
  ConcernKey,
} from '@/features/check/types';
import { useSpeechToText } from '@/features/check/use-speech-to-text';
import { ageFromDob } from '@/features/family/format';
import { useFamilyQuery } from '@/features/family/queries';
import type { FamilyMember } from '@/features/family/types';
import { fetchOffersPage } from '@/features/offers/api';
import { defaultOfferFilters } from '@/features/offers/types';
import type { Offer } from '@/features/home/types';
import { useTrackersBootstrapQuery } from '@/features/trackers/queries';
import { track } from '@/lib/analytics';
import { useLocaleStore } from '@/stores/locale-store';
import { useBookingStore } from '@/stores/booking-store';
import { colors, layout, radius, shadow, spacing } from '@/theme/tokens';

const CONCERNS: {
  key: ConcernKey;
  icon: typeof Thermometer;
  promptEn: string;
  promptAr: string;
  labelKey: 'concernFever' | 'concernHeadache' | 'concernBack' | 'concernRash';
}[] = [
  {
    key: 'fever',
    icon: Thermometer,
    promptEn: 'Fever & feeling tired',
    promptAr: 'حمى وإرهاق',
    labelKey: 'concernFever',
  },
  {
    key: 'headache',
    icon: Brain,
    promptEn: 'Headache that won’t go away',
    promptAr: 'صداع لا يزول',
    labelKey: 'concernHeadache',
  },
  {
    key: 'back',
    icon: Bone,
    promptEn: 'Back or joint pain',
    promptAr: 'ألم ظهر أو مفاصل',
    labelKey: 'concernBack',
  },
  {
    key: 'rash',
    icon: Scan,
    promptEn: 'Skin rash or itching',
    promptAr: 'طفح جلدي أو حكة',
    labelKey: 'concernRash',
  },
];

function nextId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function CheckScreen() {
  const text = useCheckCopy();
  const locale = useLocaleStore((s) => s.locale);
  const familyQuery = useFamilyQuery();
  const members = familyQuery.data?.members ?? [];
  const self = members.find((m) => m.relation === 'self') ?? members[0];
  const [memberId, setMemberId] = useState<string | null>(null);
  const selected = useMemo(
    () => members.find((m) => m.id === (memberId ?? self?.id)) ?? self,
    [memberId, members, self],
  );

  const trackersQuery = useTrackersBootstrapQuery(selected?.id);
  const hydration = trackersQuery.data?.day.hydration;

  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [quickReplies, setQuickReplies] = useState<string[]>([]);
  const [result, setResult] = useState<AssessResult | null>(null);
  const [resultAt, setResultAt] = useState<string | null>(null);
  const [matchedOffer, setMatchedOffer] = useState<Offer | null>(null);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const scrollRef = useRef<ScrollViewType>(null);
  const queryClient = useQueryClient();
  const setPendingNotes = useBookingStore((s) => s.setPendingNotes);
  const emergency = emergencyNumberForCountry('AE');
  const speech = useSpeechToText(locale, text.speechUnavailable);

  useEffect(() => {
    if (!memberId && self?.id) setMemberId(self.id);
  }, [memberId, self?.id]);

  const inChat = messages.length > 0 || Boolean(result);

  const scrollToEnd = useCallback(() => {
    requestAnimationFrame(() => scrollRef.current?.scrollToEnd({ animated: true }));
  }, []);

  const runAssess = useCallback(
    async (nextMessages: ChatMessage[], nextAttachments: ChatAttachment[]) => {
      if (!selected) return;
      setBusy(true);
      setTyping(true);
      setQuickReplies([]);
      setResult(null);
      scrollToEnd();

      let assistantId = nextId('bot');
      let assistantText = '';
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', content: '', createdAt: new Date().toISOString() },
      ]);

      const payload = {
        memberId: selected.id,
        messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        attachments: nextAttachments,
        locale,
        context: {
          age: ageFromDob(selected.dob),
          gender: selected.gender,
          allergies: selected.allergies,
          hydrationMl: hydration?.ml,
          hydrationGoalMl: hydration?.goalMl,
        },
      };

      try {
        for await (const event of streamAssess(payload)) {
          if (event.type === 'token') {
            if (assistantText.length === 0) setTyping(false);
            assistantText += event.text;
            const snapshot = assistantText;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, content: snapshot } : m)),
            );
            scrollToEnd();
          } else if (event.type === 'followUp') {
            setTyping(false);
            setQuickReplies(event.quickReplies);
            if (!assistantText && event.questions[0]) {
              assistantText = event.questions[0];
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantId ? { ...m, content: assistantText } : m)),
              );
            }
          } else if (event.type === 'result') {
            setTyping(false);
            setResult(event.result);
            setResultAt(new Date().toISOString());
            setQuickReplies([]);

            try {
              const page = await fetchOffersPage(1, {
                ...defaultOfferFilters,
                specialtyId: event.result.specialtyId,
              });
              setMatchedOffer(page.items[0] ?? null);
            } catch {
              setMatchedOffer(null);
            }

            await persistAssessment({
              memberId: selected.id,
              memberName: selected.firstName,
              summary: event.result.summary,
              urgency: event.result.urgency,
              specialtyId: event.result.specialtyId,
            });
            track('ai_assessment_completed', {
              memberId: selected.id,
              specialtyId: event.result.specialtyId,
              urgency: event.result.urgency,
            });
            void queryClient.invalidateQueries({ queryKey: checkKeys.history(selected.id) });
          } else if (event.type === 'done') {
            setTyping(false);
          }
        }
      } finally {
        setTyping(false);
        setBusy(false);
        // Drop empty assistant bubble if stream failed silently
        setMessages((prev) => prev.filter((m) => !(m.role === 'assistant' && !m.content && m.id === assistantId)));
        scrollToEnd();
      }
    },
    [hydration?.goalMl, hydration?.ml, locale, queryClient, scrollToEnd, selected],
  );

  const sendText = useCallback(
    async (raw: string, extraAttachment?: ChatAttachment | null) => {
      const content = raw.trim();
      const pendingAttachment = extraAttachment ?? attachments[0] ?? null;
      if ((!content && !pendingAttachment) || busy || !selected) return;

      const userMessage: ChatMessage = {
        id: nextId('user'),
        role: 'user',
        content: content || text.photoAttached,
        attachmentUri: pendingAttachment?.uri,
        createdAt: new Date().toISOString(),
      };
      const nextMessages = [...messages, userMessage];
      const nextAttachments = pendingAttachment ? [pendingAttachment] : [];
      setMessages(nextMessages);
      setDraft('');
      setAttachments([]);
      scrollToEnd();
      await runAssess(nextMessages, nextAttachments);
    },
    [attachments, busy, messages, runAssess, scrollToEnd, selected, text.photoAttached],
  );

  const onAttach = useCallback(async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return;
    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (picked.canceled || !picked.assets[0]) return;
    const asset = picked.assets[0];
    setAttachments([{ uri: asset.uri, mimeType: asset.mimeType ?? 'image/jpeg' }]);
  }, []);

  const onBook = useCallback(() => {
    if (!result || !selected) return;
    const hospitals = getHospitalsForSpecialty(result.specialtyId).sort(
      (a, b) => a.distanceKm - b.distanceKm,
    );
    const hospital = hospitals[0];
    setPendingNotes(result.doctorNote);
    track('ai_to_booking', {
      memberId: selected.id,
      specialtyId: result.specialtyId,
      offerId: matchedOffer?.id,
    });
    openBooking({
      step: 'datetime',
      memberId: selected.id,
      specialtyId: result.specialtyId,
      hospitalId: matchedOffer?.hospital.id ?? hospital?.id,
      offerId: matchedOffer?.id,
      from: 'ai',
    });
  }, [matchedOffer, result, selected, setPendingNotes]);

  const resetChat = useCallback(() => {
    setMessages([]);
    setAttachments([]);
    setQuickReplies([]);
    setResult(null);
    setResultAt(null);
    setMatchedOffer(null);
    setDraft('');
    speech.stop();
  }, [speech]);

  return (
    <Screen scroll={false} style={{ paddingHorizontal: 0 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={{ paddingHorizontal: spacing.screen, gap: 16, flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text variant="display">{text.title}</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {inChat ? (
                <PressableScale
                  accessibilityLabel={text.newChat}
                  onPress={resetChat}
                  style={{
                    paddingHorizontal: 12,
                    height: layout.iconButton,
                    borderRadius: radius.pill,
                    backgroundColor: colors.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                    ...shadow.icon,
                  }}
                >
                  <Text tone="primary" variant="label">
                    {text.newChat}
                  </Text>
                </PressableScale>
              ) : null}
              <IconButton
                accessibilityLabel={text.history}
                icon={History}
                onPress={() => setHistoryOpen(true)}
              />
            </View>
          </View>

          <ScrollView
            ref={scrollRef}
            contentContainerStyle={{
              gap: 18,
              paddingBottom: layout.tabClearance + 72,
            }}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={scrollToEnd}
            showsVerticalScrollIndicator={false}
          >
            {!inChat ? (
              <>
                <IntroCard />
                <MemberChips
                  members={members}
                  selectedId={selected?.id}
                  onSelect={setMemberId}
                />
                <View style={{ gap: 12 }}>
                  <Text variant="title">{text.concerns}</Text>
                  <View style={{ gap: 10 }}>
                    {[0, 1].map((row) => (
                      <View key={row} style={{ flexDirection: 'row', gap: 10 }}>
                        {CONCERNS.slice(row * 2, row * 2 + 2).map((concern) => {
                          const Icon = concern.icon;
                          return (
                            <PressableScale
                              key={concern.key}
                              accessibilityLabel={text[concern.labelKey]}
                              containerStyle={{ flex: 1 }}
                              disabled={busy}
                              onPress={() =>
                                void sendText(locale === 'ar' ? concern.promptAr : concern.promptEn)
                              }
                              style={{
                                flex: 1,
                                backgroundColor: colors.surface,
                                borderRadius: radius.card,
                                padding: spacing[4],
                                gap: 10,
                                minHeight: 108,
                                ...shadow.card,
                              }}
                            >
                              <View
                                style={{
                                  width: 36,
                                  height: 36,
                                  borderRadius: 12,
                                  backgroundColor: colors.primarySoft,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <Icon color={colors.primary} size={18} strokeWidth={1.75} />
                              </View>
                              <Text style={{ flexShrink: 1 }} variant="label">
                                {text[concern.labelKey]}
                              </Text>
                            </PressableScale>
                          );
                        })}
                      </View>
                    ))}
                  </View>
                </View>
                <Text tone="faint" variant="labelSm">
                  {text.disclaimer(emergency)}
                </Text>
              </>
            ) : (
              <>
                <MemberChips
                  compact
                  members={members}
                  selectedId={selected?.id}
                  onSelect={setMemberId}
                />
                {messages.map((message) =>
                  message.role === 'assistant' && !message.content ? null : (
                    <ChatBubble key={message.id} message={message} />
                  ),
                )}
                {typing ? <TypingIndicator /> : null}
                {quickReplies.length > 0 && !busy ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                    {quickReplies.map((reply) => (
                      <PressableScale
                        key={reply}
                        accessibilityLabel={reply}
                        onPress={() => void sendText(reply)}
                        style={{
                          backgroundColor: colors.primarySoft,
                          paddingHorizontal: 14,
                          paddingVertical: 10,
                          borderRadius: radius.pill,
                        }}
                      >
                        <Text tone="deep" variant="label">
                          {reply}
                        </Text>
                      </PressableScale>
                    ))}
                  </View>
                ) : null}
                {result && resultAt && selected ? (
                  <ResultCard
                    createdAt={resultAt}
                    emergencyNumber={emergency}
                    memberName={selected.firstName}
                    offer={matchedOffer}
                    onBook={onBook}
                    result={result}
                  />
                ) : null}
                <Text tone="faint" variant="labelSm">
                  {text.disclaimer(emergency)}
                </Text>
              </>
            )}
          </ScrollView>
        </View>

        <Composer
          attachmentUri={attachments[0]?.uri}
          disabled={busy}
          listening={speech.listening}
          onAttach={() => void onAttach()}
          onChange={setDraft}
          onClearAttachment={() => setAttachments([])}
          onMic={() =>
            speech.toggle((transcript) => {
              setDraft((current) => (current ? `${current} ${transcript}` : transcript));
            })
          }
          onSend={() => void sendText(draft)}
          value={draft}
        />
      </KeyboardAvoidingView>

      <HistorySheet
        memberId={selected?.id}
        onClose={() => setHistoryOpen(false)}
        visible={historyOpen}
      />
    </Screen>
  );
}

function IntroCard() {
  const text = useCheckCopy();
  return (
    <LinearGradient
      colors={[colors.surface, colors.primarySoft]}
      end={{ x: 1, y: 1 }}
      start={{ x: 0, y: 0 }}
      style={{
        borderRadius: radius.hero,
        padding: spacing[5],
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        overflow: 'hidden',
        ...shadow.card,
      }}
    >
      <View style={{ flex: 1, gap: 8 }}>
        <Text style={{ fontSize: 24, lineHeight: 30 }} variant="hero">
          {text.introTitleBefore}
          <Text style={{ fontSize: 24, lineHeight: 30, color: colors.primary }} variant="hero">
            {text.introTitleAccent}
          </Text>
          {text.introTitleAfter}
        </Text>
        <Text tone="muted" variant="bodySm">
          {text.introHelper}
        </Text>
      </View>
      <Image
        contentFit="contain"
        source={require('../../../assets/bot.png')}
        style={{ width: 92, height: 92 }}
      />
    </LinearGradient>
  );
}

function MemberChips({
  members,
  selectedId,
  onSelect,
  compact = false,
}: {
  members: FamilyMember[];
  selectedId?: string;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  const text = useCheckCopy();
  return (
    <View style={{ gap: compact ? 8 : 12 }}>
      {!compact ? <Text variant="title">{text.whoFor}</Text> : null}
      <ScrollView
        horizontal
        contentContainerStyle={{ gap: 14 }}
        showsHorizontalScrollIndicator={false}
      >
        {members.map((member) => {
          const selected = member.id === selectedId;
          return (
            <PressableScale
              key={member.id}
              accessibilityLabel={member.firstName}
              onPress={() => onSelect(member.id)}
              style={{ alignItems: 'center', gap: 6, width: compact ? 64 : 72 }}
            >
              <View
                style={{
                  padding: 2.5,
                  borderRadius: 999,
                  borderWidth: 2.5,
                  borderColor: selected ? colors.primary : 'transparent',
                }}
              >
                <Avatar
                  name={member.fullName}
                  photoUrl={member.photoUrl ?? undefined}
                  size={compact ? 44 : 52}
                />
              </View>
              <Text tone={selected ? 'ink' : 'muted'} variant="labelSm">
                {member.relation === 'self' ? text.me : member.firstName}
              </Text>
            </PressableScale>
          );
        })}
      </ScrollView>
    </View>
  );
}
