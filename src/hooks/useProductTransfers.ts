
import { useCallback, useEffect, useState } from "react";

import {
  getProductTransfers,
  createProductTransfer,
  dispatchProductTransfer,
  receiveProductTransfer,
  type ProductTransfer,
  type CreateProductTransferData,
  type ReceiveProductTransferItem,
} from "../services/productTransfers";

export const useProductTransfers = () => {
  const [transfers, setTransfers] = useState<ProductTransfer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // FETCH TRANSFERS
  const fetchTransfers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getProductTransfers();
      setTransfers(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to retrieve product transfers"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // CREATE TRANSFER
  const addTransfer = async (data: CreateProductTransferData) => {
    const transfer = await createProductTransfer(data);
    await fetchTransfers();
    return transfer;
  };

  // DISPATCH TRANSFER
  const dispatchTransfer = async (transferId: string) => {
    const transfer = await dispatchProductTransfer(transferId);
    await fetchTransfers();
    return transfer;
  };

  // RECEIVE TRANSFER
  const receiveTransfer = async (
    transferId: string,
    items: ReceiveProductTransferItem[]
  ) => {
    const transfer = await receiveProductTransfer(transferId, items);
    await fetchTransfers();
    return transfer;
  };

  useEffect(() => {
    fetchTransfers();
  }, [fetchTransfers]);

  return {
    transfers,
    loading,
    error,
    fetchTransfers,
    addTransfer,
    dispatchTransfer,
    receiveTransfer,
  };
};
