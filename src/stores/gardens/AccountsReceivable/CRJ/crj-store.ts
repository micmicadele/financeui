import { defineStore } from 'pinia';
import { api, APIUrl } from 'src/boot/axios';
import { ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';

// ── Result type ────────────────────────────────────────────────────────────

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

// ── Domain types ───────────────────────────────────────────────────────────

export interface PrintTarget {
  name: string;
  path: string;
}

export interface CrjDateRangeParams {
  brcode: string;
  dateFrom: string;
  dateTo: string;
}

export interface CrjPostParams {
  EmpId: string | number;
  brcode: string;
  month: string;
  year: number;
}

export interface CrjRow extends Record<string, unknown> {
  no: number;
}

// ── Private helpers ────────────────────────────────────────────────────────

const CRYPT_BRANCHES = new Set(['002', '004', '011']);

function withSequenceNumbers(rows: Record<string, unknown>[]): CrjRow[] {
  return rows.map((row, i) => ({ no: i + 1, ...row } as CrjRow));
}

function extractErrorMessage(err: unknown): string {
  const message =
    err !== null && typeof err === 'object' && 'response' in err
      ? (err as { response?: { data?: { message?: unknown } } }).response?.data
          ?.message
      : undefined;
  return typeof message === 'string'
    ? message
    : 'An unexpected error occurred.';
}

// ── Store ──────────────────────────────────────────────────────────────────

export const storeName = 'crj-store';

const useCRJStore = defineStore(storeName, () => {
  const authStore = useAuthStore();
  const currentUser = authStore.getSessionStorage() as ICurrentUser;
  const { EmpId: userId, brcode: userBrcode } = currentUser.user;

  function buildPrintTargets(params: CrjDateRangeParams): PrintTarget[] {
    const base = `${APIUrl}/accounts-receivable/crj/print`;
    const range = `${userBrcode}/${params.brcode}/${params.dateFrom}/${params.dateTo}`;

    if (CRYPT_BRANCHES.has(params.brcode)) {
      return [
        { name: 'CRJ', path: `${base}/crjprint11/${range}/${userId}` },
        { name: 'CRJ - Expansion', path: `${base}/crjprint1_expand/${range}` },
      ];
    }

    return [
      { name: 'CRJ - Expansion', path: `${base}/crjprint1/${range}` },
      { name: 'CRJ - Lots', path: `${base}/crjprint2/${range}` },
      { name: 'CRJ', path: `${base}/crjprint11_09182018/${range}/${userId}` },
    ];
  }

  async function extractCrj(
    params: CrjDateRangeParams
  ): Promise<Result<CrjRow[]>> {
    try {
      const { data } = await api.get(
        `accounts-receivable/crj/extract/${params.brcode}/${params.dateFrom}/${params.dateTo}`
      );
      return { ok: true, data: withSequenceNumbers(data) };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function postCrj(params: CrjPostParams): Promise<Result<CrjRow[]>> {
    try {
      const { data } = await api.post('crj/post', params);
      return { ok: true, data: withSequenceNumbers(data) };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function unpostCrj(params: CrjPostParams): Promise<Result<void>> {
    try {
      await api.post('crj/unpost', params);
      return { ok: true, data: undefined };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function fetchPostedOrDetails(
    params: CrjPostParams
  ): Promise<Result<CrjRow[]>> {
    try {
      const { data } = await api.post('crj/posted', params);
      return { ok: true, data: withSequenceNumbers(data) };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function checkData(
    params: CrjDateRangeParams
  ): Promise<Result<unknown>> {
    try {
      const { data } = await api.get(
        `crj/check-datas/${userBrcode}/${params.brcode}/${params.dateFrom}/${params.dateTo}`
      );
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  return {
    buildPrintTargets,
    extractCrj,
    postCrj,
    unpostCrj,
    fetchPostedOrDetails,
    checkData,
  };
});

export { useCRJStore };
