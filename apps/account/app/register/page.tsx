"use client";

import Link from "next/link";
import { useState } from "react";
import { api, Button, PageHeader, PageShell, Problem, saveSession, TextField, type CurrentUser, type TokenPair } from "@atelier/ui";

export default function RegisterPage() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<unknown>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  return (
    <PageShell>
      <PageHeader eyebrow="Account" title="Create an account" description="Use 8 or more characters, with an uppercase letter, a lowercase letter, and a digit." />
      <form
        className="mt-8 grid max-w-md gap-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setPending(true);
          setError(null);
          try {
            const tokens = await api<TokenPair>("/api/v1/auth/register", {
              method: "POST",
              body: JSON.stringify({ email, password, displayName }),
            });
            saveSession({
              accessToken: tokens.accessToken,
              refreshToken: tokens.refreshToken,
              displayName,
              email,
              roles: ["Customer"],
            });
            const me = await api<CurrentUser>("/api/v1/auth/me");
            saveSession({
              accessToken: tokens.accessToken,
              refreshToken: tokens.refreshToken,
              displayName: me.displayName,
              email: me.email,
              roles: me.roles,
            });
            setDone(true);
          } catch (reason) {
            setError(reason);
          } finally {
            setPending(false);
          }
        }}
      >
        <TextField label="Name" value={displayName} onChange={setDisplayName} required />
        <TextField label="Email" type="email" value={email} onChange={setEmail} required />
        <TextField label="Password" type="password" value={password} onChange={setPassword} required />
        {error ? <Problem error={error} /> : null}
        {done ? <p className="text-sm">The account is open. <Link className="underline" href="/shop">Browse the collection</Link></p> : null}
        <Button type="submit" disabled={pending}>Create account</Button>
      </form>
    </PageShell>
  );
}
