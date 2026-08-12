import { BrowserProvider, getAddress } from 'ethers'

declare global {
  interface Window { ethereum?: { request(args: { method: string; params?: unknown[] }): Promise<unknown> } }
}

export async function connectEthereum(): Promise<string> {
  if (!window.ethereum) throw new Error('Ethereum 지갑을 찾지 못했습니다.')
  const provider = new BrowserProvider(window.ethereum)
  await provider.send('eth_requestAccounts', [])
  const network = await provider.getNetwork()
  if (network.chainId !== 1n && network.chainId !== 11155111n) {
    throw new Error('Ethereum Mainnet 또는 Sepolia로 전환해 주세요.')
  }
  return getAddress(await (await provider.getSigner()).getAddress())
}
