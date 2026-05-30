"use client";

import React from "react";
import type { IconType } from "react-icons";

export interface PageHeaderProps {
  title: string;
  description?: string;
  icon: IconType;
}

const PageHeader = ({ title, description, icon: Icon }: PageHeaderProps) => {

  return (
    <div className="inline-flex h-25 w-fit items-center gap-3 rounded-[14px] bg-white p-4 shadow-md">

      <div className="shrink-0 flex items-center justify-center w-15.5 h-15.75 rounded-xl bg-pagsubay-sky-600 text-white">
        <Icon className="w-9 h-9" aria-hidden="true" />
      </div>

      <div className="flex w-max flex-col justify-center h-14">
        <h1 className="whitespace-nowrap text-3xl font-bold text-slate-800 leading-none tracking-tight">
          {title}
        </h1>
        
        {description ? (
          <p className="whitespace-nowrap text-xl text-slate-800 leading-none mt-1">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
};

export default PageHeader;