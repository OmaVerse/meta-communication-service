const { Worker } = require("snowflake-uuid");
const { storage } = require("./firebase");
const { ref, uploadBytes, getDownloadURL } = require("firebase/storage");

async function uploadImageFromBuffer(buffer, filename, mimeType) {
  const fileRef = ref(storage, `interakt-chats/${Date.now()}_${filename}`);
  const uint8Array = new Uint8Array(buffer);

  await uploadBytes(fileRef, uint8Array, {
    contentType: mimeType,
  });

  const url = await getDownloadURL(fileRef);
  return url;
}

const generator = new Worker(0, 1, {
  workerIdBits: 5,
  datacenterIdBits: 5,
  sequenceBits: 12,
});

function generateUUID() {
  return generator.nextId().toString();
}

module.exports = {
  generateUUID,
  uploadImageFromBuffer,
};
