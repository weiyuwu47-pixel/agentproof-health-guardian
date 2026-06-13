import { getZeroGMode } from "../config/env";
import type { ChainProvider } from "./ChainProvider";
import { MockChainProvider } from "./MockChainProvider";
import { ZeroGChainProvider } from "./ZeroGChainProvider";

export function getChainProvider(): ChainProvider {
  return getZeroGMode() === "real" ? new ZeroGChainProvider() : new MockChainProvider();
}
