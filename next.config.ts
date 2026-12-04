import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents is OFF on purpose: COLDVICE publishes must show on the
  // live storefront instantly, with no redeploy. Pages use
  // `dynamic = 'force-dynamic'` and server actions call `revalidatePath`,
  // which is the classic dynamic-rendering model. The cacheComponents model
  // would cache storefront pages and hide admin publishes until revalidation.
  cacheComponents: false,
};

export default nextConfig;
