
import { useCallback, useEffect, useState } from 'react'

import {
  getInventoryItems,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  type InventoryItem,
  type CreateInventoryItemData,
  type UpdateInventoryItemData,
} from '../services/inventoryItems'

export const useInventoryItems = () => {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // FETCH INVENTORY ITEMS
  const fetchItems = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getInventoryItems()
      setItems(data)
    } catch {
      setError('Failed to retrieve inventory items.')
    } finally {
      setLoading(false)
    }
  }, [])

  // CREATE INVENTORY ITEM
  const addItem = async (itemData: CreateInventoryItemData) => {
    const newItem = await createInventoryItem(itemData)

    await fetchItems()

    return newItem
  }

  // UPDATE INVENTORY ITEM
  const editItem = async (
    id: string,
    itemData: UpdateInventoryItemData
  ) => {
    const updatedItem = await updateInventoryItem(id, itemData)

    await fetchItems()

    return updatedItem
  }

  // DELETE INVENTORY ITEM
  const removeItem = async (id: string) => {
    const deletedItem = await deleteInventoryItem(id)

    await fetchItems()

    return deletedItem
  }

  useEffect(() => {
    fetchItems()
  }, [fetchItems])

  return {
    items,
    loading,
    error,
    fetchItems,
    addItem,
    editItem,
    removeItem,
  }
}
