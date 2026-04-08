// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "./interfaces/IProviderRegistry.sol";

contract ProviderRegistry is Ownable, IProviderRegistry {
    mapping(address => Provider) public providers;
    address[] public providerList;
    address public authorizedMarket;

    uint256 public constant MIN_STAKE = 0.01 ether;

    event ProviderRegistered(address indexed provider, uint256 stake);
    event ProviderUpdated(address indexed provider);
    event ProviderSlashed(address indexed provider, uint256 amount);
    event MarketAuthorized(address indexed market);

    modifier onlyMarket() {
        require(msg.sender == authorizedMarket, "Not authorized");
        _;
    }

    constructor() Ownable(msg.sender) {}

    function setMarket(address market) external onlyOwner {
        require(authorizedMarket == address(0), "Already set");
        require(market != address(0), "Invalid market");
        authorizedMarket = market;
        emit MarketAuthorized(market);
    }

    function register(uint256 pricePerBytePerSec, uint256 availableBytes) external payable {
        require(msg.value >= MIN_STAKE, "Insufficient stake");
        require(!providers[msg.sender].active, "Already registered");

        providers[msg.sender] = Provider({
            addr: msg.sender,
            stakeAmount: msg.value,
            pricePerBytePerSec: pricePerBytePerSec,
            availableBytes: availableBytes,
            active: true,
            reputation: 0
        });
        providerList.push(msg.sender);

        emit ProviderRegistered(msg.sender, msg.value);
    }

    function updateCapacity(uint256 newBytes, uint256 newPrice) external {
        Provider storage p = providers[msg.sender];
        require(p.active, "Not registered");

        p.availableBytes = newBytes;
        p.pricePerBytePerSec = newPrice;
        emit ProviderUpdated(msg.sender);
    }

    function slash(address provider, uint256 amount) external onlyMarket {
        Provider storage p = providers[provider];
        require(p.active, "Provider inactive");
        require(p.stakeAmount >= amount, "Insufficient stake");

        p.stakeAmount -= amount;
        emit ProviderSlashed(provider, amount);
    }

    function incrementReputation(address provider) external onlyMarket {
        Provider storage p = providers[provider];
        if (p.active) {
            p.reputation += 1;
        }
    }

    function getProviders() external view returns (address[] memory) {
        return providerList;
    }

    function isActiveProvider(address provider) external view returns (bool) {
        return providers[provider].active;
    }

    function getProvider(address provider) external view returns (Provider memory) {
        return providers[provider];
    }

    function getStake(address provider) external view returns (uint256) {
        return providers[provider].stakeAmount;
    }

    function withdrawExcessStake() external {
        Provider storage p = providers[msg.sender];
        require(p.active, "Not registered");
        require(p.stakeAmount > MIN_STAKE, "Nothing to withdraw above min");

        uint256 excess = p.stakeAmount - MIN_STAKE;
        p.stakeAmount = MIN_STAKE;

        (bool ok, ) = msg.sender.call{value: excess}("");
        require(ok, "Transfer failed");
    }
}
