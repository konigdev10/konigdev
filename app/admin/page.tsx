import type { Metadata, Viewport } from "next";
import AdminDashboard from "@/components/AdminDashboard";
import { SITE_CONFIG } from "@/lib/constants";

export const viewport: Viewport = {
  themeColor: "#D92027",
};

export const metadata: Metadata = {
  title: `Administration | ${SITE_CONFIG.brand}`,
  manifest: "/admin.webmanifest",
  appleWebApp: {
    capable: true,
    title: "KoniG Admin",
    statusBarStyle: "black-translucent",
  },
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
};

export default function AdminPage() {
  return <AdminDashboard />;
}
