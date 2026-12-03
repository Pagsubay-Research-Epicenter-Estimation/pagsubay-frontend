import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/user/userhistoricalcatalog",
        destination: "/user/historical-catalog",
        permanent: true,
      },
      {
        source: "/user/usersettings",
        destination: "/user/settings",
        permanent: true,
      },
      {
        source: "/admin/adminhistoricalcatalog",
        destination: "/admin/historical-catalog",
        permanent: true,
      },
      {
        source: "/admin/adminsubmissionapproval",
        destination: "/admin/submission-approval",
        permanent: true,
      },
      {
        source: "/admin/adminsettings",
        destination: "/admin/settings",
        permanent: true,
      },
      {
        source: "/superadmin/superadminhistoricalcatalog",
        destination: "/super-admin/historical-catalog",
        permanent: true,
      },
      {
        source: "/superadmin/superadminsubmissionapproval",
        destination: "/super-admin/submission-approval",
        permanent: true,
      },
      {
        source: "/superadmin/superadminkycmanagement",
        destination: "/super-admin/kyc-management",
        permanent: true,
      },
      {
        source: "/superadmin/superadminsettings",
        destination: "/super-admin/settings",
        permanent: true,
      },
      {
        source: "/superadmin",
        destination: "/super-admin",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
