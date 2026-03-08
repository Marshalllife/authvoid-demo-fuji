// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title AuthvoidDID
 * @notice Anchors loginless visitor identities on Avalanche as decentralized identifiers.
 * Each visitor gets a DID derived from their device fingerprint hash — no email, no password.
 */
contract AuthvoidDID {
    address public owner;

    struct Identity {
        string did;
        string displayName;
        uint256 registeredAt;
        bool exists;
    }

    mapping(bytes32 => Identity) public identities;
    uint256 public totalDIDs;

    event DIDRegistered(
        bytes32 indexed fingerprintHash,
        string did,
        string displayName,
        uint256 timestamp
    );

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function registerDID(
        bytes32 fingerprintHash,
        string memory displayName
    ) external onlyOwner {
        require(!identities[fingerprintHash].exists, "DID already registered");

        string memory did = string(
            abi.encodePacked("did:authvoid:fuji:", toHexString(fingerprintHash))
        );

        identities[fingerprintHash] = Identity({
            did: did,
            displayName: displayName,
            registeredAt: block.timestamp,
            exists: true
        });

        totalDIDs++;

        emit DIDRegistered(fingerprintHash, did, displayName, block.timestamp);
    }

    function getIdentity(
        bytes32 fingerprintHash
    ) external view returns (string memory did, string memory displayName, uint256 registeredAt) {
        Identity memory id = identities[fingerprintHash];
        require(id.exists, "DID not found");
        return (id.did, id.displayName, id.registeredAt);
    }

    function toHexString(bytes32 data) internal pure returns (string memory) {
        bytes memory alphabet = "0123456789abcdef";
        bytes memory str = new bytes(66);
        str[0] = "0";
        str[1] = "x";
        for (uint256 i = 0; i < 32; i++) {
            str[2 + i * 2] = alphabet[uint8(data[i] >> 4)];
            str[3 + i * 2] = alphabet[uint8(data[i] & 0x0f)];
        }
        return string(str);
    }
}
