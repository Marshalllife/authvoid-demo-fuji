import { ethers } from 'ethers'
import { getVoidSignAuditContract, getAdminWallet } from '@/lib/blockchain'
import { SNOWTRACE_BASE } from '@/lib/contracts'

export interface SignatureResult {
  txHash: string
  snowtraceLink: string
  gasUsed: string
  timestamp: number
}

export async function recordSignature(
  fingerprintHash: string,
  documentHash: string,
  action: string
): Promise<SignatureResult> {
  const contract = getVoidSignAuditContract(getAdminWallet())
  const fpBytes = ethers.id(fingerprintHash).slice(0, 66)
  const docBytes = ethers.id(documentHash).slice(0, 66)

  const tx = await contract.recordSignature(fpBytes, docBytes, action)
  const receipt = await tx.wait()
  if (!receipt) throw new Error('Signature transaction failed to confirm')

  return {
    txHash: receipt.hash,
    snowtraceLink: `${SNOWTRACE_BASE}/tx/${receipt.hash}`,
    gasUsed: receipt.gasUsed.toString(),
    timestamp: Date.now(),
  }
}

export async function recordConsent(
  fingerprintHash: string,
  consentType: string,
  granted: boolean
): Promise<SignatureResult> {
  const contract = getVoidSignAuditContract(getAdminWallet())
  const fpBytes = ethers.id(fingerprintHash).slice(0, 66)

  const tx = await contract.recordConsent(fpBytes, consentType, granted)
  const receipt = await tx.wait()
  if (!receipt) throw new Error('Consent transaction failed to confirm')

  return {
    txHash: receipt.hash,
    snowtraceLink: `${SNOWTRACE_BASE}/tx/${receipt.hash}`,
    gasUsed: receipt.gasUsed.toString(),
    timestamp: Date.now(),
  }
}

export async function getTotalSignatures(): Promise<number> {
  const contract = getVoidSignAuditContract()
  const total = await contract.totalSignatures()
  return Number(total)
}

export async function getTotalConsentEvents(): Promise<number> {
  const contract = getVoidSignAuditContract()
  const total = await contract.totalConsentEvents()
  return Number(total)
}
