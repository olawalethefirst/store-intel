"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useForm } from "react-hook-form";
import {
  AuthProvider,
  useAuthSession,
  type AuthStore,
} from "@/lib/auth/session";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { LoadingButton } from "@/components/ui/loading-button";
import { PasswordInput } from "@/components/ui/password-input";
import { Reveal } from "@/components/ui/reveal";
import { signInSchema, type SignInFormValues } from "./sign-in-schema";

export function AuthEntry() {
  return (
    <AuthProvider>
      <AuthEntryContent />
    </AuthProvider>
  );
}

function AuthEntryContent() {
  const { session, signIn, signOut, isSigningIn, isBootstrapping, requestError } =
    useAuthSession();

  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <section className="relative flex min-h-screen items-center px-6 py-12 sm:px-10 lg:px-16">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_74%_42%,var(--accent),transparent_30rem),linear-gradient(135deg,var(--background),var(--secondary))] dark:bg-[radial-gradient(circle_at_74%_42%,color-mix(in_oklch,var(--primary)_24%,transparent),transparent_30rem),linear-gradient(135deg,var(--background),var(--card))]" />
        <Reveal
          className="mx-auto grid w-full max-w-6xl gap-8 md:grid-cols-2 md:items-center"
          variant="page"
        >
          <Reveal delay="sm" variant="panel">
            <HeroCopy />
          </Reveal>
          <Reveal delay="md" variant="panel">
            <Card className="border-primary/15 bg-card/95 shadow-2xl shadow-primary/15 backdrop-blur dark:shadow-primary/8">
              {session.status === "authenticated" ? (
                <AuthenticatedPanel
                  stores={session.stores}
                  userName={`${session.user.firstName} ${session.user.lastName}`}
                  onSignOut={signOut}
                />
              ) : session.status === "restored" ? (
                <RestoredPanel onSignOut={signOut} />
              ) : (
                <SignInPanel
                  error={requestError}
                  isBootstrapping={isBootstrapping}
                  isSigningIn={isSigningIn}
                  onSubmit={signIn}
                />
              )}
            </Card>
          </Reveal>
        </Reveal>
      </section>
    </main>
  );
}

function HeroCopy() {
  return (
    <div className="px-1 lg:px-0 lg:pr-8">
      <p className="text-xs font-semibold uppercase tracking-[0.32em] text-primary/75">
        StoreIntel
      </p>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight text-foreground/90 sm:text-4xl lg:text-5xl">
        Start every store shift with the context that matters.
      </h1>
      <p className="mt-5 text-base leading-7 text-muted-foreground text-justify">
        Sign in to recover your manager session and continue into the
        StoreIntel workspace foundation for your accessible stores.
      </p>
    </div>
  );
}

function SignInPanel({
  error,
  isBootstrapping,
  isSigningIn,
  onSubmit,
}: {
  error?: string;
  isBootstrapping: boolean;
  isSigningIn: boolean;
  onSubmit: (values: SignInFormValues) => Promise<void>;
}) {
  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  const isSubmitting = isBootstrapping || isSigningIn || form.formState.isSubmitting;

  return (
    <>
      <CardHeader>
        <p className="text-sm font-medium text-muted-foreground">
          Manager sign-in
        </p>
        <CardTitle>Enter your workspace</CardTitle>
        <CardDescription>
          Use your manager credentials to establish a runtime session for this
          browser tab.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            className="space-y-5"
            onSubmit={form.handleSubmit(async (values) => {
              await onSubmit(values);
            })}
          >
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <div className="relative">
                    <Mail
                      aria-hidden="true"
                      className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                    />
                    <FormControl>
                      <Input
                        autoComplete="email"
                        className="pl-11"
                        placeholder="manager@example.com"
                        type="email"
                        {...field}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <PasswordInput
                      autoComplete="current-password"
                      className="pl-11"
                      placeholder="Enter your password"
                      wrapperClassName="relative"
                      {...field}
                    >
                      <KeyRound
                        aria-hidden="true"
                        className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                    </PasswordInput>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {error ? (
              <Reveal variant="error">
                <Alert variant="destructive">
                  <AlertCircle aria-hidden="true" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              </Reveal>
            ) : null}

            <LoadingButton
              className="w-full"
              loading={isSubmitting}
              size="lg"
              type="submit"
            >
              Sign in
            </LoadingButton>
          </form>
        </Form>
      </CardContent>
    </>
  );
}

function AuthenticatedPanel({
  stores,
  userName,
  onSignOut,
}: {
  stores: AuthStore[];
  userName: string;
  onSignOut: () => Promise<void>;
}) {
  return (
    <Reveal variant="state">
      <CardHeader>
        <p className="inline-flex items-center gap-2 text-sm font-medium text-success">
          <CheckCircle2 aria-hidden="true" className="size-4" />
          Signed in
        </p>
        <CardTitle>Welcome back, {userName}</CardTitle>
        <CardDescription>
          Your session is active. Workspace routing is intentionally deferred to
          the next Slice 01 item.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {stores.map((store) => (
            <div
              className="grid grid-cols-[auto_1fr] gap-3 rounded-2xl border border-border bg-background/70 p-4"
              key={store.id}
            >
              <Store aria-hidden="true" className="mt-1 size-4 text-primary" />
              <div>
                <p className="font-medium">{store.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {store.defaultCurrency} · {store.timezone}
                </p>
              </div>
            </div>
          ))}
        </div>

        <Button
          className="mt-6"
          onClick={() => void onSignOut()}
          type="button"
          variant="outline"
        >
          <LogOut aria-hidden="true" />
          Sign out
        </Button>
      </CardContent>
    </Reveal>
  );
}

function RestoredPanel({ onSignOut }: { onSignOut: () => Promise<void> }) {
  return (
    <Reveal variant="state">
      <CardHeader>
        <p className="inline-flex items-center gap-2 text-sm font-medium text-info">
          <ShieldCheck aria-hidden="true" className="size-4" />
          Session restored
        </p>
        <CardTitle>Your access token is active</CardTitle>
        <CardDescription>
          The refresh cookie restored token access for this tab. Manager
          identity and store summaries will be recovered when a later endpoint
          supports that need.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button
          onClick={() => void onSignOut()}
          type="button"
          variant="outline"
        >
          <LogOut aria-hidden="true" />
          Sign out
        </Button>
      </CardContent>
    </Reveal>
  );
}
