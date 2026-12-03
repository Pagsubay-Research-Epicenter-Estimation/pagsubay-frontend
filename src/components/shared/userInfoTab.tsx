"use client"

import React, { useState } from "react";
import { HiEye } from "react-icons/hi2";
import { CiLock } from "react-icons/ci";
import { FiEdit } from "react-icons/fi";
import { useUserTabStore } from "@/stores/useUserTabStore";
import { useUser } from "@/lib/queries/auth-queries";
import { YearDropdown } from "../features/yeardropdown";
import IntensityDropdown from "../features/intensitydropdown";
import { RadiusDropdown } from "../features/radiusdropdown";
import { Toggle } from "@/components/ui/toggle";
import { Input } from "@/components/ui/input";

type ProfileDraft = {
  displayName: string;
  email: string;
  password: string;
  jobTitle: string;
  organization: string;
  confirmPassword: string;
};

export default function UserInfoTab() {

  const { isEditing, toggleEditing } = useUserTabStore();
  const { data: user, isLoading } = useUser();

  const displayName = user ? `${user.firstName} ${user.lastName}` : "Juan Dela Cruz";
  const roleLabel = user ? (user.role === "USER" ? "User" : user.role) : "User";
  const organization = user?.organization ?? "PHIVOLCS";
  const email = user?.email ?? "jdelacruz@gmail.com";
  const jobTitle = user?.jobtitle ?? "Researcher";

  const [draft, setDraft] = useState<ProfileDraft>({
    displayName,
    email,
    password: "",
    jobTitle,
    organization,
    confirmPassword: "",
  });

  const handleDraftChange = (field: keyof ProfileDraft) => (event: React.ChangeEvent<HTMLInputElement>) => {
    setDraft((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleEditClick = () => {
    setDraft({
      displayName,
      email,
      password: "",
      jobTitle,
      organization,
      confirmPassword: "",
    });
    toggleEditing();
  };

  const handleCancelEdit = () => {
    setDraft({
      displayName,
      email,
      password: "",
      jobTitle,
      organization,
      confirmPassword: "",
    });
    toggleEditing();
  };

  const handleApplyEdit = () => {
    toggleEditing();
  };

  return (

    /* Main Container for User Info Tab */
    <div className="flex flex-col gap-2.5">

      {/*Profile Information*/}
        <div
          className="flex flex-col items-start gap-3.75 w-289.5 max-w-full py-7.25 px-18.75 rounded-[15px] bg-slate-100"
          style={{ boxShadow: "0 4px 4px rgba(0, 0, 0, 0.25)" }}
        >
          {/* Card Header Area */}
          <div className="flex items-center justify-between w-full">
            <h2 className="text-2xl font-bold text-slate-900">Profile Information</h2>

            {!isEditing && (
              <button
                type="button"
                onClick={handleEditClick}
                className="flex items-center justify-center p-0 text-slate-600 cursor-pointer hover:text-slate-900 transition-colors"
                aria-label="Edit profile information"
              >
                <FiEdit className="h-6 w-6" />
              </button>
            )}
          </div>

          {/* Divider */}
          <hr className="border-t border-black w-full" />

          {/* Profile Information */}
          {isEditing ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-3.75 w-full select-none">
              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Display Name</label>
                <Input value={draft.displayName} onChange={handleDraftChange("displayName")} placeholder="Juan Dela Cruz" className="bg-slate-50" />
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Email</label>
                <Input value={draft.email} onChange={handleDraftChange("email")} placeholder="jdelacruz@gmail.com" className="bg-slate-50" />
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Password</label>
                <div className="relative">
                  <CiLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <Input
                    type="password"
                    value={draft.password}
                    onChange={handleDraftChange("password")}
                    placeholder="***************"
                    className="bg-slate-50 pl-9"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Job Title</label>
                <Input value={draft.jobTitle} onChange={handleDraftChange("jobTitle")} placeholder="Researcher" className="bg-slate-50" />
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Organization</label>
                <Input value={draft.organization} onChange={handleDraftChange("organization")} placeholder="PHIVOLCS" className="bg-slate-50" />
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Confirm Password</label>
                <div className="relative">
                  <CiLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <Input
                    type="password"
                    value={draft.confirmPassword}
                    onChange={handleDraftChange("confirmPassword")}
                    placeholder="***************"
                    className="bg-slate-50 pl-9"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className={`grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-3.75 w-full ${!isEditing ? "select-none" : ""}`}>
              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Display Name</label>
                <p className="text-sm font-semibold text-slate-800">{isLoading ? "Loading..." : displayName}</p>
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Role</label>
                <p className="text-sm font-semibold text-slate-800">{isLoading ? "Loading..." : roleLabel}</p>
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Organization</label>
                <p className="text-sm font-semibold text-slate-800">{isLoading ? "Loading..." : organization}</p>
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Email</label>
                <p className="text-sm font-semibold text-slate-800">{isLoading ? "Loading..." : email}</p>
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Job Title</label>
                <p className="text-sm font-semibold text-slate-800">{isLoading ? "Loading..." : jobTitle}</p>
              </div>

              <div className="flex flex-col gap-1.25">
                <label className="block text-sm font-medium text-slate-800">Password</label>
                <p className="text-sm font-semibold flex items-center gap-2 text-slate-800">*******************<span><HiEye /></span></p>
              </div>
            </div>
          )}

          {isEditing && (
            <div className="flex w-full justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="w-39 h-10 rounded-sm bg-sky-600 px-3.75 py-2.5 text-sm font-medium text-slate-50 transition-colors hover:bg-sky-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyEdit}
                className="w-39 h-10 rounded-sm bg-sky-600 px-3.75 py-2.5 text-sm font-medium text-slate-50 transition-colors hover:bg-sky-700"
              >
                Apply
              </button>
            </div>
          )}

          </div>


          {/* Default Analysis Preferences */}
          <div
            className="flex flex-col items-start gap-3.75 w-289.5 max-w-full py-7.25 px-18.75 rounded-[15px] bg-slate-100"
            style={{ boxShadow: "0 4px 4px rgba(0, 0, 0, 0.25)" }}
          >
            {/* Card Header Area */}
            <div className="flex items-center justify-between w-full">
              <h2 className="text-2xl font-bold text-slate-900">Default Analysis Preferences</h2>
            </div>

            {/* Divider */}
            <hr className="border-t border-black w-full" />

            {/* Preferences Information */}
            <div className={`grid grid-cols-1 md:grid-cols-3 gap-3.75 w-full ${!isEditing ? "select-none" : ""}`}>
                {/* Year Range */}
                <div className="flex items-center w-full min-w-0">
                  <YearDropdown />
                </div>

                {/* Intensity Level */}
                <div className="flex items-center w-full min-w-0">
                  <IntensityDropdown />
                </div>

                {/* Radius */}
                <div className="flex items-center w-full min-w-0">
                  <RadiusDropdown />
                </div>
              </div>

            {/* Label Toggles */}
            <div className="w-full select-none">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-3.5">
                  <div className="flex flex-col gap-3.5">
                    <div className="flex items-center gap-3">
                      <Toggle size="sm" />
                      <span className="text-sm font-medium text-slate-800">Label</span>
                      <span className="ml-26.5 text-sm text-slate-500">Description for the setting</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Toggle size="sm" />
                      <span className="text-sm font-medium text-slate-800">Label</span>
                      <span className="ml-26.5 text-sm text-slate-500">Description for the setting</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Toggle size="sm" />
                      <span className="text-sm font-medium text-slate-800">Label</span>
                      <span className="ml-26.5 text-sm text-slate-500">Description for the setting</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3.5">
                    <div className="flex items-center gap-3">
                      <Toggle size="sm" />
                      <span className="text-sm font-medium text-slate-800">Label</span>
                      <span className="ml-26.5 text-sm text-slate-500">Description for the setting</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Toggle size="sm" />
                      <span className="text-sm font-medium text-slate-800">Label</span>
                      <span className="ml-26.5 text-sm text-slate-500">Description for the setting</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Toggle size="sm" />
                      <span className="text-sm font-medium text-slate-800">Label</span>
                      <span className="ml-26.5 text-sm text-slate-500">Description for the setting</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

      {/* Computation Settings */}
          <div
            className="flex flex-col items-start gap-3.75 w-291 h-71.75 max-w-full py-7.25 px-18.75 rounded-[15px] bg-slate-100"
            style={{ boxShadow: "0 4px 4px rgba(0, 0, 0, 0.25)" }}
          >
            {/* Card Header Area */}
            <div className="flex items-center justify-between w-full">
              <h2 className="text-2xl font-bold text-slate-900">Computation Settings</h2>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {}}
                  className="flex items-center justify-center p-0 text-slate-600 cursor-pointer hover:text-slate-900 transition-colors"
                  aria-label="Edit profile information"
                >
                  <FiEdit className="h-6 w-6" />
                </button>
              )}
            </div>

            {/* Divider */}
            <hr className="border-t border-black w-full" />
            </div>
      </div>


  );
}