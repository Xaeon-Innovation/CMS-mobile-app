function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function endOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(23, 59, 59, 999);
  return next;
}

export async function readStepsBetween(start: Date, end: Date): Promise<number | null> {
  try {
    const { isHealthDataAvailable, queryStatisticsForQuantity, requestAuthorization } = await import(
      '@kingstinct/react-native-healthkit'
    );
    if (!isHealthDataAvailable()) return null;
    const granted = await requestAuthorization({ toRead: ['HKQuantityTypeIdentifierStepCount'] });
    if (!granted) return null;
    const stats = await queryStatisticsForQuantity('HKQuantityTypeIdentifierStepCount', ['cumulativeSum'], {
      unit: 'count',
      filter: { date: { startDate: start, endDate: end } },
    });
    const steps = stats.sumQuantity?.quantity;
    return typeof steps === 'number' ? Math.round(steps) : null;
  } catch {
    return null;
  }
}

export async function readTodaySteps(): Promise<number | null> {
  const now = new Date();
  return readStepsBetween(startOfDay(now), now);
}

export { startOfDay, endOfDay };
