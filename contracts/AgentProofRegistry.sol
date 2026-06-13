// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AgentProofRegistry
/// @notice Minimal registry for Agent task proofs. It stores hashes and metadata only,
/// never raw health data.
contract AgentProofRegistry {
    struct TaskProof {
        string agentId;
        string taskId;
        bytes32 permissionPolicyHash;
        bytes32 rawHealthSnapshotHash;
        bytes32 publicSummaryHash;
        bytes32 agentActionLogHash;
        bytes32 storageRoot;
        address issuer;
        uint256 timestamp;
    }

    mapping(bytes32 => TaskProof) public taskProofs;

    event TaskProofCreated(
        bytes32 indexed proofId,
        string agentId,
        string taskId,
        bytes32 permissionPolicyHash,
        bytes32 rawHealthSnapshotHash,
        bytes32 publicSummaryHash,
        bytes32 agentActionLogHash,
        bytes32 storageRoot,
        address indexed issuer,
        uint256 timestamp
    );

    function createTaskProof(
        string calldata agentId,
        string calldata taskId,
        bytes32 permissionPolicyHash,
        bytes32 rawHealthSnapshotHash,
        bytes32 publicSummaryHash,
        bytes32 agentActionLogHash,
        bytes32 storageRoot
    ) external returns (bytes32 proofId) {
        require(bytes(taskId).length > 0, "taskId is required");

        proofId = keccak256(abi.encodePacked(agentId, taskId, msg.sender, block.timestamp));
        require(taskProofs[proofId].timestamp == 0, "proof already exists");

        taskProofs[proofId] = TaskProof({
            agentId: agentId,
            taskId: taskId,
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
}
