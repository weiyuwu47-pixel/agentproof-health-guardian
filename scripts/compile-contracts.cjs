const { mkdirSync, readFileSync, writeFileSync } = require("fs");
const { join } = require("path");
const solc = require("solc");

const contractFile = "AgentProofRegistry.sol";
const contractName = "AgentProofRegistry";
const sourcePath = join(process.cwd(), "contracts", contractFile);
const source = readFileSync(sourcePath, "utf8");

const input = {
  language: "Solidity",
  sources: {
    [contractFile]: {
      content: source
    }
  },
  settings: {
    optimizer: {
      enabled: true,
      runs: 200
    },
    outputSelection: {
      "*": {
        "*": ["abi", "evm.bytecode", "evm.deployedBytecode", "metadata"]
      }
    }
  }
};

const output = JSON.parse(solc.compile(JSON.stringify(input)));
const errors = output.errors || [];
const fatalErrors = errors.filter((error) => error.severity === "error");

for (const error of errors) {
  console.error(error.formattedMessage);
}

if (fatalErrors.length > 0) {
  process.exit(1);
}

const compiled = output.contracts?.[contractFile]?.[contractName];
if (!compiled) {
  console.error(`Contract ${contractName} was not produced by solc.`);
  process.exit(1);
}

const artifact = {
  _format: "hh-sol-artifact-1",
  contractName,
  sourceName: `contracts/${contractFile}`,
  abi: compiled.abi,
  bytecode: `0x${compiled.evm.bytecode.object}`,
  deployedBytecode: `0x${compiled.evm.deployedBytecode.object}`,
  linkReferences: compiled.evm.bytecode.linkReferences || {},
  deployedLinkReferences: compiled.evm.deployedBytecode.linkReferences || {}
};

const artifactDir = join(process.cwd(), "artifacts", "contracts", contractFile);
mkdirSync(artifactDir, { recursive: true });
writeFileSync(join(artifactDir, `${contractName}.json`), `${JSON.stringify(artifact, null, 2)}\n`);

console.log(`Compiled ${contractName} with solc ${solc.version()}`);
console.log(`Artifact: artifacts/contracts/${contractFile}/${contractName}.json`);
