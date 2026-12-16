import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const filePath = new URL("./userData.json", import.meta.url);

async function createFile(data, targetPath = filePath) {
  await fs.writeFile(targetPath, JSON.stringify(data, null, 2), "utf8");
  console.log("File created successfully");
}

async function readFile(targetPath = filePath) {
  const content = await fs.readFile(targetPath, "utf8");
  const data = JSON.parse(content);
  console.log("File read successfully");
  return data;
}

async function appendFile(data, targetPath = filePath) {
  const existingData = await readFile(targetPath);
  if (!Array.isArray(existingData)) {
    throw new Error("The JSON file must contain an array before appending.");
  }

  existingData.push(data);
  await fs.writeFile(targetPath, JSON.stringify(existingData, null, 2), "utf8");
  console.log("Data appended successfully");
}

async function deleteFile(targetPath = filePath) {
  await fs.unlink(targetPath);
  console.log("File deleted successfully");
}

async function run({ targetPath = filePath, deleteAfterDemo = false } = {}) {
  await createFile([{ name: "AJ", age: 19 }], targetPath);
  console.log(await readFile(targetPath));

  await appendFile({ name: "Anjaneesh", age: 22 }, targetPath);
  console.log(await readFile(targetPath));

  if (deleteAfterDemo) {
    await deleteFile(targetPath);
  }
}

const isMain = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  run({ deleteAfterDemo: process.argv.includes("--delete") }).catch((error) => {
    console.error("JSON file handling demo failed:", error.message);
    process.exitCode = 1;
  });
}

export { run };
export default { run };
