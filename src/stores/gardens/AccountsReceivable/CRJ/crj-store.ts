import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };
export interface PrintTarget {
  name: string;
  path: string;
}

export interface CrjDateRangeParams {
  brcode: string;
  dateFrom: string;
  dateTo: string;
  company_code?: string;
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
  const arr = Array.isArray(rows) ? rows : [];
  return arr.map((row, i) => ({ no: i + 1, ...row } as CrjRow));
}

function extractErrorMessage(err: unknown): string {
  console.error('API Error:', err);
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

  function getPrintEndpointDefs(
    brcode: string
  ): { name: string; endpoint: string; includeUserId: boolean }[] {
    const base = 'accounts-receivable/crj/print';
    if (CRYPT_BRANCHES.has(brcode)) {
      return [
        { name: 'CRJ', endpoint: `${base}/crjprint11`, includeUserId: true },
        {
          name: 'CRJ - Expansion',
          endpoint: `${base}/crjprint1_expand`,
          includeUserId: false,
        },
      ];
    }
    return [
      {
        name: 'CRJ - Expansion',
        endpoint: `${base}/crjprint1`,
        includeUserId: false,
      },
      {
        name: 'CRJ - Lots',
        endpoint: `${base}/crjprint2`,
        includeUserId: false,
      },
      {
        name: 'CRJ',
        endpoint: `${base}/crjprint11_09182018`,
        includeUserId: true,
      },
    ];
  }

  async function fetchPrintUrls(
    params: CrjDateRangeParams
  ): Promise<Result<PrintTarget[]>> {
    const defs = getPrintEndpointDefs(params.brcode);
    const baseBody = {
      company_code: userBrcode ?? 'xxx',
      brcode: params.brcode,
      start_period: params.dateFrom,
      end_period: params.dateTo,
    };

    const settled = await Promise.allSettled(
      defs.map(async (def) => {
        const body = def.includeUserId
          ? { ...baseBody, user_id: userId }
          : baseBody;
        console.log('params', body);
        const { data } = await api.post(def.endpoint, body, {
          responseType: 'blob',
        });
        return {
          name: def.name,
          path: URL.createObjectURL(data as Blob),
        } as PrintTarget;
      })
    );

    const targets: PrintTarget[] = [];
    const errors: string[] = [];

    for (const result of settled) {
      if (result.status === 'fulfilled') {
        targets.push(result.value);
      } else {
        errors.push(extractErrorMessage(result.reason));
      }
    }

    if (targets.length === 0) {
      return { ok: false, error: errors.join('; ') };
    }

    return { ok: true, data: targets };
  }

  async function extractCrj(
    params: CrjDateRangeParams
  ): Promise<Result<CrjRow[]>> {
    try {
      const { data } = await api.post('accounts-receivable/crj/extract', {
        brcode: params.brcode,
        start_period: params.dateFrom,
        end_period: params.dateTo,
      });
      return { ok: true, data: withSequenceNumbers(data?.new_contracts) };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function postCrj(params: CrjPostParams): Promise<Result<string>> {
    try {
      const { data } = await api.post('accounts-receivable/crj/post', params);
      return { ok: true, data: data?.message ?? '' };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function unpostCrj(params: CrjPostParams): Promise<Result<void>> {
    try {
      await api.post('accounts-receivable/crj/unpost', params);
      return { ok: true, data: undefined };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  async function fetchPostedOrDetails(
    params: CrjPostParams
  ): Promise<Result<CrjRow[]>> {
    try {
      const { data } = await api.post('accounts-receivable/crj/posted', params);
      return { ok: true, data: withSequenceNumbers(data) };
    } catch (err) {
      return { ok: false, error: extractErrorMessage(err) };
    }
  }

  return {
    fetchPrintUrls,
    extractCrj,
    postCrj,
    unpostCrj,
    fetchPostedOrDetails,
  };
});

export { useCRJStore };
