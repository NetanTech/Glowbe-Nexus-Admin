import SecuritySettings from "./components/SecuritySettings";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-dm text-[24px] font-semibold text-[#101828]">Settings</h1>
      <p className="mt-1 text-[14px] text-[#667085]">Account security for your admin login.</p>
      <SecuritySettings />
    </div>
  );
}
