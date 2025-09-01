const hre = require("hardhat");

async function main() {
  console.log("Starting deployment of UniversityIdentityVerifier...");

  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await deployer.provider.getBalance(deployer.address)).toString());

  // Deploy UniversityIdentityVerifier
  const UniversityIdentityVerifier = await ethers.getContractFactory("UniversityIdentityVerifier");
  const universityName = "University of Technology"; // Change this to your university name
  
  console.log("🏗️ Deploying UniversityIdentityVerifier...");
  const universityIdentityVerifier = await UniversityIdentityVerifier.deploy(universityName);
  await universityIdentityVerifier.waitForDeployment();

  const contractAddress = await universityIdentityVerifier.getAddress();
  console.log("UniversityIdentityVerifier deployed to:", contractAddress);

  // Get deployment information
  const universityInfo = await universityIdentityVerifier.getUniversityInfo();
  const totalStudents = await universityIdentityVerifier.getTotalStudents();
  const isPaused = await universityIdentityVerifier.paused();

  console.log("\nContract Information:");
  console.log("University Name:", universityInfo[0]);
  console.log("University Admin:", universityInfo[1]);
  console.log("Total Students:", totalStudents.toString());
  console.log("Contract Paused:", isPaused);

  // Save deployment information
  const deploymentInfo = {
    contractName: "UniversityIdentityVerifier",
    contractAddress: contractAddress,
    deployer: deployer.address,
    network: hre.network.name,
    deployedAt: new Date().toISOString(),
    universityName: universityInfo[0],
    universityAdmin: universityInfo[1],
    abi: UniversityIdentityVerifier.interface.format()
  };

  const fs = require('fs');
  fs.writeFileSync('deployment-info.json', JSON.stringify(deploymentInfo, null, 2));
  console.log("\nDeployment information saved to deployment-info.json");

  // Verify contract on Etherscan (if not on localhost)
  if (hre.network.name !== "localhost" && hre.network.name !== "hardhat") {
    console.log("\nVerifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: contractAddress,
        constructorArguments: [universityName],
      });
      console.log("Contract verified on Etherscan");
    } catch (error) {
      console.log("Contract verification failed:", error.message);
    }
  }

  console.log("\nDeployment completed successfully!");
  console.log("\nNext Steps:");
  console.log("1. Update your frontend with the new contract address:", contractAddress);
  console.log("2. Test the contract functions");
  console.log("3. Grant verifier roles to trusted addresses");
  console.log("4. Start registering students");

  return {
    contractAddress,
    universityName: universityInfo[0],
    universityAdmin: universityInfo[1]
  };
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });