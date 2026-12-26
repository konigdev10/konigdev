import type { Metadata } from "next";
import AdminDashboard from "@/components/AdminDashboard";
import { SITE_CONFIG } from "@/lib/constants";

export const metadata: Metadata = {
  title: `Administration | ${SITE_CONFIG.brand}`,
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
