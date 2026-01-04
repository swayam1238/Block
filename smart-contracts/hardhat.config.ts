import { HardhatUserConfig } from "hardhat/config";
import "@nomiclabs/hardhat-ethers";
import "dotenv/config";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 1,
      },
      viaIR: true,
    },
  },
  networks: {
    hardhat: {
      chainId: 1337
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 1337
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  }
};

// Only add external networks if environment variables are present
if (process.env.SEPOLIA_URL && process.env.PRIVATE_KEY) {
  config.networks!.sepolia = {
    url: process.env.SEPOLIA_URL,
    accounts: [process.env.PRIVATE_KEY],
    chainId: 11155111
  };
}

if (process.env.POLYGON_URL && process.env.PRIVATE_KEY) {
  config.networks!.polygon = {
    url: process.env.POLYGON_URL,
    accounts: [process.env.PRIVATE_KEY],
    chainId: 137
  };
}

export default config;
