import { router } from 'expo-router';
import { Bell, CalendarOff, Hash, Mail, Sparkles } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import {
  Avatar,
  BottomSheet,
  Button,
  Card,
  ChipGroup,
  EmptyState,
  IconButton,
  Input,
  Pill,
  Screen,
  SectionHeader,
  SkeletonCard,
  SkeletonHero,
  SkeletonRow,
  SkeletonText,
  Stepper,
  Text,
  Toggle,
} from '@/components/ui';
import { useStrings } from '@/i18n/strings';
import { useLocaleStore } from '@/stores/locale-store';
import { colors, radius, spacing } from '@/theme/tokens';

const swatches = [
  ['deep', colors.deep],
  ['primary', colors.primary],
  ['primarySoft', colors.primarySoft],
  ['primaryTint', colors.primaryTint],
  ['cream', colors.cream],
  ['surface', colors.surface],
  ['surface2', colors.surface2],
  ['ink', colors.ink],
  ['muted', colors.muted],
  ['faint', colors.faint],
  ['gold', colors.gold],
  ['goldSoft', colors.goldSoft],
  ['water', colors.water],
  ['waterSoft', colors.waterSoft],
  ['sleep', colors.sleep],
  ['sleepSoft', colors.sleepSoft],
  ['heart', colors.heart],
  ['heartSoft', colors.heartSoft],
] as const;

export default function GalleryScreen() {
  const copy = useStrings();
  const locale = useLocaleStore((state) => state.locale);
  const setLocale = useLocaleStore((state) => state.setLocale);
  const [chip, setChip] = useState('visits');
  const [email, setEmail] = useState('');
  const [filled, setFilled] = useState('layla@mobadra.com');
  const [code, setCode] = useState('');
  const [memberId, setMemberId] = useState('0041');
  const [reminders, setReminders] = useState(true);
  const [step, setStep] = useState<0 | 1 | 2>(1);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <Screen>
      <Pressable onPress={() => router.navigate('/')} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text tone="primary" variant="label">
          {copy.home}
        </Text>
      </Pressable>
      <Text style={{ marginTop: 8 }} variant="display">
        {copy.gallery}
      </Text>
      {__DEV__ ? (
        <Pressable
          onPress={() => router.push('/dev/notifications')}
          style={{ minHeight: 44, justifyContent: 'center', marginTop: 8 }}
        >
          <Text tone="primary" variant="label">
            Notification debug
          </Text>
        </Pressable>
      ) : null}

      <Section title={copy.language}>
        <View className="flex-row" style={{ gap: 8 }}>
          <Button
            label={copy.english}
            onPress={() => setLocale('en')}
            size="sm"
            variant={locale === 'en' ? 'primary' : 'soft'}
          />
          <Button
            label={copy.arabic}
            onPress={() => setLocale('ar')}
            size="sm"
            variant={locale === 'ar' ? 'primary' : 'soft'}
          />
        </View>
      </Section>

      <Section title={copy.typography}>
        <Text variant="display">{copy.displaySample}</Text>
        <Text variant="hero">{copy.displaySample}</Text>
        <Text tone="gold" variant="numeral">
          2,480
        </Text>
        <Text tone="gold" variant="label">
          {copy.points}
        </Text>
        <Text variant="title">{copy.cardTitle}</Text>
        <Text variant="body">{copy.bodySample}</Text>
        <Text tone="muted" variant="bodySm">
          {copy.bodySample}
        </Text>
        <Text variant="label">{copy.email}</Text>
        <Text tone="faint" variant="labelSm">
          {copy.dashed}
        </Text>
      </Section>

      <Section title={copy.colors}>
        <View className="flex-row flex-wrap" style={{ gap: 10 }}>
          {swatches.map(([name, color]) => (
            <View key={name} style={{ width: 72, gap: 6 }}>
              <View
                style={{
                  height: 44,
                  borderRadius: 14,
                  backgroundColor: color,
                  borderWidth: name === 'surface' || name === 'cream' ? 1 : 0,
                  borderColor: colors.line,
                }}
              />
              <Text numberOfLines={1} tone="muted" variant="labelSm">
                {name}
              </Text>
            </View>
          ))}
        </View>
      </Section>

      <Section title={copy.buttons}>
        <Button icon={Sparkles} label={copy.primary} />
        <Button label={copy.soft} variant="soft" />
        <Button label={copy.ghost} variant="ghost" />
        <Button label={copy.white} variant="white" />
        <Button disabled label={copy.disabled} />
        <Button label={copy.small} size="sm" />
        <View style={{ backgroundColor: colors.deep, borderRadius: radius.hero, padding: 16 }}>
          <Button label={copy.glass} variant="glass" />
        </View>
      </Section>

      <Section title={copy.iconButtons}>
        <View className="flex-row" style={{ gap: 12 }}>
          <IconButton accessibilityLabel={copy.notifications} icon={Bell} />
          <IconButton accessibilityLabel={copy.notifications} dot icon={Bell} />
        </View>
      </Section>

      <Section title={copy.pills}>
        <View className="flex-row flex-wrap" style={{ gap: 8 }}>
          <Pill label={copy.mist} />
          <Pill label={copy.gold} tone="gold" />
          <Pill label={copy.grey} tone="grey" />
          <Pill label={copy.red} tone="red" />
        </View>
        <View style={{ backgroundColor: colors.deep, borderRadius: radius.hero, padding: 16 }}>
          <Pill label={copy.glassPill} tone="glass" />
        </View>
      </Section>

      <Section title={copy.chips}>
        <ChipGroup
          onChange={setChip}
          options={[
            { value: 'visits', label: copy.chipVisits },
            { value: 'offers', label: copy.chipOffers },
            { value: 'labs', label: copy.chipLabs },
          ]}
          value={chip}
        />
      </Section>

      <Section title={copy.cards}>
        <Card>
          <Text variant="title">{copy.cardPlain}</Text>
          <Text style={{ marginTop: 6 }} tone="muted" variant="body">
            {copy.cardPlainBody}
          </Text>
        </Card>
        <Card selected>
          <Text variant="title">{copy.cardTitle}</Text>
          <Text style={{ marginTop: 6 }} tone="muted" variant="body">
            {copy.cardBody}
          </Text>
        </Card>
        <Card variant="hero">
          <Text variant="hero">{copy.cardTitle}</Text>
          <Text style={{ marginTop: 8 }} tone="gold" variant="numeralSm">
            2,480
          </Text>
        </Card>
      </Section>

      <Section title={copy.sectionHeader}>
        <SectionHeader onSeeAll={() => undefined} title={copy.partners} />
      </Section>

      <Section title={copy.avatars}>
        <View className="flex-row items-center" style={{ gap: 12 }}>
          <Avatar name="Layla Hassan" size={22} />
          <Avatar name="Layla Hassan" size={40} />
          <Avatar name="ليلى حسن" size={56} />
        </View>
      </Section>

      <Section title={copy.inputs}>
        <Input
          icon={Mail}
          label={copy.email}
          onChangeText={setEmail}
          placeholder={copy.emailPlaceholder}
          value={email}
        />
        <Input
          icon={Mail}
          label={copy.autofilled}
          onChangeText={setFilled}
          state="autofilled"
          value={filled}
        />
        <Input
          icon={Hash}
          label={copy.dashed}
          onChangeText={setCode}
          placeholder={copy.dashedPlaceholder}
          state="dashed"
          value={code}
        />
        <Input
          icon={Hash}
          label={copy.errorLabel}
          message={copy.errorMessage}
          onChangeText={setMemberId}
          state="error"
          value={memberId}
        />
      </Section>

      <Section title={copy.stepper}>
        <Stepper current={0} />
        <Stepper current={1} />
        <Stepper current={2} />
        <Stepper current={step} />
        <View className="flex-row" style={{ gap: 8 }}>
          <Button
            label={copy.back}
            onPress={() => setStep((current) => (current === 0 ? 0 : ((current - 1) as 0 | 1 | 2)))}
            size="sm"
            variant="soft"
          />
          <Button
            label={copy.next}
            onPress={() => setStep((current) => (current === 2 ? 2 : ((current + 1) as 0 | 1 | 2)))}
            size="sm"
          />
        </View>
      </Section>

      <Section title={copy.toggle}>
        <View className="flex-row items-center justify-between">
          <Text variant="body">{copy.reminders}</Text>
          <Toggle accessibilityLabel={copy.reminders} onValueChange={setReminders} value={reminders} />
        </View>
      </Section>

      <Section title={copy.empty}>
        <Card>
          <EmptyState
            actionLabel={copy.emptyAction}
            body={copy.emptyBody}
            icon={CalendarOff}
            onAction={() => router.navigate('/offers')}
            title={copy.emptyTitle}
          />
        </Card>
      </Section>

      <Section title={copy.skeletons}>
        <SkeletonText />
        <SkeletonRow />
        <SkeletonCard />
        <SkeletonHero />
      </Section>

      <Section title={copy.sheet}>
        <Button label={copy.openSheet} onPress={() => setSheetOpen(true)} variant="soft" />
      </Section>

      <BottomSheet onClose={() => setSheetOpen(false)} title={copy.sheetTitle} visible={sheetOpen}>
        <Text tone="muted" variant="body">
          {copy.sheetBody}
        </Text>
        <View style={{ marginTop: 16 }}>
          <Button label={copy.close} onPress={() => setSheetOpen(false)} />
        </View>
      </BottomSheet>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ marginTop: spacing.section, gap: 12 }}>
      <Text variant="title">{title}</Text>
      {children}
    </View>
  );
}
