import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";

const filePath = new URL("./userData.txt", import.meta.url);
const demoFilePath = new URL("./demoData.txt", import.meta.url);

async function createFile(content, targetPath = filePath) {
  await fs.writeFile(targetPath, content, "utf8");
  console.log("File created successfully");
}

async function readFile(targetPath = filePath) {
  const data = await fs.readFile(targetPath, "utf8");
  console.log("File read successfully");
  return data;
}

async function appendToFile(content, targetPath = filePath) {
  await fs.appendFile(targetPath, content, "utf8");
  console.log("Content appended successfully");
}

async function deleteFile(targetPath = filePath) {
  await fs.unlink(targetPath);
  console.log("File deleted successfully");
}

async function run({ targetPath = demoFilePath, deleteAfterDemo = false } = {}) {
  await createFile("Hello World", targetPath);
  console.log(await readFile(targetPath));
  await appendToFile("\nThis is an appended line.", targetPath);
  console.log(await readFile(targetPath));

  if (deleteAfterDemo) {
    await deleteFile(targetPath);
  }
}

const isMain = process.argv[1]
  && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  run({ deleteAfterDemo: process.argv.includes("--delete") }).catch((error) => {
    console.error("File handling demo failed:", error.message);
    process.exitCode = 1;
  });
}

export { createFile, readFile, appendToFile, deleteFile, run };
export default { createFile, readFile, appendToFile, deleteFile, run };
