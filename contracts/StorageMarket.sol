// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "./interfaces/IProviderRegistry.sol";

contract StorageMarket is ReentrancyGuard {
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

    IProviderRegistry public immutable registry;
    uint256 public dealCounter;

    mapping(uint256 => Deal) public deals;
    mapping(address => uint256[]) public userDeals;
    mapping(address => uint256[]) public providerDeals;

    address public treasury;

    uint256 public constant PLATFORM_FEE_BPS = 100;
    uint256 public constant GRACE_PERIOD = 1 days;

    event DealCreated(uint256 indexed dealId, address indexed user, bytes32 fileHash, uint256 price);
    event DealAccepted(uint256 indexed dealId, address indexed provider);
    event DealCompleted(uint256 indexed dealId, uint256 providerPayout);
    event DealFailed(uint256 indexed dealId);
    event DealCancelled(uint256 indexed dealId);

    constructor(address _registry, address _treasury) {
        require(_registry != address(0), "Invalid registry");
        require(_treasury != address(0), "Invalid treasury");

        registry = IProviderRegistry(_registry);
        treasury = _treasury;
    }

    function createDeal(bytes32 fileHash, uint256 fileSizeBytes, uint256 durationSeconds)
        external
        payable
        nonReentrant
        returns (uint256 dealId)
    {
        require(msg.value > 0, "Must pay for storage");
        require(durationSeconds > 0, "Duration must be positive");
        require(fileSizeBytes > 0, "File size must be positive");

        dealId = ++dealCounter;

        deals[dealId] = Deal({
            id: dealId,
            user: msg.sender,
            provider: address(0),
            fileHash: fileHash,
            fileSizeBytes: fileSizeBytes,
            durationSeconds: durationSeconds,
            startTime: 0,
            priceTotal: msg.value,
            status: DealStatus.Open
        });

        userDeals[msg.sender].push(dealId);
        emit DealCreated(dealId, msg.sender, fileHash, msg.value);
    }

    function acceptDeal(uint256 dealId) external nonReentrant {
        Deal storage deal = deals[dealId];

        require(deal.id != 0, "Deal not found");
        require(deal.status == DealStatus.Open, "Not open");
        require(registry.isActiveProvider(msg.sender), "Not a registered provider");

        deal.provider = msg.sender;
        deal.startTime = block.timestamp;
        deal.status = DealStatus.Active;

        providerDeals[msg.sender].push(dealId);
        emit DealAccepted(dealId, msg.sender);
    }

    function submitProof(uint256 dealId, bytes32 submittedHash) external nonReentrant {
        Deal storage deal = deals[dealId];

        require(deal.id != 0, "Deal not found");
        require(deal.provider == msg.sender, "Not your deal");
        require(deal.status == DealStatus.Active, "Not active");
        require(block.timestamp >= deal.startTime + deal.durationSeconds, "Duration not elapsed");
        require(submittedHash == deal.fileHash, "Hash mismatch: proof invalid");

        deal.status = DealStatus.Completed;

        uint256 fee = (deal.priceTotal * PLATFORM_FEE_BPS) / 10_000;
        uint256 providerPayout = deal.priceTotal - fee;

        (bool okProvider, ) = deal.provider.call{value: providerPayout}("");
        require(okProvider, "Provider transfer failed");

        if (fee > 0) {
            (bool okTreasury, ) = treasury.call{value: fee}("");
            require(okTreasury, "Fee transfer failed");
        }

        registry.incrementReputation(deal.provider);
        emit DealCompleted(dealId, providerPayout);
    }

    function cancelDeal(uint256 dealId) external nonReentrant {
        Deal storage deal = deals[dealId];

        require(deal.id != 0, "Deal not found");
        require(deal.user == msg.sender, "Not your deal");
        require(deal.status == DealStatus.Open, "Can only cancel open deals");

        deal.status = DealStatus.Cancelled;

        (bool ok, ) = msg.sender.call{value: deal.priceTotal}("");
        require(ok, "Refund failed");

        emit DealCancelled(dealId);
    }

    function reportFailure(uint256 dealId) external nonReentrant {
        Deal storage deal = deals[dealId];

        require(deal.id != 0, "Deal not found");
        require(deal.user == msg.sender, "Not your deal");
        require(deal.status == DealStatus.Active, "Not active");
        require(block.timestamp > deal.startTime + deal.durationSeconds + GRACE_PERIOD, "Grace period not over");

        deal.status = DealStatus.Failed;

        uint256 stake = registry.getStake(deal.provider);
        uint256 slashAmount = stake / 2;

        if (slashAmount > 0) {
            registry.slash(deal.provider, slashAmount);
        }

        (bool ok, ) = msg.sender.call{value: deal.priceTotal}("");
        require(ok, "Refund failed");

        emit DealFailed(dealId);
    }

    function getUserDeals(address user) external view returns (uint256[] memory) {
        return userDeals[user];
    }

    function getProviderDeals(address provider) external view returns (uint256[] memory) {
        return providerDeals[provider];
    }
}
