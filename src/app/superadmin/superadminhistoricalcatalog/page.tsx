"use client";

import React from "react";
import PageHeader from "@/components/shared/pageHeader";
import { HiMap } from "react-icons/hi2";

export default function SuperadminHistoricalCatalogPage() {
  return (
    <div className="space-y-6 pt-2">
      <PageHeader
        title="Historical Catalog"
        description="View intensity reports"
        icon={HiMap}
      />
    </div>
  );
}
