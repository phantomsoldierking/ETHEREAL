import { useReadContract, useAccount } from "wagmi";
import { zeroAddress } from "viem";
import DEAL_MANAGER_ABI from "../abis/DealManager.json";
import addresses from "../contracts/addresses.json";

const DEAL_MANAGER_ADDRESS = addresses.dealManager;

export function useOpenDeals() {
  return useReadContract({
    address: DEAL_MANAGER_ADDRESS,
    abi: DEAL_MANAGER_ABI,
    functionName: "getOpenDealIds"
  });
}

export function useManagedUserDeals() {
  const { address } = useAccount();
  return useReadContract({
    address: DEAL_MANAGER_ADDRESS,
    abi: DEAL_MANAGER_ABI,
    functionName: "getDealsForUser",
    args: [address || zeroAddress],
    query: { enabled: Boolean(address) }
  });
}

export function useManagedProviderDeals() {
  const { address } = useAccount();
  return useReadContract({
    address: DEAL_MANAGER_ADDRESS,
    abi: DEAL_MANAGER_ABI,
    functionName: "getDealsForProvider",
    args: [address || zeroAddress],
    query: { enabled: Boolean(address) }
  });
}
