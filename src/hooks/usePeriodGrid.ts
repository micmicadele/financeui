import { ref, reactive, computed, onMounted, watch, type Ref } from 'vue';
import { useQuasar, SessionStorage } from 'quasar';
import useAuthStore from 'src/stores/auth-user/auth-user';
import { BranchArray, ICurrentUser } from 'src/hooks/models';
import { useNotify } from 'src/hooks/useNotify';
import { printPopUp } from 'src/hooks/usePopUp';
import type { Result } from 'src/stores/gardens/AccountsReceivable/CRJ/crj-store';

export interface GridRow {
  uid: string | number;
  acctcode: string;
  acctname: string;
  particulars?: string;
  [column: string]: unknown;
}

export interface PeriodGridApi {
  extract: (formData: {
    userId: string | number;
    brcode: string | number;
    cutoffdate: string;
  }) => Promise<Result<{ message: string; rows: GridRow[] }>>;
  updateValue: (
    row: GridRow,
    column: string,
    brcode: string | number
  ) => Promise<Result<{ message: string }>>;
  print: (
    brcode: string | number,
    dateFrom: string
  ) => Promise<Result<{ url: string }>>;
  // Budget has no post
  post?: (formData: {
    userId: string | number;
    brcode: string | number;
    cutoffdate: string;
  }) => Promise<Result<{ message: string }>>;
  // When provided, branches are loaded from kia-api (returns BranchArray with brloc)
  // instead of the default finance-api getBranchAccess path.
  getBranch?: (
    brcode: string | number,
    empid: string | number
  ) => Promise<BranchArray[]>;
}

export interface PeriodGridOptions {
  api: PeriodGridApi;
  editableColumns: string[];
  printTitle: string;
}

export function usePeriodGrid(options: PeriodGridOptions) {
  const { api, editableColumns, printTitle } = options;
  const $q = useQuasar();
  const { danger, warning, success, pageLoading } = useNotify();

  const authStore = useAuthStore();
  const currentUser = <ICurrentUser>authStore.getSessionStorage();
  const company = SessionStorage.getItem<string>('company');

  const fsData = reactive({
    branch_code: '' as string | number,
    dateFrom: '',
  });

  const rows = ref<GridRow[]>([]);
  const tableModel = reactive({ accountCode: '' });

  const loading = ref(true);
  const isExtracting = ref(false);
  const isExtracted = ref(false);
  const isPrinting = ref(false);
  const isPosting = ref(false);

  const optionBranch = reactive({
    label: 'Branch',
    options: [] as BranchArray[],
    optionClone: [] as BranchArray[],
    // Defaults for the finance-api path; overridden below when using kia-api.
    optionLabel: 'branch_location',
    optionValue: 'branch_code',
    key: 'branch_code',
    model: fsData,
  });

  const loadBranches = async () => {
    if (api.getBranch) {
      // Kia-api path: branches sourced from kia-api, labelled by brloc.
      const response = await api.getBranch(
        currentUser.user.brcode,
        currentUser.user.EmpId
      );

      optionBranch.optionLabel = 'brloc';
      optionBranch.optionValue = 'brcode';
      optionBranch.options = optionBranch.optionClone = response;

      if (response && response.length > 0) {
        // Pre-select the user's own branch; fall back to the first option.
        const userBranch = response.find(
          (b) => String(b.brcode).trim() === String(currentUser.user.brcode).trim()
        );
        fsData.branch_code = userBranch
          ? userBranch.brcode
          : response[0].brcode;
      }
    } else {
      // Finance-api path (used by Budget and other non-FS consumers).
      const response = await authStore.getBranchAccess(
        currentUser.user.EmpId,
        company
      );

      optionBranch.options = optionBranch.optionClone = response;

      if (response && response.length > 0) {
        fsData.branch_code = response[0].branch_code;
      }
    }

    loading.value = false;
  };

  onMounted(loadBranches);

  [loading, isPrinting, isPosting, isExtracting].forEach(
    (state: Ref<boolean>) =>
      watch(
        () => state.value,
        (value) => pageLoading(value)
      )
  );

  const filterRows = computed(() =>
    rows.value.filter((row) => {
      const code = tableModel.accountCode.toLowerCase();
      return (
        (row.acctcode ?? '').toLowerCase().includes(code) ||
        (row.acctname ?? '').toString().toLowerCase().includes(code)
      );
    })
  );

  const handleBranchOnChange = (branch: any) => {
    // kia-api branches carry .brcode; finance-api branches carry .branch_code.
    fsData.branch_code = branch.brcode ?? branch.branch_code;
  };

  const validate = (): boolean => {
    if (fsData.branch_code === '' || fsData.dateFrom === '') {
      danger('Please complete all fields.');
      return false;
    }
    return true;
  };

  const extract = async () => {
    if (!validate()) {
      return;
    }

    isExtracting.value = true;
    const result = await api.extract({
      userId: currentUser.user.EmpId,
      brcode: fsData.branch_code,
      cutoffdate: fsData.dateFrom,
    });

    if (result.ok) {
      rows.value = result.data.rows;
      isExtracted.value = true;
      success(result.data.message);
    } else {
      danger(result.error);
    }

    isExtracting.value = false;
  };

  // Always persists — including the reset-to-0 on a negative entry, so the grid
  // and the database never disagree about what's actually saved.
  const updateValue = async (row: GridRow, column: string) => {
    if (!editableColumns.includes(column)) {
      return;
    }

    let value = parseFloat(String(row[column]));
    if (isNaN(value)) {
      value = 0;
    }
    if (value < 0) {
      value = 0;
      danger('Value cannot be negative');
    }
    row[column] = value.toFixed(2);

    const result = await api.updateValue(row, column, fsData.branch_code);
    if (result.ok) {
      success(`Updated row No. ${row.uid}`);
    } else {
      danger(result.error);
    }
  };

  const print = async () => {
    const from = fsData.dateFrom.replace(/\//g, '-');
    const result = await api.print(fsData.branch_code, from);

    if (!result.ok) {
      danger(result.error);
      return;
    }

    const win = printPopUp(printTitle, result.data.url);
    if (win) {
      win.focus();
    } else {
      warning(
        'Printing has failed, Please check your pop-up blocker settings to allow pop-ups from this site.'
      );
    }
  };

  const confirmPrint = () => {
    $q.dialog({
      title: 'Print this period?',
      message: 'Would you like to proceed?',
      persistent: true,
      ok: { label: 'Yes', color: 'black' },
      cancel: { label: 'No', color: 'grey-8' },
    }).onOk(() => {
      if (!validate()) {
        return;
      }
      isPrinting.value = true;
      print().finally(() => (isPrinting.value = false));
    });
  };

  const post = async () => {
    if (!api.post) {
      return;
    }

    isPosting.value = true;
    const result = await api.post({
      userId: currentUser.user.EmpId,
      brcode: fsData.branch_code,
      cutoffdate: fsData.dateFrom,
    });

    if (result.ok) {
      success(result.data.message);
      await extract();
    } else {
      danger(result.error);
    }

    isPosting.value = false;
  };

  const confirmPost = () => {
    $q.dialog({
      title: 'Post this period?',
      message:
        'This locks the month from further edits and rolls the budget/ledger forward. Would you like to proceed?',
      persistent: true,
      ok: { label: 'Yes', color: 'black' },
      cancel: { label: 'No', color: 'grey-8' },
    }).onOk(() => {
      if (!validate()) {
        return;
      }
      post();
    });
  };

  return {
    fsData,
    rows,
    filterRows,
    tableModel,
    optionBranch,
    loading,
    isExtracting,
    isExtracted,
    isPrinting,
    isPosting,
    handleBranchOnChange,
    extract,
    updateValue,
    confirmPrint,
    confirmPost,
  };
}
