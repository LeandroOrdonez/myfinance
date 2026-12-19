import { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { TimePeriod } from '../types/transaction';

const defaultPeriod = { id: '1y', months: '12', period: TimePeriod.ONE_YEAR };
const periods = [
  { id: '3m', months: '3', period: TimePeriod.THREE_MONTHS },
  { id: '6m', months: '6', period: TimePeriod.SIX_MONTHS },
  { id: 'ytd', months: 'ytd', period: TimePeriod.YEAR_TO_DATE },
  defaultPeriod,
  { id: '2y', months: '24', period: TimePeriod.TWO_YEARS },
  { id: 'all', months: 'all', period: TimePeriod.ALL_TIME },
];

const storedPeriod = () => sessionStorage.getItem('report-months') ?? defaultPeriod.months;

export function useReportPeriodState() {
  const [params, setParams] = useSearchParams();
  const [previous, remember] = useState(storedPeriod);
  const duration = params.get('months') ?? previous;
  const selected = periods.find(item => item.months === duration) ?? defaultPeriod;

  useEffect(() => {
    remember(selected.months);
    sessionStorage.setItem('report-months', selected.months);
  }, [selected]);

  function selectPeriod(id: string) {
    const next = periods.find(item => item.id === id);
    if (!next) return;
    const search = new URLSearchParams(params);
    search.set('months', next.months);
    setParams(search, { replace: true });
  }

  return { ...selected, selectPeriod };
}

export function useReportPeriod() {
  return useOutletContext<ReturnType<typeof useReportPeriodState>>();
}
