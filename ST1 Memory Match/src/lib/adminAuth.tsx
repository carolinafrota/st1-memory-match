import { useEffect, useState } from "react";

export function useSessionAuth(key: string, expectedPassword: string) {
  const [authed, setAuthed] = useState<boolean>(false);
  const [ready, setReady] = useState<boolean>(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(key) === "1") setAuthed(true);
    } catch {
      // ignore
    }
    setReady(true);
  }, [key]);

  const login = (pw: string) => {
    if (pw === expectedPassword) {
      sessionStorage.setItem(key, "1");
      setAuthed(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    sessionStorage.removeItem(key);
    setAuthed(false);
  };

  return { authed, ready, login, logout };
}

export function LoginGate({
  title,
  onSubmit,
}: {
  title: string;
  onSubmit: (pw: string) => boolean;
}) {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="min-h-screen w-full bg-st-bg flex items-center justify-center px-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!onSubmit(pw)) setErr("Senha incorreta.");
        }}
        className="w-full max-w-sm bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col gap-4"
      >
        <img src="/logo.png" alt="ST1" className="h-12 mx-auto mb-2" />
        <h1 className="text-white text-xl font-bold text-center">{title}</h1>
        <input
          type="password"
          autoFocus
          value={pw}
          onChange={(e) => {
            setPw(e.target.value);
            setErr(null);
          }}
          placeholder="Senha"
          className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-st-orange"
        />
        {err && <span className="text-red-400 text-sm">{err}</span>}
        <button
          type="submit"
          className="st-cta px-6 py-3 text-base font-bold rounded-full"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}
