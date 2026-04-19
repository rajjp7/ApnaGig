"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getPrivacySettings,
  subscribePrivacySettings,
  updateSetting,
  type PrivacySettings,
} from "@/lib/PrivacySettingsStore";

import ToggleRow from "./ToggleRow";

function usePrivacySettingsSync() {
  const [settings, setSettings] = useState<PrivacySettings>(() => getPrivacySettings());

  useEffect(() => {
    setSettings(getPrivacySettings());
    return subscribePrivacySettings(() => setSettings(getPrivacySettings()));
  }, []);

  return settings;
}

/** Roadmap toggles: interactive in the UI only; does not call updateSetting (no persistence). */
function useEphemeralPrivacyToggles() {
  const [local, setLocal] = useState<Pick<
    PrivacySettings,
    | "open_to_work"
    | "cibil_visible"
    | "work_history_visible"
    | "ratings_visible"
    | "court_records_visible"
    | "driving_licence_visible"
  >>(() => {
    const s = getPrivacySettings();
    return {
      open_to_work: s.open_to_work,
      cibil_visible: s.cibil_visible,
      work_history_visible: s.work_history_visible,
      ratings_visible: s.ratings_visible,
      court_records_visible: s.court_records_visible,
      driving_licence_visible: s.driving_licence_visible,
    };
  });

  useEffect(() => {
    const s = getPrivacySettings();
    setLocal({
      open_to_work: s.open_to_work,
      cibil_visible: s.cibil_visible,
      work_history_visible: s.work_history_visible,
      ratings_visible: s.ratings_visible,
      court_records_visible: s.court_records_visible,
      driving_licence_visible: s.driving_licence_visible,
    });
  }, []);

  const patch = useCallback(
    <K extends keyof typeof local>(key: K, value: (typeof local)[K]) => {
      setLocal((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  return { local, patch };
}

function SectionHeader({ title }: { title: string }) {
  return <h2 className="relative z-10 mb-3 text-base font-bold text-[#1A1A2E]">{title}</h2>;
}

function SectionDivider() {
  return <div className="my-8 border-t border-gray-200" role="presentation" />;
}

export default function SettingsPage() {
  const settings = usePrivacySettingsSync();
  const { local, patch } = useEphemeralPrivacyToggles();

  return (
    <div>
      <div
        className="mb-8 rounded-[16px] border border-amber-200/70 bg-amber-50/90 px-4 py-3 text-sm font-medium text-[#1A1A2E] shadow-sm"
        role="status"
      >
        Changes take effect on your next verification request
      </div>

      <section className="group relative mb-8 overflow-hidden rounded-[24px] border border-gray-200 bg-white p-8 shadow-xl transition-all duration-500">
        <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 rounded-full bg-[#F5A623] opacity-[0.05] blur-[40px] transition-opacity duration-700 group-hover:opacity-[0.1]" />

        <SectionHeader title="Marketplace" />
        <div className="relative z-10 divide-y divide-gray-100">
          <ToggleRow
            label="Open to work"
            description="Let recruiters see that you are available for new gigs on the marketplace."
            value={local.open_to_work}
            onChange={(v) => {
              patch("open_to_work", v);
            }}
            disabled={false}
            badge="coming_soon"
          />
        </div>

        <SectionDivider />

        <SectionHeader title="Financial data" />
        <div className="relative z-10 divide-y divide-gray-100">
          <ToggleRow
            label="Income"
            description="Allow income predicates in verification proofs when a verifier requests them."
            value={settings.income_visible}
            onChange={(v) => updateSetting("income_visible", v)}
            disabled={false}
            badge="live"
          />
          <ToggleRow
            label="CIBIL"
            description="Share credit-score checks when a verifier includes them in a request."
            value={local.cibil_visible}
            onChange={(v) => {
              patch("cibil_visible", v);
            }}
            disabled={false}
            badge="coming_soon"
          />
        </div>

        <SectionDivider />

        <SectionHeader title="Work & performance" />
        <div className="relative z-10 divide-y divide-gray-100">
          <ToggleRow
            label="Work history"
            description="Vintage, platforms, and tenure signals used in proofs."
            value={local.work_history_visible}
            onChange={(v) => {
              patch("work_history_visible", v);
            }}
            disabled={false}
            badge="coming_soon"
          />
          <ToggleRow
            label="Ratings"
            description="Aggregate rating and performance predicates."
            value={local.ratings_visible}
            onChange={(v) => {
              patch("ratings_visible", v);
            }}
            disabled={false}
            badge="coming_soon"
          />
        </div>

        <SectionDivider />

        <SectionHeader title="Background" />
        <div className="relative z-10 divide-y divide-gray-100">
          <ToggleRow
            label="Court records"
            description="Background checks that reference court or criminal-record predicates."
            value={local.court_records_visible}
            onChange={(v) => {
              patch("court_records_visible", v);
            }}
            disabled={false}
            badge="coming_soon"
          />
        </div>

        <SectionDivider />

        <SectionHeader title="Professional" />
        <div className="relative z-10 divide-y divide-gray-100">
          <ToggleRow
            label="Driving licence"
            description="Licence and professional ID predicates in verification flows."
            value={local.driving_licence_visible}
            onChange={(v) => {
              patch("driving_licence_visible", v);
            }}
            disabled={false}
            badge="coming_soon"
          />
        </div>
      </section>
    </div>
  );
}
