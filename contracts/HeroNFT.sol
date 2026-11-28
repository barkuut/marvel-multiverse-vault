// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC721Enumerable} from "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

/// @title HeroNFT: Marvel Hero Cards bought with STARK
/// @notice Hero types: 0 Iron Man, 1 Thor, 2 Hulk, 3 Spider-Man
contract HeroNFT is ERC721Enumerable, Ownable {
    using Strings for uint256;

    uint8 public constant HERO_COUNT = 4;
    IERC20 public immutable starkToken;
    address public immutable treasury;
    string public baseURI;

    uint256 private _nextTokenId = 1;
    mapping(uint256 tokenId => uint8 heroType) private _heroOf;
    mapping(uint8 heroType => uint256 price) public heroPrice;

    event HeroMinted(address indexed to, uint256 indexed tokenId, uint8 heroType);
    event PriceUpdated(uint8 indexed heroType, uint256 price);
    event BaseURIUpdated(string newBaseURI);

    modifier validHero(uint8 heroType) {
        require(heroType < HERO_COUNT, "Invalid hero type");
        _;
    }

    constructor(address token_, address treasury_, string memory baseURI_)
        ERC721("Marvel Hero Card", "HERO")
        Ownable(msg.sender)
    {
        require(token_ != address(0) && treasury_ != address(0), "Zero address");
        starkToken = IERC20(token_);
        treasury = treasury_;
        baseURI = baseURI_;

        heroPrice[0] = 80 ether; // Iron Man
        heroPrice[1] = 60 ether; // Thor
        heroPrice[2] = 50 ether; // Hulk
        heroPrice[3] = 40 ether; // Spider-Man
    }

    /// @notice Pay STARK and receive a Hero Card. Approve this contract for the price first.
    function mintHero(uint8 heroType) external validHero(heroType) {
        uint256 tokenId = _nextTokenId++;
        _heroOf[tokenId] = heroType;

        require(
            starkToken.transferFrom(msg.sender, treasury, heroPrice[heroType]),
            "STARK payment failed"
        );

        emit HeroMinted(msg.sender, tokenId, heroType);
        _safeMint(msg.sender, tokenId); // last, because it can call the receiver
    }

    /// @notice Which hero a token is. Reverts if the token does not exist.
    function getHeroType(uint256 tokenId) external view returns (uint8) {
        _requireOwned(tokenId);
        return _heroOf[tokenId];
    }

    /// @notice All token IDs owned by `user`.
    function tokensOfOwner(address user) external view returns (uint256[] memory ids) {
        uint256 count = balanceOf(user);
        ids = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            ids[i] = tokenOfOwnerByIndex(user, i);
        }
    }

    /// @notice Owner changes a hero's price (in wei, 18 decimals).
    function setPrice(uint8 heroType, uint256 price) external onlyOwner validHero(heroType) {
        require(price > 0, "Price must be above zero");
        heroPrice[heroType] = price;
        emit PriceUpdated(heroType, price);
    }

    /// @notice Owner sets the metadata folder URL. It must end with "/".
    function setBaseURI(string calldata newBaseURI) external onlyOwner {
        baseURI = newBaseURI;
        emit BaseURIUpdated(newBaseURI);
    }

    /// @notice Metadata URL: baseURI + heroType + ".json"
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        if (bytes(baseURI).length == 0) return "";
        return string.concat(baseURI, uint256(_heroOf[tokenId]).toString(), ".json");
    }
}
