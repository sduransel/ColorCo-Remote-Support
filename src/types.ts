/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface SupportFormState {
  companyName: string;
  fullName: string;
  phone: string;
  email: string;
  program: 'AnyDesk' | 'RustDesk' | 'TeamViewer' | 'Alpemix' | '';
  connectionId: string;
  password: string;
  product: string;
  serialNo: string;
  description: string;
}

