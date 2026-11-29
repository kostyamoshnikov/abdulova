declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    BUCKET?: R2Bucket;
    KATYA_ADMIN_EMAIL?: string;
  }
}
