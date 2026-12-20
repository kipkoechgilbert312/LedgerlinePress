/**
 * AWS SDK S3 client for Ledgerline image/file uploads.
 * Uses @aws-sdk/client-s3 when installed (npm install).
 * Falls back to null if the package is missing so the project still builds.
 *
 * Config from site_settings: s3_endpoint, s3_bucket, s3_region,
 * s3_access_key, s3_secret_key, s3_public_base
 */
export type S3SiteConfig = {
  endpoint: string;
  bucket: string;
  region: string;
  accessKey: string;
  secretKey: string;
  publicBase: string;
};

export function isS3ConfigComplete(c: Partial<S3SiteConfig> | null | undefined): c is S3SiteConfig {
  if (!c) return false;
  return Boolean(
    c.endpoint &&
      c.bucket &&
      c.accessKey &&
      c.secretKey &&
      c.publicBase,
  );
}

/** Dynamic import so builds succeed before `npm install @aws-sdk/client-s3`. */
export async function putObjectWithAwsSdk(opts: {
  config: S3SiteConfig;
  key: string;
  body: Buffer | Uint8Array | ArrayBuffer;
  contentType: string;
}): Promise<{ url: string; key: string }> {
  let S3Client: any;
  let PutObjectCommand: any;
  try {
    const mod = await import("@aws-sdk/client-s3");
    S3Client = mod.S3Client;
    PutObjectCommand = mod.PutObjectCommand;
  } catch (e) {
    throw new Error(
      "AWS SDK not installed. Run: npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner",
    );
  }

  const endpoint = opts.config.endpoint.replace(/\/$/, "");
  const region = opts.config.region || "auto";
  const client = new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: opts.config.accessKey,
      secretAccessKey: opts.config.secretKey,
    },
  });

  const body =
    opts.body instanceof ArrayBuffer
      ? new Uint8Array(opts.body)
      : opts.body;

  await client.send(
    new PutObjectCommand({
      Bucket: opts.config.bucket,
      Key: opts.key,
      Body: body,
      ContentType: opts.contentType || "application/octet-stream",
      ACL: "public-read",
    }),
  );

  const publicBase = opts.config.publicBase.replace(/\/$/, "");
  const url = `${publicBase}/${opts.key}`;
  return { url, key: opts.key };
}

export async function getPresignedPutUrl(opts: {
  config: S3SiteConfig;
  key: string;
  contentType: string;
  expiresIn?: number;
}): Promise<string> {
  let S3Client: any;
  let PutObjectCommand: any;
  let getSignedUrl: any;
  try {
    const mod = await import("@aws-sdk/client-s3");
    S3Client = mod.S3Client;
    PutObjectCommand = mod.PutObjectCommand;
    const signer = await import("@aws-sdk/s3-request-presigner");
    getSignedUrl = signer.getSignedUrl;
  } catch {
    throw new Error(
      "AWS SDK not installed. Run: npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner",
    );
  }

  const endpoint = opts.config.endpoint.replace(/\/$/, "");
  const region = opts.config.region || "auto";
  const client = new S3Client({
    region,
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: opts.config.accessKey,
      secretAccessKey: opts.config.secretKey,
    },
  });

  const command = new PutObjectCommand({
    Bucket: opts.config.bucket,
    Key: opts.key,
    ContentType: opts.contentType || "application/octet-stream",
  });

  return getSignedUrl(client, command, {
    expiresIn: opts.expiresIn ?? 900,
  });
}
