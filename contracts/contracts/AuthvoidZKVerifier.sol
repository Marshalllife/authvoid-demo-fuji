// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AuthvoidZKVerifier
 * @notice Hash commitment scheme for privacy-preserving attribute verification.
 * Visitors prove attributes (age, location, role) without revealing the actual data.
 * Full ZK circuits (snarkjs/circom) are on the Authvoid roadmap — this demonstrates
 * the concept with real on-chain commitments on Avalanche.
 */
contract AuthvoidZKVerifier {
    address public owner;

    struct Commitment {
        bytes32 commitment;
        uint256 committedAt;
        bool exists;
    }

    // fingerprintHash => attributeType => Commitment
    mapping(bytes32 => mapping(string => Commitment)) public commitments;
    uint256 public totalCommitments;

    event AttributeCommitted(
        bytes32 indexed fingerprintHash,
        string attributeType,
        bytes32 commitment,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function commitAttribute(
        bytes32 fingerprintHash,
        string memory attributeType,
        bytes32 commitment
    ) external onlyOwner {
        commitments[fingerprintHash][attributeType] = Commitment({
            commitment: commitment,
            committedAt: block.timestamp,
            exists: true
        });

        totalCommitments++;

        emit AttributeCommitted(
            fingerprintHash,
            attributeType,
            commitment,
            block.timestamp
        );
    }

    function verifyAttribute(
        bytes32 fingerprintHash,
        string memory attributeType,
        string memory attributeValue,
        bytes32 secret
    ) external view returns (bool) {
        Commitment memory c = commitments[fingerprintHash][attributeType];
        if (!c.exists) return false;

        bytes32 computed = keccak256(abi.encodePacked(attributeValue, secret));
        return computed == c.commitment;
    }

    function getCommitment(
        bytes32 fingerprintHash,
        string memory attributeType
    ) external view returns (bytes32 commitment, uint256 committedAt, bool exists) {
        Commitment memory c = commitments[fingerprintHash][attributeType];
        return (c.commitment, c.committedAt, c.exists);
    }
}
