// The sample contract behind the Token Swap demo. Each function is shown on its own
// when the demo calls it; `source` is the whole contract, ready to paste into Remix.

export const functions = {
  buy: `function buy(uint256 minOut) external payable {
    uint256 paid = msg.value * 997;
    uint256 pool = address(this).balance - msg.value;
    uint256 out = (paid * reserve) / (pool * 1000 + paid);
    require(out >= minOut, "Price moved");
    reserve -= out;
    balanceOf[msg.sender] += out;
}`,
  sell: `function sell(uint256 amount, uint256 minOut) external {
    require(balanceOf[msg.sender] >= amount, "Not enough KHZ");
    uint256 paid = amount * 997;
    uint256 out = (paid * address(this).balance) / (reserve * 1000 + paid);
    require(out >= minOut, "Price moved");
    balanceOf[msg.sender] -= amount;
    reserve += amount;
    (bool sent, ) = msg.sender.call{value: out}("");
    require(sent, "ETH transfer failed");
}`,
  mint: `function mint(uint256 amount) external {
    require(msg.sender == owner, "Owner only");
    totalSupply += amount;
    balanceOf[msg.sender] += amount;
}`,
};

const indent = (code: string) => code.replace(/^/gm, "    ");

export const source = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

// Sample code for a demo. Not audited.
contract KhzSwap {
    address public immutable owner = msg.sender;
    mapping(address => uint256) public balanceOf;
    uint256 public totalSupply = 200_000 ether;
    uint256 public reserve = 200_000 ether;

    constructor() payable {}

${Object.values(functions).map(indent).join("\n\n")}
}
`;
