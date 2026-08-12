import { describe, expect, it } from 'vitest'
import { decodeOffer, encodeOffer, validateAmount, type SwapOffer } from './domain'

describe('offer codec', () => {
  it('round-trips unicode-safe offer data', () => {
    const offer: SwapOffer = { version: 1, id: '테스트', direction: 'SELL_SL', slAmount: '10', usdtAmount: '2.5', saseulAddress: 'a'.repeat(40), ethereumAddress: '0xabc', expiresAt: 2, createdAt: 1, network: 'ethereum' }
    expect(decodeOffer(encodeOffer(offer))).toEqual(offer)
  })
  it('rejects unsafe numeric forms', () => {
    expect(validateAmount('-1')).toBe(false)
    expect(validateAmount('1e9')).toBe(false)
    expect(validateAmount('0.1')).toBe(true)
  })
})
