// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VoidSignAudit
 * @notice Immutable on-chain audit trail for VoidSign signature events and consent records.
 * Every signature and consent change is permanently recorded on Avalanche.
 */
contract VoidSignAudit {
    address public owner;

    uint256 public totalSignatures;
    uint256 public totalConsentEvents;

    event SignatureRecorded(
        bytes32 indexed fingerprintHash,
        bytes32 indexed documentHash,
        string action,
        uint256 timestamp
    );

    event ConsentRecorded(
        bytes32 indexed fingerprintHash,
        string consentType,
        bool granted,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function recordSignature(
        bytes32 fingerprintHash,
        bytes32 documentHash,
        string memory action
    ) external onlyOwner {
        totalSignatures++;
        emit SignatureRecorded(fingerprintHash, documentHash, action, block.timestamp);
    }

    function recordConsent(
        bytes32 fingerprintHash,
        string memory consentType,
        bool granted
    ) external onlyOwner {
        totalConsentEvents++;
        emit ConsentRecorded(fingerprintHash, consentType, granted, block.timestamp);
    }
}
