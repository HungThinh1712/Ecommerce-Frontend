"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, Button, clearSession, PageHeader, PageShell, Panel, Problem, readSession, saveSession, TextField, type CurrentUser, type TokenPair } from "@atelier/ui";

export default function AccountPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!readSession()) return;
    api<CurrentUser>("/api/v1/auth/me").then(setUser).catch(() => setUser(null));
  }, []);

  if (user) {
    return (
      <PageShell>
        <PageHeader eyebrow="Account" title={user.displayName} description={user.email} />
        <div className="mt-8 max-w-md">
        <Panel>
          <p className="text-sm text-neutral-600">{user.roles.join(", ")}</p>
          <div className="mt-4">
            <Button
              tone="quiet"
              onClick={async () => {
                const session = readSession();
                if (session) {
                  await api("/api/v1/auth/logout", {
                    method: "POST",
                    body: JSON.stringify({ refreshToken: session.refreshToken, allDevices: false }),
                  }).catch(() => undefined);
                }
                clearSession();
                setUser(null);
              }}
            >
              Sign out
            </Button>
          </div>
        </Panel>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader eyebrow="Account" title="Sign in" />
      <form
        className="mt-8 grid max-w-md gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError(null);
          try {
            const tokens = await api<TokenPair>("/api/v1/auth/login", {
              method: "POST",
              body: JSON.stringify({ email, password }),
            });
            saveSession({
              accessToken: tokens.accessToken,
              refreshToken: tokens.refreshToken,
              displayName: email,
              email,
              roles: [],
            });
            const me = await api<CurrentUser>("/api/v1/auth/me");
            saveSession({
              accessToken: tokens.accessToken,
              refreshToken: tokens.refreshToken,
              displayName: me.displayName,
              email: me.email,
              roles: me.roles,
            });
            setUser(me);
          } catch (reason) {
            setError(reason);
          } finally {
            setPending(false);
          }
        }}
      >
        <TextField label="Email" type="email" value={email} onChange={setEmail} required />
        <TextField label="Password" type="password" value={password} onChange={setPassword} required />
        {error ? <Problem error={error} /> : null}
        <Button type="submit" disabled={pending}>Sign in</Button>
        <Link className="text-sm underline" href="/account/register">Create an account</Link>
      </form>
    </PageShell>
  );
}
