import { useEffect, useMemo, useState } from "react";
import { useSalesPersonStock } from "./useSalesPersonStock";
import {
  getPricesByShop,
  type ShopProductPrice,
} from "../services/shopProductPrices";

export interface SaleProductSellingUnit {
  id: string;
  unit_name: string;
  conversion_factor: number;
  is_default: boolean;
  selling_price: number;
}

export interface SaleProduct {
  product_id: string;
  product_name: string;
  product_code?: string;
  unit_of_measure: string;
  available_stock: number;

  // All configured selling units and their prices
  selling_units: SaleProductSellingUnit[];

  // Temporary compatibility with the existing NewSale component.
  // This will be replaced when we update NewSale to support unit selection.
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
            "Failed to load shop prices",
        );
      } finally {
        setPricesLoading(false);
      }
    };

    fetchPrices();
  }, [shop?.id]);

  const products = useMemo<SaleProduct[]>(() => {
    // Group prices by product so each product can have
    // multiple selling units.
    const priceMap = new Map<string, SaleProductSellingUnit[]>();

    prices.forEach((price) => {
      const sellingUnit: SaleProductSellingUnit = {
        id: price.selling_unit_id,
        unit_name: price.selling_unit.unit_name,
        conversion_factor: Number(price.selling_unit.conversion_factor),
        is_default: price.selling_unit.is_default,
        selling_price: Number(price.selling_price),
      };

      const existing = priceMap.get(price.product_id) || [];

      existing.push(sellingUnit);
      priceMap.set(price.product_id, existing);
    });

    return stock
      .filter((item) => Number(item.current_stock) > 0)
      .map((item) => {
        const sellingUnits = (priceMap.get(item.product_id) || []).sort(
          (a, b) => {
            // Show the default selling unit first.
            return Number(b.is_default) - Number(a.is_default);
          },
        );

        const defaultUnit =
          sellingUnits.find((unit) => unit.is_default) || sellingUnits[0];

        return {
          product_id: item.product_id,
          product_name: item.product_name,

          unit_of_measure: item.unit_of_measure,
          available_stock: Number(item.current_stock),
          selling_units: sellingUnits,

          // Keeps the existing sales page working temporarily.
          selling_price: defaultUnit?.selling_price ?? null,
        };
      });
  }, [stock, prices]);

  // Products without ANY configured selling-unit price.
  const productsWithoutPrice = products.filter(
    (product) => product.selling_units.length === 0,
  );

  // Products with at least one configured selling-unit price.
  const saleableProducts = products.filter(
    (product) => product.selling_units.length > 0,
  );

  const refresh = async () => {
    try {
      if (shop?.id) {
        setPricesLoading(true);
        setPricesError(null);

        const [, data] = await Promise.all([
          fetchStockData(),
          getPricesByShop(shop.id),
        ]);

        setPrices(data);
      } else {
        await fetchStockData();
      }
    } catch (err: any) {
      setPricesError(
        err.response?.data?.message ||
          err.message ||
          "Failed to refresh shop stock and prices",
      );
    } finally {
      setPricesLoading(false);
    }
  };

  return {
    shop,
    products,
    saleableProducts,
    productsWithoutPrice,
    loading: stockLoading || pricesLoading,
    error: stockError || pricesError,
    refresh,
  };
};
