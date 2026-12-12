function startOfDay(date: Date) {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

export async function readStepsBetween(start: Date, end: Date): Promise<number | null> {
  try {
    const { initialize, readRecords, requestPermission } = await import('react-native-health-connect');
    const ready = await initialize();
    if (!ready) return null;
    const granted = await requestPermission([{ accessType: 'read', recordType: 'Steps' }]);
    if (!granted.some((permission) => permission.recordType === 'Steps' && permission.accessType === 'read')) {
      return null;
    }
    const result = await readRecords('Steps', {
      timeRangeFilter: {
        operator: 'between',
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
    });
    const total = result.records.reduce((sum, record) => sum + record.count, 0);
    return Math.round(total);
  } catch {
    return null;
  }
}

export async function readTodaySteps(): Promise<number | null> {
  const now = new Date();
  return readStepsBetween(startOfDay(now), now);
}
