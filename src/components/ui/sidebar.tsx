import Link from "next/link";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/members/new", label: "Members" },
  { href: "/packages", label: "Packages" },
  { href: "/devices", label: "Devices" },
];

export function Sidebar() {
  return (
    <aside
      style={{
        padding: "24px",
        backgroundColor: "#101827",
        color: "#f8fafc",
        display: "flex",
        flexDirection: "column",
        gap: "24px",
      }}
    >
      <div>
        <div style={{ fontSize: 12, letterSpacing: "0.18em", opacity: 0.7 }}>
          SINGLE GYM
        </div>
        <h2 style={{ margin: "8px 0 0", fontSize: 24 }}>Gym System</h2>
      </div>

      <nav style={{ display: "grid", gap: 12 }}>
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            style={{
              color: "inherit",
              textDecoration: "none",
              padding: "10px 12px",
              borderRadius: 10,
              backgroundColor: "rgba(255,255,255,0.06)",
            }}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}