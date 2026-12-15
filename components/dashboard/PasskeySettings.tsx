"use client";

import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { Cloud, KeyRound, Laptop, Pencil, Plus, Trash2 } from "lucide-react";
import { IconSpinner } from "@/components/auth/shared/icons";
import { Card, CardHeader } from "@/components/ui/primitives";
import {
  addPasskey,
  forgetPasskeyAccount,
  listPasskeys,
  type Passkey,
  PasskeyError,
  passkeysSupported,
  rememberPasskeyAccount,
  removePasskey,
  renamePasskey,
} from "@/lib/passkeys";

const noopSubscribe = () => () => {};
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function relative(iso?: string | null) {
  if (!iso) return null;
  const then = new Date(iso).getTime();
  const minutes = Math.round((Date.now() - then) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  return dateFormat.format(new Date(iso));
}

export const PASSKEYS_QUERY_KEY = ["passkeys"];

/** Settings card for the signed-in user's passkeys. */
export function PasskeySettings() {
  const queryClient = useQueryClient();
  const { data: authSession } = useSession();
  const account = {
    email: authSession?.user?.email,
    username: (authSession?.user as { username?: string | null } | undefined)?.username,
    name: authSession?.user?.name,
  };
  const supported = useSyncExternalStore(noopSubscribe, passkeysSupported, () => true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const { data: passkeys = [], isPending, isError } = useQuery({
    queryKey: PASSKEYS_QUERY_KEY,
    queryFn: listPasskeys,
    staleTime: 30_000,
  });

  const add = useMutation({
    mutationFn: () => addPasskey(),
    onSuccess: (passkey) => {
      queryClient.setQueryData<Passkey[]>(PASSKEYS_QUERY_KEY, (current = []) => [passkey, ...current]);
      // This device now offers "Continue with fingerprint" for this account at sign-in.
      rememberPasskeyAccount(account);
      toast.success("Passkey added. Next time, sign in with your fingerprint or face.");
    },
    onError: (error: PasskeyError) => {
      if (!error.cancelled) toast.error(error.message);
    },
  });

  const rename = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => renamePasskey(id, name),
    onSuccess: (passkey) => {
      queryClient.setQueryData<Passkey[]>(PASSKEYS_QUERY_KEY, (current = []) => current.map((p) => (p.id === passkey.id ? passkey : p)));
      setEditingId(null);
      toast.success("Passkey renamed.");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => removePasskey(id),
    onSuccess: (_, id) => {
      const remaining = (queryClient.getQueryData<Passkey[]>(PASSKEYS_QUERY_KEY) || []).filter((p) => p.id !== id);
      queryClient.setQueryData<Passkey[]>(PASSKEYS_QUERY_KEY, remaining);
      // No passkeys left: stop offering fingerprint sign-in for this account here.
      if (remaining.length === 0) forgetPasskeyAccount(account.email);
      setConfirmId(null);
      toast.success("Passkey removed. It can no longer be used to sign in.");
    },
    onError: (error: Error) => toast.error(error.message),
  });

  const startRename = (passkey: Passkey) => {
    setEditingId(passkey.id);
    setDraftName(passkey.name);
    setConfirmId(null);
  };

  return (
    <section id="security" className="scroll-mt-24">
      <Card>
      <CardHeader
        icon={KeyRound}
        title="Sign-in and security"
        description={
          supported
            ? "Use a passkey to sign in with your fingerprint, face or screen lock instead of a password and code."
            : "This browser doesn’t support passkeys. Try the latest Chrome, Safari, Edge or Firefox."
        }
      />
      <div className="overflow-hidden rounded-[16px] border border-line bg-paper/60 dark:bg-white/[0.03]">
        {isPending ? (
          <div className="flex h-16 items-center justify-center">
            <IconSpinner className="h-5 w-5 animate-spin text-accent" />
          </div>
        ) : isError ? (
          <p className="m-0 p-4 text-sm text-rose-600 dark:text-rose-300">We could not load your passkeys. Refresh the page to try again.</p>
        ) : (
          <ul className="m-0 list-none p-0" aria-label="Your passkeys">
            {passkeys.map((passkey) => {
              const editing = editingId === passkey.id;
              const confirming = confirmId === passkey.id;
              return (
                <li key={passkey.id} className="flex min-h-[4.5rem] items-center gap-3 border-t border-line p-4 first:border-t-0">
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-[12px] bg-card text-accent shadow-[inset_0_0_0_1px_var(--sw-line)] dark:bg-white/[0.06]">
                    {passkey.synced ? <Cloud className="h-[18px] w-[18px]" aria-hidden="true" /> : <Laptop className="h-[18px] w-[18px]" aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    {editing ? (
                      <form
                        className="flex flex-wrap items-center gap-x-3 gap-y-2"
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (draftName.trim()) rename.mutate({ id: passkey.id, name: draftName.trim() });
                        }}
                      >
                        <label htmlFor={`passkey-name-${passkey.id}`} className="sr-only">Passkey name</label>
                        <input
                          id={`passkey-name-${passkey.id}`}
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          maxLength={100}
                          autoFocus
                          onKeyDown={(e) => e.key === "Escape" && setEditingId(null)}
                          className="h-11 min-w-0 flex-[1_1_10rem] rounded-[14px] border border-line bg-card px-3.5 text-sm text-ink outline-none focus:border-accent focus:ring-4 focus:ring-brand-400/15 dark:bg-white/[0.04]"
                        />
                        <button type="submit" disabled={rename.isPending} className="lms-text-btn !font-semibold">
                          {rename.isPending ? <IconSpinner className="h-4 w-4 animate-spin" /> : "Done"}
                        </button>
                        <button type="button" onClick={() => setEditingId(null)} className="lms-text-btn !text-ink-3">
                          Cancel
                        </button>
                      </form>
                    ) : (
                      <>
                        <p className="m-0 line-clamp-2 text-sm font-semibold text-ink [overflow-wrap:anywhere]">{passkey.name}</p>
                        <p className="m-0 mt-0.5 line-clamp-2 text-xs leading-5 text-ink-3">
                          {[
                            passkey.provider,
                            passkey.synced ? "Synced" : "This device only",
                            passkey.last_used_at ? `Used ${relative(passkey.last_used_at)}` : `Added ${dateFormat.format(new Date(passkey.created_at))}`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </>
                    )}
                  </div>
                  {!editing && (
                    <div className="flex flex-none items-center gap-1">
                      {confirming ? (
                        <>
                          <button type="button" onClick={() => setConfirmId(null)} className="lms-text-btn !text-ink-3">
                            Keep
                          </button>
                          <button type="button" onClick={() => remove.mutate(passkey.id)} disabled={remove.isPending} className="lms-text-btn !font-semibold !text-[#d92d20] dark:!text-[#ff6961]">
                            {remove.isPending && <IconSpinner className="h-3.5 w-3.5 animate-spin" />}
                            Remove
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={() => startRename(passkey)} className="lms-gpop-x !h-10 !w-10" aria-label={`Rename ${passkey.name}`} title="Rename">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setConfirmId(passkey.id);
                              setEditingId(null);
                            }}
                            className="lms-gpop-x !h-10 !w-10 hover:!text-[#d92d20]"
                            aria-label={`Remove ${passkey.name}`}
                            title="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
            {supported && (
              <li className="border-t border-line first:border-t-0">
                <button
                  type="button"
                  onClick={() => add.mutate()}
                  disabled={add.isPending}
                  className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 py-3 text-sm font-semibold text-accent transition-colors hover:bg-[color-mix(in_srgb,var(--sw-green)_8%,transparent)] disabled:cursor-progress disabled:opacity-70"
                >
                  <span className="grid h-10 w-10 flex-none place-items-center rounded-[12px] bg-mint text-accent dark:bg-white/[0.06]">
                    {add.isPending ? <IconSpinner className="h-4 w-4 animate-spin" /> : <Plus className="h-[18px] w-[18px]" strokeWidth={2.4} aria-hidden="true" />}
                  </span>
                  <span className="flex-1 text-left">
                    {add.isPending ? "Follow your device’s prompt…" : passkeys.length ? "Add another passkey" : "Add a passkey"}
                  </span>
                </button>
              </li>
            )}
            {!supported && passkeys.length === 0 && (
              <li className="flex items-center gap-3 p-4">
                <span className="grid h-10 w-10 flex-none place-items-center rounded-[12px] bg-card text-accent shadow-[inset_0_0_0_1px_var(--sw-line)] dark:bg-white/[0.06]">
                  <KeyRound className="h-[18px] w-[18px]" aria-hidden="true" />
                </span>
                <span className="text-[0.9rem] text-ink-3">No passkeys on this account.</span>
              </li>
            )}
          </ul>
        )}
      </div>
      {supported && (
        <p className="m-0 mt-3 text-xs leading-5 text-ink-3">
          Your fingerprint never leaves your device. Passkeys saved to iCloud Keychain or Google Password Manager work on your other devices too.
        </p>
      )}
      </Card>
    </section>
  );
}
