import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [
  { protocol: "https", hostname: "*.supabase.co" },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
if (supabaseUrl) {
  const { protocol, hostname, port } = new URL(supabaseUrl);
  remotePatterns.push({
    protocol: protocol.replace(":", "") as "http" | "https",
    hostname,
    port: port || undefined,
  });
}

const nextConfig: NextConfig = {
  images: { remotePatterns },
};

export default nextConfig;
