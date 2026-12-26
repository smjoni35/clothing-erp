"use client";
export function Logout() {
  return <button className="underline" onClick={async () => {
    await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    location.href = "/login";
  }}>Log out</button>;
}
