// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AgentProofRegistry
/// @notice Minimal registry for Agent task proofs. It stores hashes and metadata only,
/// never raw health data.
contract AgentProofRegistry {
    struct AgentProfile {
        string agentId;
        string name;
        string version;
        bytes32 capabilitiesHash;
        bytes32 metadataHash;
        address owner;
        uint256 registeredAt;
        bool active;
    }

    struct TaskProof {
        string agentId;
        string taskId;
        bytes32 agentProfileId;
        bytes32 permissionPolicyHash;
        bytes32 rawHealthSnapshotHash;
        bytes32 publicSummaryHash;
        bytes32 agentActionLogHash;
        bytes32 storageRoot;
        address issuer;
        uint256 timestamp;
    }

    mapping(bytes32 => AgentProfile) public agentProfiles;
    mapping(bytes32 => TaskProof) public taskProofs;

    event AgentRegistered(
        bytes32 indexed agentProfileId,
        string agentId,
        string name,
        string version,
        bytes32 capabilitiesHash,
        bytes32 metadataHash,
        address indexed owner,
        uint256 registeredAt
    );

    event TaskProofCreated(
        bytes32 indexed proofId,
        string agentId,
        string taskId,
        bytes32 agentProfileId,
        bytes32 permissionPolicyHash,
        bytes32 rawHealthSnapshotHash,
        bytes32 publicSummaryHash,
        bytes32 agentActionLogHash,
        bytes32 storageRoot,
        address indexed issuer,
        uint256 timestamp
    );

    function registerAgent(
        string calldata agentId,
        string calldata name,
        string calldata version,
        bytes32 capabilitiesHash,
        bytes32 metadataHash
    ) external returns (bytes32 agentProfileId) {
        require(bytes(agentId).length > 0, "agentId is required");
        require(bytes(name).length > 0, "name is required");

        agentProfileId = keccak256(abi.encodePacked(agentId, msg.sender));
        require(agentProfiles[agentProfileId].registeredAt == 0, "agent already registered");

        agentProfiles[agentProfileId] = AgentProfile({
            agentId: agentId,
            name: name,
            version: version,
            capabilitiesHash: capabilitiesHash,
            metadataHash: metadataHash,
            owner: msg.sender,
            registeredAt: block.timestamp,
            active: true
        });

        emit AgentRegistered(
            agentProfileId,
            agentId,
            name,
            version,
            capabilitiesHash,
            metadataHash,
            msg.sender,
            block.timestamp
        );
    }

    function createTaskProof(
        string calldata agentId,
        string calldata taskId,
        bytes32 agentProfileId,
        bytes32 permissionPolicyHash,
        bytes32 rawHealthSnapshotHash,
        bytes32 publicSummaryHash,
        bytes32 agentActionLogHash,
        bytes32 storageRoot
    ) external returns (bytes32 proofId) {
        require(bytes(taskId).length > 0, "taskId is required");
        require(agentProfiles[agentProfileId].active, "agent profile is not active");

        proofId = keccak256(abi.encodePacked(agentId, taskId, agentProfileId, msg.sender, block.timestamp));
        require(taskProofs[proofId].timestamp == 0, "proof already exists");

        taskProofs[proofId] = TaskProof({
            agentId: agentId,
            taskId: taskId,
            agentProfileId: agentProfileId,
            permissionPolicyHash: permissionPolicyHash,
            rawHealthSnapshotHash: rawHealthSnapshotHash,
            publicSummaryHash: publicSummaryHash,
            agentActionLogHash: agentActionLogHash,
            storageRoot: storageRoot,
            issuer: msg.sender,
            timestamp: block.timestamp
        });

        emit TaskProofCreated(
            proofId,
            agentId,
            taskId,
            agentProfileId,
            permissionPolicyHash,
            rawHealthSnapshotHash,
            publicSummaryHash,
            agentActionLogHash,
            storageRoot,
            msg.sender,
            block.timestamp
        );
    }

    function getTaskProof(bytes32 proofId) external view returns (TaskProof memory) {
        return taskProofs[proofId];
    }

    function getAgentProfile(bytes32 agentProfileId) external view returns (AgentProfile memory) {
        return agentProfiles[agentProfileId];
    }
}
