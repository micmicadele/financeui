export interface Todo {
  id: number;
  content: string;
}

export interface Meta {
  totalCount: number;
  '';
}

export interface BranchArray {
  brcode: number | string;
  brloc: string;
}

export interface ICurrentUser {
  user: {
    EmpId: number | string;
    brcode: number | string;
    Department: string;
  };
}

export interface ICancelContract {
  contract_no: string | number;
  date_from: string | number;
  date_to: string | number;
  brcode: string | number;
}

export interface IUseQuasar {
  notify: (options: { message: string; type: string }) => void;
  // Add other properties or methods if needed
}
