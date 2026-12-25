import { PRICING } from '../config/pricing'

export function calculatePrice(weightKg, serviceType, codAmount = 0) {
  const weight = Number(weightKg) || 0
  const baseFee = serviceType === 'express' ? PRICING.expressBase : PRICING.standardBase
  const extraKg = Math.max(0, Math.ceil(weight - PRICING.includedWeightKg))
  const weightFee = extraKg * PRICING.extraKgFee
  const codFee = Number(codAmount) > 0 ? PRICING.codFee : 0
  return { baseFee, extraKg, weightFee, codFee, total: baseFee + weightFee + codFee }
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('en-PK', { style: 'currency', currency: 'PKR', maximumFractionDigits: 0 }).format(value)
}
