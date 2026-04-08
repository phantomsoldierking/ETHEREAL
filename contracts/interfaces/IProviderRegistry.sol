// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IProviderRegistry {
    struct Provider {
        address addr;
        uint256 stakeAmount;
        uint256 pricePerBytePerSec;
        uint256 availableBytes;
        bool active;
        uint256 reputation;
    }

    function isActiveProvider(address provider) external view returns (bool);
    function getProvider(address provider) external view returns (Provider memory);
    function getStake(address provider) external view returns (uint256);
    function slash(address provider, uint256 amount) external;
    function incrementReputation(address provider) external;
}
