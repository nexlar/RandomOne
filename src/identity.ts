import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type NodeIdentity = {
  nodeId: string;
  publicKeyPem: string;
  privateKeyPem: string;
};

function sha256Base64Url(data: Buffer | string) {
  const hash = crypto.createHash("sha256").update(data).digest("base64url");
  return hash;
}

export function deriveNodeIdFromPublicKeyPem(publicKeyPem: string): string {
  return sha256Base64Url(publicKeyPem);
}

export function ensureIdentity(storeDir: string): NodeIdentity {
  fs.mkdirSync(storeDir, { recursive: true });
  const pubPath = path.join(storeDir, "public.pem");
  const privPath = path.join(storeDir, "private.pem");

  if (fs.existsSync(pubPath) && fs.existsSync(privPath)) {
    const publicKeyPem = fs.readFileSync(pubPath, "utf8");
    const privateKeyPem = fs.readFileSync(privPath, "utf8");
    return {
      nodeId: deriveNodeIdFromPublicKeyPem(publicKeyPem),
      publicKeyPem,
      privateKeyPem,
    };
  }

  const { publicKey, privateKey } = crypto.generateKeyPairSync("ed25519");
  const publicKeyPem = publicKey.export({ type: "spki", format: "pem" }).toString();
  const privateKeyPem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();

  fs.writeFileSync(pubPath, publicKeyPem, { encoding: "utf8", mode: 0o644 });
  fs.writeFileSync(privPath, privateKeyPem, { encoding: "utf8", mode: 0o600 });

  return {
    nodeId: deriveNodeIdFromPublicKeyPem(publicKeyPem),
    publicKeyPem,
    privateKeyPem,
  };
}

