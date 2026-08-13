import { config, mockCredentials, useLogin, useSettings } from "@rhfm/api";
import { Alert, Button, Field, Input } from "@rhfm/ui";
import { ArrowRight } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";

export function meta() {
  return [{ title: "Sign in · RHFM Admin" }, { name: "robots", content: "noindex" }];
}

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { data: settings } = useSettings();

  const login = useLogin({
    onSuccess: () => {
      navigate(searchParams.get("next") ?? "/", { replace: true });
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    login.mutate({ email, password });
  }

  const error = login.error;

  return (
    <div className="mesh-dark grain relative flex min-h-screen items-center justify-center overflow-hidden p-5">
      <div className="w-full max-w-sm animate-rise">
        <div className="mb-9 text-center">
          {settings?.logo_url ? (
            <img src={settings.logo_url} alt="" className="mx-auto size-20 object-contain" />
          ) : null}
          <h1 className="display mt-6 text-3xl font-semibold text-white">
            {settings?.short_name ?? "RHFM"} Admin
          </h1>
          <p className="mt-2 text-sm text-white/45">Sign in to manage the ministry website</p>
        </div>

        <div className="rounded-xl bg-white p-7 shadow-float sm:p-8">
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {error && !error.isValidationError ? (
              <Alert tone="danger" title="Couldn't sign in">
                {error.message}
              </Alert>
            ) : null}

            <Field label="Email address" required error={error?.fieldError("email")}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Field label="Password" required error={error?.fieldError("password")}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-describedby={describedBy}
                  invalid={invalid}
                />
              )}
            </Field>

            <Button type="submit" size="lg" className="w-full" loading={login.isPending}>
              Sign in
              <ArrowRight className="size-4" aria-hidden />
            </Button>
          </form>

          {config.enableMocks ? (
            <div className="mt-7 rounded-lg border border-dashed border-mist-300 bg-mist-50 p-4">
              <p className="text-xs font-semibold tracking-wider text-ink-500 uppercase">
                Demo credentials
              </p>
              <dl className="mt-3 space-y-1 text-xs text-ink-500">
                <div className="flex gap-2">
                  <dt className="w-16">Email</dt>
                  <dd className="font-mono text-ink-700">{mockCredentials.email}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-16">Password</dt>
                  <dd className="font-mono text-ink-700">{mockCredentials.password}</dd>
                </div>
              </dl>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                className="mt-4 w-full"
                onClick={() => {
                  setEmail(mockCredentials.email);
                  setPassword(mockCredentials.password);
                }}
              >
                Fill them in
              </Button>
            </div>
          ) : null}
        </div>

        <p className="mt-7 text-center text-xs text-white/30">
          {settings?.church_name ?? "Redemption Hour Faith Ministries"}
        </p>
      </div>
    </div>
  );
}
