import "server-only";

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.STORAGE_BUCKET;
  if (!url || !key || !bucket) throw new Error("Storage environment variables are not set");
  return { url, key, bucket };
}

/** Fetches a private object using the server-side key. Returns null if it is missing. */
export async function getObject(objectKey: string): Promise<Response | null> {
  const { url, key, bucket } = config();
  const path = objectKey.split("/").map(encodeURIComponent).join("/");
  const res = await fetch(`${url}/storage/v1/object/${bucket}/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: "no-store",
  });
  return res.ok && res.body ? res : null;
}