import { defineStore } from 'pinia';
import { api } from 'src/boot/axios';
import { ICurrentUser } from 'src/hooks/models';
import useAuthStore from 'src/stores/auth-user/auth-user';

export type Result<T> = { ok: true; data: T } | { ok: false; error: string };

export interface PrintTarget {
  name: string;
  path: string;
}

export interface BalanceError {
  contractnumber: string;
  orsource: string;
  ornumber: string;
  debit: number;
  credit: number;
  difference: number;
}

export type ExtractResult =
  | { ok: true; data: CrjRow[]; balanceErrors: BalanceError[] }
  | { ok: false; error: string };

// Result of an action that produces no payload (e.g. a file download side-effect).
export type ActionResult = { ok: true } | { ok: false; error: string };

// None of the CRJ Eloquent models (CRJHead/CRJLot/CRJSundries) declare $casts, so SQL Server
// decimal/numeric columns pass through the sqlsrv driver as raw strings, not numbers.
type Money = string | number;

// fin_tbl_crjhead — $primaryKey is explicitly 'uid'.
export interface OrDetailHead {
  uid: string | number;
  brcode: string;
  orsource: string;
  ornumber: string;
  ordate: string;
  contractnumber: string;
  payee: string;
  amount: Money;
  cash: Money;
  card: Money;
  chk: Money;
  orstatus: string;
  netvat: Money;
  vat: Money;
  vatincome: Money;
  vatrate: Money;
  origsource: string;
  areaid: string;
}

// fin_tbl_crjlot — no $primaryKey override, so whether the table has a 'uid' column (used as
// the q-table row-key) is unconfirmed; kept optional rather than asserted.
export interface OrDetailLot {
  uid?: string | number;
  brcode: string;
  orsource: string;
  ornumber: string;
  paytype: string;
  principal: Money;
  interest: Money;
  headuid: string | number;
}

// fin_tbl_crjsundries — same row-key caveat as OrDetailLot.
export interface OrDetailSundry {
  uid?: string | number;
  brcode: string;
  orsource: string;
  ornumber: string;
  acctcode: string;
  debit: Money;
  credit: Money;
  vat: Money;
  contractyear?: string | number;
  remarks?: string;
  headuid: string | number;
}

// OR detail returned by the or-detail endpoint.
export interface OrDetail {
  head: OrDetailHead | null;
  lots: OrDetailLot[];
  sundries: OrDetailSundry[];
}

// One day's posted/unposted status row from the posted-status endpoint.
export interface PostedOrRow {
  no: number;
  brcode: string;
  ordate: string;
}

// Branch-access endpoint's actual response shape (distinct from models.ts's BranchArray, which
// uses brcode/brloc and doesn't match what this endpoint returns).
export interface BranchAccess {
  branch_code: string;
  branch_location: string;
}

// Recalibrate's before/after balance snapshot — same shape as the ledger diff computed in
// processContractedReceipt (debit/credit/difference are native PHP floats there, not strings).
export interface BalanceSnapshot extends Record<string, unknown> {
  difference: number;
}

// Recalibrate reports its own status/before/after rather than a generic payload.
export type RecalibrateResult =
  | {
      ok: true;
      status: string;
      message: string;
      before: BalanceSnapshot | null;
      after: BalanceSnapshot | null;
    }
  | { ok: false; error: string };

// Params shared by extract/print/excel — a date range (always a full calendar month; see
// DateRangeAndBranch.vue, which locks dateTo to the last day of dateFrom's month).
export interface CrjPrintParams {
  brcode: string;
  dateFrom: string;
  dateTo: string;
  company_code?: string;
}

// Params for post/unpost/posted-status — the resolved month/year period.
export interface CrjPeriodParams {
  brcode: string;
  month: string | number;
  year: number;
  EmpId?: string | number;
}

export interface CrjRecalibrateORParams {
  ornumber: string;
  orsource: string;
  brcode: string;
}

export interface OrDetailParams {
  brcode: string;
  orsource: string;
  ornumber: string;
}

export interface CrjRow extends Record<string, unknown> {
  no: number;
}

// ── Private helpers ────────────────────────────────────────────────────────
const CRYPT_BRANCHES = new Set(['002', '004', '011']);

function withSequenceNumbers<T extends Record<string, unknown>>(
  rows: T[]
): (T & { no: number })[] {
  const arr = Array.isArray(rows) ? rows : [];
  return arr.map((row, i) => ({ no: i + 1, ...row }));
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

// Backend period endpoints (extract/post/unpost/posted) key off month+year rather than a raw
// date range; the UI always submits a full calendar month, so this is a lossless conversion.
function deriveMonthYear(dateFrom: string): { month: string; year: number } {
  const date = new Date(dateFrom);
  return {
    month: String(date.getMonth() + 1).padStart(2, '0'),
    year: date.getFullYear(),
  };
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

    const common = [
      {
        name: 'CRJ — Original Lots',
        endpoint: `${base}/crjprint1`,
        includeUserId: false,
      },
      {
        name: 'CRJ — Expansion Lots',
        endpoint: `${base}/crjprint2`,
        includeUserId: false,
      },
    ];

    if (CRYPT_BRANCHES.has(brcode)) {
      return [
        ...common,
        {
          name: 'CRJ — Book Entries',
          endpoint: `${base}/crjprint11`,
          includeUserId: true,
        },
        {
          name: 'CRJ — Branch Expansion',
          endpoint: `${base}/crjprint1_expand`,
          includeUserId: false,
        },
      ];
    }

    return [
      ...common,
      {
        name: 'CRJ — Book Entries',
        endpoint: `${base}/crjprint11_09182018`,
        includeUserId: true,
      },
    ];
  }

  async function fetchPrintUrls(
    params: CrjPrintParams,
    options: { force?: boolean } = {}
  ): Promise<Result<PrintTarget[]>> {
    const defs = getPrintEndpointDefs(params.brcode);
    // force=true (RECALCULATE) tells each crjprint* endpoint to bypass its cached PDF/view-data
    // and recompute from the freshly re-extracted tables.
    const baseBody = {
      company_code: userBrcode ?? 'xxx',
      brcode: params.brcode,
      start_period: params.dateFrom,
      end_period: params.dateTo,
      ...(options.force ? { force: true } : {}),
    };

    const settled = await Promise.allSettled(
      defs.map(async (def) => {
        const body = def.includeUserId
          ? { ...baseBody, user_id: userId }
          : baseBody;
        const { data } = await api.post(def.endpoint, body, {
          responseType: 'blob',
        });
        return URL.createObjectURL(data);
      })
    );

    const succeeded: PrintTarget[] = [];
    const failed: string[] = [];

    await Promise.all(
      settled.map(async (outcome, i) => {
        if (outcome.status === 'fulfilled') {
          succeeded.push({ name: defs[i].name, path: outcome.value });
        } else {
          failed.push(
            `${defs[i].name}: ${await extractErrorMessage(outcome.reason)}`
          );
        }
      })
    );

    if (succeeded.length === 0) {
      return { ok: false, error: failed.join('; ') };
    }
    return { ok: true, data: succeeded };
  }

  // Shared body for /extract and /recalculate — both rebuild the fin_tbl_crj* tables for the
  // period and return the same { new_contracts, balance_errors } payload.
  async function runExtractRequest(
    endpoint: string,
    params: CrjPrintParams
  ): Promise<ExtractResult> {
    try {
      const { month, year } = deriveMonthYear(params.dateFrom);
      const { data } = await api.post(endpoint, {
        brcode: params.brcode,
        month,
        year,
      });
      return {
        ok: true,
        data: withSequenceNumbers(data?.new_contracts),
        balanceErrors: data?.balance_errors ?? [],
      };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  function extractCrj(params: CrjPrintParams): Promise<ExtractResult> {
    return runExtractRequest('accounts-receivable/crj/extract', params);
  }

  // RECALCULATE — force a full rebuild: re-extract the tables + reset the branch cache server-side.
  // Callers must follow up with fetchPrintUrls(params, { force: true }) so the printouts recompute
  // from the fresh data instead of serving the per-print PDF/view-data cache.
  function recalculateCrj(params: CrjPrintParams): Promise<ExtractResult> {
    return runExtractRequest('accounts-receivable/crj/recalculate', params);
  }

  async function postCrj(params: CrjPeriodParams): Promise<Result<string>> {
    try {
      const { data } = await api.post('accounts-receivable/crj/post', {
        ...params,
        EmpId: params.EmpId ?? userId,
      });
      return { ok: true, data: data?.message ?? '' };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  async function unpostCrj(params: CrjPeriodParams): Promise<Result<void>> {
    try {
      await api.post('accounts-receivable/crj/unpost', {
        ...params,
        EmpId: params.EmpId ?? userId,
      });
      return { ok: true, data: undefined };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  /**
   * Recalibrate one imbalanced OR: unpost + rebuild it, verify it balances.
   * brcode must be the branch the OR actually belongs to (the extracted/selected branch),
   * not necessarily the caller's own session branch.
   */
  async function recalibrateOr(
    or: CrjRecalibrateORParams
  ): Promise<RecalibrateResult> {
    try {
      const { data } = await api.post<{
        status?: string;
        message?: string;
        before?: BalanceSnapshot | null;
        after?: BalanceSnapshot | null;
      }>('accounts-receivable/crj/recalibrate', {
        ornumber: or.ornumber,
        orsource: or.orsource,
        brcode: or.brcode,
      });
      return {
        ok: true,
        status: data?.status ?? '',
        message: data?.message ?? '',
        before: data?.before ?? null,
        after: data?.after ?? null,
      };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  async function fetchPostedOrDetails(
    params: CrjPeriodParams
  ): Promise<Result<PostedOrRow[]>> {
    try {
      const { data } = await api.post<{ brcode: string; ordate: string }[]>(
        'accounts-receivable/crj/posted',
        params
      );
      return { ok: true, data: withSequenceNumbers(data) };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  async function fetchOrDetail(
    params: OrDetailParams
  ): Promise<Result<OrDetail>> {
    try {
      const { data } = await api.post<{
        head: OrDetailHead | null;
        lots: OrDetailLot[];
        sundries: OrDetailSundry[];
      }>('accounts-receivable/crj/or-detail', {
        brcode: params.brcode,
        orsource: params.orsource,
        ornumber: params.ornumber,
      });
      return {
        ok: true,
        data: {
          head: data.head,
          lots: data.lots ?? [],
          sundries: data.sundries ?? [],
        },
      };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  async function downloadExcel(params: CrjPrintParams): Promise<ActionResult> {
    try {
      const { data } = await api.post(
        'accounts-receivable/crj/excel',
        {
          company_code: userBrcode ?? 'xxx',
          brcode: params.brcode,
          start_period: params.dateFrom,
          end_period: params.dateTo,
        },
        { responseType: 'blob' }
      );
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CRJ_${params.brcode}_${params.dateFrom}.xlsx`;
      a.click();
      URL.revokeObjectURL(url);
      return { ok: true };
    } catch (err) {
      return { ok: false, error: await extractErrorMessage(err) };
    }
  }

  return {
    fetchPrintUrls,
    extractCrj,
    recalculateCrj,
    postCrj,
    unpostCrj,
    recalibrateOr,
    fetchPostedOrDetails,
    fetchOrDetail,
    downloadExcel,
  };
});

export { useCRJStore };
