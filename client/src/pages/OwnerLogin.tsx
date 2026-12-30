import { trpc } from "@/lib/trpc";
import { ArrowRight, LockKeyhole, ShieldCheck, Utensils } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useLocation } from "wouter";

export default function OwnerLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const ownerMe = trpc.owner.me.useQuery(undefined, { retry: false });
  const login = trpc.owner.login.useMutation({
    onSuccess: () => setLocation("/admin"),
    onError: (error) => setMessage(error.message || "Unable to sign in."),
  });

  useEffect(() => {
    if (ownerMe.data) setLocation("/admin");
  }, [ownerMe.data, setLocation]);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    login.mutate({ username, password });
  };

  return (
    <main className="owner-auth-shell">
      <section className="owner-auth-card">
        <div className="owner-auth-brand"><span className="brand-mark">YV</span><div><strong>YV Restaurant</strong><small>Owner workspace</small></div></div>
        <div className="owner-auth-kicker"><ShieldCheck size={16} /> Private owner access</div>
        <h1>Run your menu<br /><em>with confidence.</em></h1>
        <p className="owner-auth-copy">Securely manage food items, prices, availability, categories, and menu photography from one calm workspace.</p>
        <form onSubmit={submit} className="owner-auth-form">
          <label>Username<input autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Owner username" required /></label>
          <label>Password<input autoComplete="current-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Owner password" required /></label>
          {message && <p className="owner-auth-error" role="alert">{message}</p>}
          <button type="submit" className="primary-cta full" disabled={login.isPending}>{login.isPending ? "Signing in…" : "Sign in to dashboard"} <ArrowRight size={16} /></button>
        </form>
        <div className="owner-auth-note"><LockKeyhole size={15} /><span>Your password is verified on the server and never sent to the browser after login.</span></div>
        <button className="owner-back-link" onClick={() => setLocation("/")}><Utensils size={14} /> Back to customer site</button>
      </section>
      <aside className="owner-auth-art"><div className="owner-art-glow" /><span className="eyebrow">YV KITCHEN CONTROL</span><h2>Small edits.<br /><em>Big cravings.</em></h2><p>Keep the menu fresh for every customer who walks through the door.</p></aside>
    </main>
  );
}
