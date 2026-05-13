export interface Todo {
  id: number;
  content: string;
}

export interface Meta {
  totalCount: number;
}

export interface BranchArray {
  brcode: number | string;
  brloc: string;
}
export interface OptionArray {
  type: number | string;
  val: string;
}

export interface OrNumberArray {
  ornumber: string;
}

export interface User {
  EmpId: string | number;
  brcode: string;
  Department: string;
  // Add other properties as needed
}

export interface ICurrentUser {
  userid: string | number;
  user: User;
  // Add other properties as needed
}

export interface UserSession {
  userid: string | number;
  user: User;
  // Add other properties as needed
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

export interface BaseColumn {
  name: string;
  label: string;
  field: string | ((row: any) => any);
  required?: boolean;
  align?: 'left' | 'right' | 'center';
  sortable?: boolean;
  format?: (row: any) => any;
}

export interface outStandingBalanceRules {
  empid: string | number;
  tin: string | number;
  branch_code: string | number;
  acctcode: string | number;
  cutoff: string | any;
}

export interface MenuData {
  meta: {
    groupName: string;
    icon: string;
    parentMenu: string;
    childMenu: string;
    linkLabel: string;
  };
  name: string;
}

export interface MappedMenu {
  groupName: string;
  icon: string;
  parentMenu: string;
  childMenu: string;
  name: string;
  label: string;
}
export interface Menu {
  groupName: string;
  icon: string;
  parentMenu: string;
}

export interface MenuCreatorVal {
  codes: string | null | undefined;
  Employee: string | null | number;
  program: string | null | undefined;
  company: any;
  branches: Array<any> | null | undefined;
  user_access: number | null | undefined;
  modified_by: string | null | number;
}

export interface EmployeeSelector {
  main: Array<{ wname: string; EmpID: string | number }>;
  dump: Array<{ wname: string; EmpID: string | number }>;
}
