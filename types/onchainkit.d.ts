declare module '@coinbase/onchainkit/transaction' {
  export interface TransactionProps {
    children: React.ReactNode;
    calls?: any[];
    onSuccess?: (response: any) => void;
    onError?: (error: any) => void;
  }
  
  export function Transaction(props: TransactionProps): React.ReactElement;
  export function TransactionButton(props: any): React.ReactElement;
  export function TransactionToast(props: any): React.ReactElement;
  export function TransactionToastAction(props: any): React.ReactElement;
  export function TransactionToastIcon(props: any): React.ReactElement;
  export function TransactionToastLabel(props: any): React.ReactElement;
  export interface TransactionError {
    message: string;
    code?: string;
  }
  export interface TransactionResponse {
    hash: string;
    status: string;
    transactionReceipts: Array<{
      transactionHash: string;
    }>;
  }
  export function TransactionStatusAction(props: any): React.ReactElement;
  export function TransactionStatusLabel(props: any): React.ReactElement;
  export function TransactionStatus(props: any): React.ReactElement;
}

declare module '@coinbase/onchainkit/minikit' {
  export function useNotification(): any;
}
