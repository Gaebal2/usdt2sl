export type Direction = 'SELL_SL' | 'BUY_SL'

export interface SwapOffer {
  version: 1
  id: string
  direction: Direction
  slAmount: string
  usdtAmount: string
  saseulAddress: string
  ethereumAddress: string
  expiresAt: number
  network: 'ethereum'
  createdAt: number
}

export function validateAmount(value: string): boolean {
  return /^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value) && Number(value) > 0
}

export function validateSaseulAddress(value: string): boolean {
  return /^[0-9a-fA-F]{40,128}$/.test(value.trim())
}

export function offerRate(offer: Pick<SwapOffer, 'slAmount' | 'usdtAmount'>): number {
  return Number(offer.usdtAmount) / Number(offer.slAmount)
}

export function encodeOffer(offer: SwapOffer): string {
  const bytes = new TextEncoder().encode(JSON.stringify(offer))
  let binary = ''
  bytes.forEach((byte) => { binary += String.fromCharCode(byte) })
  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

export function decodeOffer(encoded: string): SwapOffer {
  const base64 = encoded.replaceAll('-', '+').replaceAll('_', '/')
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='))
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0))
  const parsed = JSON.parse(new TextDecoder().decode(bytes)) as SwapOffer
  if (parsed.version !== 1 || !validateAmount(parsed.slAmount) || !validateAmount(parsed.usdtAmount)) {
    throw new Error('유효하지 않은 교환 제안입니다.')
  }
  return parsed
}
