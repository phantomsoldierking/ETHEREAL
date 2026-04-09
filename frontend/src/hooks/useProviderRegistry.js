import { useWriteContract, useReadContract, useAccount } from "wagmi";
import { parseEther, zeroAddress } from "viem";
import REGISTRY_ABI from "../abis/ProviderRegistry.json";
import addresses from "../contracts/addresses.json";

const REGISTRY_ADDRESS = addresses.registry;

export function useRegisterProvider() {
  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  return {
    register: ({ pricePerBytePerSec, availableGB, stakeEth }) =>
      writeContract({
        address: REGISTRY_ADDRESS,
        abi: REGISTRY_ABI,
        functionName: "register",
        args: [BigInt(pricePerBytePerSec), BigInt(Math.floor(Number(availableGB) * 1e9))],
        value: parseEther(String(stakeEth))
      }),
    isPending,
    isSuccess,
    error
  };
}

export function useProviderInfo(address) {
  return useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "providers",
    args: [address || zeroAddress],
    query: {
      enabled: Boolean(address)
    }
  });
}

export function useMyProviderInfo() {
  const { address } = useAccount();
  return useProviderInfo(address);
}

export function useAllProviders() {
  return useReadContract({
    address: REGISTRY_ADDRESS,
    abi: REGISTRY_ABI,
    functionName: "getProviders"
  });
}
