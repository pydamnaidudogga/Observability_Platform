import { LogoutButton } from "@/components/auth/logout-button";
import { requireActiveOrgId } from "@/lib/auth/session";

const links = [
  { href: "/", label: "Overview" },
  { href: "/issues", label: "Issues" },
  { href: "/sessions", label: "Sessions" },
  { href: "/performance", label: "Performance" },
  { href: "/alerts", label: "Alerts" },
  { href: "/settings/members", label: "Members" },
];

export async function Nav() {
  const { org , role } = await requireActiveOrgId();
  // console.log("ORG IN NAV", typeof(org) === "array" ? org[0]?.name : org?.name, role);
  return (
    <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <nav className="flex flex-wrap gap-3">{links.map((l) => <a key={l.href} href={l.href} className="rounded-full border border-slate-800 px-4 py-2 text-sm text-slate-300 hover:border-sky-700 hover:text-white">{l.label}</a>)}</nav>
      <div className="flex items-center gap-3">
        <a href="/org-select" className="rounded-full border border-slate-800 px-4 py-2 text-sm text-slate-300 hover:border-sky-700 hover:text-white">{org &&  org?.name} · {role}</a>
        <LogoutButton />
      </div>
    </div>
  );
}
