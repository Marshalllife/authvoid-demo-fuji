import { ethers } from 'ethers'
import { getDIDContract, getAdminWallet } from '@/lib/blockchain'
import { SNOWTRACE_BASE } from '@/lib/contracts'

export interface DIDResult {
  did: string
  txHash: string
  snowtraceLink: string
  gasUsed: string
  confirmationTime: number
}

export async function registerDID(
  fingerprintHash: string,
  displayName: string
): Promise<DIDResult> {
  const contract = getDIDContract(getAdminWallet())
  const fpBytes = ethers.id(fingerprintHash).slice(0, 66) as `0x${string}`

  const startTime = Date.now()
  const tx = await contract.registerDID(fpBytes, displayName)
  const receipt = await tx.wait()
  if (!receipt) throw new Error('DID registration transaction failed to confirm')
  const confirmationTime = Date.now() - startTime

  const did = `did:authvoid:fuji:${fpBytes}`

  return {
    did,
    txHash: receipt.hash,
    snowtraceLink: `${SNOWTRACE_BASE}/tx/${receipt.hash}`,
    gasUsed: receipt.gasUsed.toString(),
    confirmationTime,
  }
}

export async function getOnChainIdentity(fingerprintHash: string) {
  const contract = getDIDContract()
  const fpBytes = ethers.id(fingerprintHash).slice(0, 66)

  try {
    const [did, displayName, registeredAt] = await contract.getIdentity(fpBytes)
    return { did, displayName, registeredAt: Number(registeredAt) }
  } catch {
    return null
  }
}

export async function getTotalDIDs(): Promise<number> {
  const contract = getDIDContract()
  const total = await contract.totalDIDs()
  return Number(total)
}
