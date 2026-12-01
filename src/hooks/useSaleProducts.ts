
import { useEffect, useMemo, useState } from "react";
import { useSalesPersonStock } from "./useSalesPersonStock";
import {
  getPricesByShop,
  type ShopProductPrice,
} from "../services/shopProductPrices";

export interface SaleProduct {
  product_id: string;
  product_name: string;
  product_code?: string;
  unit_of_measure: string;
  available_stock: number;
  selling_price: number | null;
}

export const useSaleProducts = () => {
  const {
    shop,
    stock,
    loading: stockLoading,
    error: stockError,
    fetchStockData,
  } = useSalesPersonStock();

  const [prices, setPrices] = useState<ShopProductPrice[]>([]);
  const [pricesLoading, setPricesLoading] = useState(false);
  const [pricesError, setPricesError] = useState<string | null>(null);

  useEffect(() => {
    if (!shop?.id) {
      setPrices([]);
      return;
    }

    const fetchPrices = async () => {
      try {
        setPricesLoading(true);
        setPricesError(null);

        const data = await getPricesByShop(shop.id);
        setPrices(data);
      } catch (err: any) {
        setPricesError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load shop prices"
        );
      } finally {
        setPricesLoading(false);
      }
    };

    fetchPrices();
  }, [shop?.id]);

  const products = useMemo<SaleProduct[]>(() => {
    const priceMap = new Map(
      prices.map((price) => [
        price.product_id,
        Number(price.selling_price),
      ])
    );

    return stock
      .filter((item) => Number(item.current_stock) > 0)
      .map((item) => ({
        product_id: item.product_id,
        product_name: item.product_name,
        unit_of_measure: item.unit_of_measure,
        available_stock: Number(item.current_stock),
        selling_price: priceMap.get(item.product_id) ?? null,
      }));
  }, [stock, prices]);

  const productsWithoutPrice = products.filter(
    (product) => product.selling_price === null
  );

  const saleableProducts = products.filter(
    (product) => product.selling_price !== null
  );

  return {
    shop,
    products,
    saleableProducts,
    productsWithoutPrice,
    loading: stockLoading || pricesLoading,
    error: stockError || pricesError,
    refresh: async () => {
      await fetchStockData();

      if (shop?.id) {
        const data = await getPricesByShop(shop.id);
        setPrices(data);
      }
    },
  };
};
