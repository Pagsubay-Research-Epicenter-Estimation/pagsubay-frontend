"use client";

import React from "react";
import { useHeader } from "../../lib/hooks/useHeader";

const PageHeader = () => {
  const { title, description, icon: Icon } = useHeader();

  if (!Icon) return null;

  return (
    <div className="inline-flex items-center gap-3 rounded-[14px] bg-slate-100 p-3.5 shadow-md">

      <div className="shrink-0 flex items-center justify-center w-14 h-14 rounded-xl bg-pagsubay-sky-600 text-white">
        <Icon className="w-9 h-9" aria-hidden="true" />
      </div>

      <div className="flex flex-col justify-center h-14">
        <h1 className="text-2xl font-bold text-slate-800 leading-none tracking-tight">
          {title}
        </h1>
        
        {description ? (
          <p className="text-sm text-zinc-600 leading-none mt-1">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default PageHeader;