export const CONTRACT_ADDRESSES = {
  did: process.env.DID_CONTRACT_ADDRESS || '',
  voidSignAudit: process.env.VOIDSIGN_AUDIT_CONTRACT_ADDRESS || '',
  zkVerifier: process.env.ZK_VERIFIER_CONTRACT_ADDRESS || '',
}

export const DID_ABI = [
  'function registerDID(bytes32 fingerprintHash, string displayName)',
  'function getIdentity(bytes32 fingerprintHash) view returns (string did, string displayName, uint256 registeredAt)',
  'function totalDIDs() view returns (uint256)',
  'event DIDRegistered(bytes32 indexed fingerprintHash, string did, string displayName, uint256 timestamp)',
]

export const VOIDSIGN_AUDIT_ABI = [
  'function recordSignature(bytes32 fingerprintHash, bytes32 documentHash, string action)',
  'function recordConsent(bytes32 fingerprintHash, string consentType, bool granted)',
  'function totalSignatures() view returns (uint256)',
  'function totalConsentEvents() view returns (uint256)',
  'event SignatureRecorded(bytes32 indexed fingerprintHash, bytes32 indexed documentHash, string action, uint256 timestamp)',
  'event ConsentRecorded(bytes32 indexed fingerprintHash, string consentType, bool granted, uint256 timestamp)',
]

export const ZK_VERIFIER_ABI = [
  'function commitAttribute(bytes32 fingerprintHash, string attributeType, bytes32 commitment)',
  'function verifyAttribute(bytes32 fingerprintHash, string attributeType, string attributeValue, bytes32 secret) view returns (bool)',
  'function getCommitment(bytes32 fingerprintHash, string attributeType) view returns (bytes32 commitment, uint256 committedAt, bool exists)',
  'function totalCommitments() view returns (uint256)',
  'event AttributeCommitted(bytes32 indexed fingerprintHash, string attributeType, bytes32 commitment, uint256 timestamp)',
]

export const SNOWTRACE_BASE = 'https://testnet.snowtrace.io'
