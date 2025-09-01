const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("IdentityVerifier", function () {
  let contract, admin, user1, user2;

  before(async function () {
    [admin, user1, user2] = await ethers.getSigners();
    const Contract = await ethers.getContractFactory("IdentityVerifier");
    contract = await Contract.deploy();
  });

  it("Admin should register and attest attribute for user", async function () {
    const idHash = ethers.keccak256(ethers.toUtf8Bytes("S123452023"));
    await contract.connect(admin).adminRegisterAttribute(user1.address, "id", idHash);
    await contract.connect(admin).attestAttribute(user1.address, "id");
    expect(await contract.getAttributeHash(user1.address, "id")).to.equal(idHash);
    expect(await contract.isAttributeAttested(user1.address, "id")).to.equal(true);
  });

  it("User should verify student claim", async function () {
    await contract.connect(user1).verifyClaim("isStudent");
    expect(await contract.isClaimVerified(user1.address, "isStudent")).to.equal(true);
  });

  it("Should prevent unauthorized attestation", async function () {
    const idHash = ethers.keccak256(ethers.toUtf8Bytes("P987651990"));
    await contract.connect(admin).adminRegisterAttribute(user2.address, "id", idHash);
    await expect(contract.connect(user1).attestAttribute(user2.address, "id")).to.be.revertedWith("Only admin can call this");
  });

  it("User should revoke attribute", async function () {
    await contract.connect(user1).revokeAttribute(user1.address, "id");
    expect(await contract.getAttributeHash(user1.address, "id")).to.equal(ethers.ZeroHash);
  });

  it("Admin should revoke user's attribute", async function () {
    const idHash = ethers.keccak256(ethers.toUtf8Bytes("P987651990"));
    // Revoke any existing attribute for user2 to ensure clean state
    await contract.connect(admin).revokeAttribute(user2.address, "id");
    await contract.connect(admin).adminRegisterAttribute(user2.address, "id", idHash);
    await contract.connect(admin).revokeAttribute(user2.address, "id");
    expect(await contract.getAttributeHash(user2.address, "id")).to.equal(ethers.ZeroHash);
  });
});