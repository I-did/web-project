import { storeToRefs } from 'pinia';
import { usePaymentStore } from '@/features/payment/model/store';
export function usePaymentPage() {
  const store = usePaymentStore();
  const { name, email, loading, error, result } = storeToRefs(store);
  return { name, email, loading, error, result, submit: store.submit };
}
