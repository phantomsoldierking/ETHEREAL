// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./interfaces/IStorageMarket.sol";

contract DealManager {
    IStorageMarket public immutable market;

    constructor(address marketAddress) {
        require(marketAddress != address(0), "Invalid market");
        market = IStorageMarket(marketAddress);
    }

    function getDeal(uint256 dealId) external view returns (IStorageMarket.Deal memory) {
        return market.deals(dealId);
    }

    function getDealsForUser(address user) external view returns (uint256[] memory) {
        return market.getUserDeals(user);
    }

    function getDealsForProvider(address provider) external view returns (uint256[] memory) {
        return market.getProviderDeals(provider);
    }

    function getOpenDealIds() external view returns (uint256[] memory) {
        uint256 total = market.dealCounter();
        uint256[] memory tmp = new uint256[](total);
        uint256 count;

        for (uint256 i = 1; i <= total; i++) {
            IStorageMarket.Deal memory d = market.deals(i);
            if (d.status == IStorageMarket.DealStatus.Open) {
                tmp[count] = i;
                count++;
            }
        }

        uint256[] memory openDeals = new uint256[](count);
        for (uint256 j = 0; j < count; j++) {
            openDeals[j] = tmp[j];
        }

        return openDeals;
    }
}
