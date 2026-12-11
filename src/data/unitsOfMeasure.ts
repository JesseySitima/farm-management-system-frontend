export const unitsOfMeasure = [
  { value: 'kg', label: 'Kilograms (kg)' },
  { value: 'g', label: 'Grams (g)' },
 

  { value: 'litres', label: 'Litres (L)' },
  { value: 'ml', label: 'Millilitres (ml)' },

  { value: 'bags', label: 'Bags' },
  { value: 'each', label: 'Each' },
  { value: 'boxes', label: 'Boxes' },
  { value: 'cartons', label: 'Cartons' },
  { value: 'pieces', label: 'Pieces' },
  { value: 'units', label: 'Units' },
  { value: 'dozens', label: 'Dozens' },

 


] as const;

export type UnitOfMeasure = (typeof unitsOfMeasure)[number]['value'];