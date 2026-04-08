// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IStorageMarket {
    enum DealStatus {
        Open,
        Active,
        Completed,
        Failed,
        Cancelled
    }

    struct Deal {
        uint256 id;
        address user;
        address provider;
        bytes32 fileHash;
        uint256 fileSizeBytes;
        uint256 durationSeconds;
        uint256 startTime;
        uint256 priceTotal;
        DealStatus status;
    }

    function dealCounter() external view returns (uint256);
    function deals(uint256 id) external view returns (Deal memory);
    function getUserDeals(address user) external view returns (uint256[] memory);
    function getProviderDeals(address provider) external view returns (uint256[] memory);
}
