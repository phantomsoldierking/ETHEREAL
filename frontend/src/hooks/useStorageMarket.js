import { useWriteContract, useReadContract, useAccount } from "wagmi";
import { parseEther, keccak256 } from "viem";
import MARKET_ABI from "../abis/StorageMarket.json";
import addresses from "../contracts/addresses.json";

const MARKET_ADDRESS = addresses.market;

export function useCreateDeal() {
  const { writeContract, isPending, isSuccess, error } = useWriteContract();

  const createDeal = ({ file, durationSeconds, priceEth }) => {
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const bytes = new Uint8Array(e.target.result);
      const fileHash = keccak256(bytes);
      writeContract({
        address: MARKET_ADDRESS,
        abi: MARKET_ABI,
        functionName: "createDeal",
        args: [fileHash, BigInt(file.size), BigInt(durationSeconds)],
        value: parseEther(String(priceEth))
      });
    };
    reader.readAsArrayBuffer(file);
  };

  return { createDeal, isPending, isSuccess, error };
}

export function useAcceptDeal() {
  const { writeContract, isPending, error } = useWriteContract();

  return {
    acceptDeal: (dealId) =>
      writeContract({
        address: MARKET_ADDRESS,
        abi: MARKET_ABI,
        functionName: "acceptDeal",
        args: [BigInt(dealId)]
      }),
    isPending,
    error
  };
}

export function useSubmitProof() {
  const { writeContract, isPending, error } = useWriteContract();

  return {
    submitProof: (dealId, fileHash) =>
      writeContract({
        address: MARKET_ADDRESS,
        abi: MARKET_ABI,
        functionName: "submitProof",
        args: [BigInt(dealId), fileHash]
      }),
    isPending,
    error
  };
}

export function useCancelDeal() {
  const { writeContract, isPending, error } = useWriteContract();

  return {
    cancelDeal: (dealId) =>
      writeContract({
        address: MARKET_ADDRESS,
        abi: MARKET_ABI,
        functionName: "cancelDeal",
        args: [BigInt(dealId)]
      }),
    isPending,
    error
  };
}

export function useReportFailure() {
  const { writeContract, isPending, error } = useWriteContract();

  return {
    reportFailure: (dealId) =>
      writeContract({
        address: MARKET_ADDRESS,
        abi: MARKET_ABI,
        functionName: "reportFailure",
        args: [BigInt(dealId)]
      }),
    isPending,
    error
  };
}

export function useDeal(dealId) {
  return useReadContract({
    address: MARKET_ADDRESS,
    abi: MARKET_ABI,
    functionName: "deals",
    args: [BigInt(dealId || 0)],
    query: {
      enabled: Boolean(dealId)
    }
  });
}

export function useUserDeals() {
  const { address } = useAccount();

  return useReadContract({
    address: MARKET_ADDRESS,
    abi: MARKET_ABI,
    functionName: "getUserDeals",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address)
    }
  });
}

export function useProviderDeals() {
  const { address } = useAccount();

  return useReadContract({
    address: MARKET_ADDRESS,
    abi: MARKET_ABI,
    functionName: "getProviderDeals",
    args: address ? [address] : undefined,
    query: {
      enabled: Boolean(address)
    }
  });
}

export function useDealCounter() {
  return useReadContract({
    address: MARKET_ADDRESS,
    abi: MARKET_ABI,
    functionName: "dealCounter"
  });
}
