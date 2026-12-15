"use client";

import React, { useState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { IconSpinner } from "@/components/auth/shared/icons";
import { AtSign, Camera, CheckCircle2, FileCheck2, FolderOpen, KeyRound, RefreshCw, UserRound, XCircle } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import type { UserAccess } from "@/components/dashboard/instructor/types";
import { InstructorDocumentsSettings } from "./InstructorDocumentsSettings";
import { PasskeySettings } from "./PasskeySettings";
import { Button, Card, CardHeader, EmptyState, Field, Input, Skeleton, Textarea, cn } from "@/components/ui/primitives";
import { Select } from "@/components/ui/select";

type ProfileUser = {
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone_number?: string | null;
  address?: string | null;
  gender?: string | null;
  username?: string | null;
  profile_picture_url?: string | null;
  cv_file_name?: string | null;
  access?: UserAccess | null;
};

export function ProfileSettings() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const { data: session, update } = useSession();
  const profilePhotoPrompt = searchParams.has("profile_photo");
  const photoUploadCallbackUrl = searchParams.get("callbackUrl");

  const [savingProfile, setSavingProfile] = useState(false);
  const [savingUsername, setSavingUsername] = useState(false);
  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [hasSynced, setHasSynced] = useState(false);
  const [profilePictureUrl, setProfilePictureUrl] = useState<string | null>(null);
  const [failedProfilePictureUrl, setFailedProfilePictureUrl] = useState<
    string | null
  >(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const photoSectionRef = useRef<HTMLElement>(null);
  const hasScrolledToPhotoPrompt = useRef(false);
  const syncedAccessFor = useRef<ProfileUser | null>(null);

  // Profile Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  const [gender, setGender] = useState("");

  // Username State
  const [currentUsername, setCurrentUsername] = useState("");
  const [newUsername, setNewUsername] = useState("");
  const [checkingUsername, setCheckingUsername] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(
    null,
  );

  const fetchProfile = async (): Promise<ProfileUser> => {
    const res = await fetch("/api/proxy/users/me");
    if (!res.ok) {
      throw new Error("Failed to load profile data.");
    }
    const data = await res.json();
    return data.data;
  };

  const { data: user, isPending: loading, isError, isFetching, refetch } = useQuery({
    queryKey: ["profile"],
    queryFn: fetchProfile,
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    if (isError) {
      toast.error("Failed to load profile data.");
    }
  }, [isError]);

  useEffect(() => {
    if (loading || !profilePhotoPrompt || hasScrolledToPhotoPrompt.current) {
      return;
    }

    photoSectionRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
    hasScrolledToPhotoPrompt.current = true;
  }, [loading, profilePhotoPrompt]);

  useEffect(() => {
    if (user && !hasSynced) {
      const timeout = window.setTimeout(() => {
        setFirstName(user.first_name || "");
        setLastName(user.last_name || "");
        setPhoneNumber(user.phone_number || "");
        setAddress(user.address || "");
        setGender(user.gender || "");
        setCurrentUsername(user.username || "");
        setNewUsername(user.username || "");
        setProfilePictureUrl(user.profile_picture_url || null);
        setHasSynced(true);
      }, 0);

      return () => window.clearTimeout(timeout);
    }
  }, [user, hasSynced]);

  // Copy fresh permissions into the session, once per loaded profile and only when they differ.
  // `update` and `session` change after every update, so without the ref this would loop.
  useEffect(() => {
    if (!user || !("access" in user) || !session || syncedAccessFor.current === user) return;
    syncedAccessFor.current = user;

    const access = user.access ?? null;
    const sessionAccess = (session as { access?: UserAccess | null }).access ?? null;
    if (JSON.stringify(access) !== JSON.stringify(sessionAccess)) void update({ access });
  }, [session, update, user]);

  // Username Availability Checker (Debounced)
  useEffect(() => {
    if (!newUsername || newUsername.length < 3) {
      const timeout = window.setTimeout(() => setUsernameAvailable(null), 0);
      return () => window.clearTimeout(timeout);
    }

    if (newUsername === currentUsername) {
      const timeout = window.setTimeout(() => setUsernameAvailable(null), 0);
      return () => window.clearTimeout(timeout);
    }

    const delayDebounceFn = setTimeout(async () => {
      setCheckingUsername(true);

      try {
        const res = await fetch(
          `/api/proxy/username/availability?username=${encodeURIComponent(newUsername)}`,
        );
        if (res.ok) {
          const data = await res.json();
          setUsernameAvailable(data.data.available);
        } else {
          setUsernameAvailable(null);
        }
      } catch {
        setUsernameAvailable(null);
      } finally {
        setCheckingUsername(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [newUsername, currentUsername]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);

    try {
      const res = await fetch("/api/proxy/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          first_name: firstName,
          last_name: lastName,
          phone_number: phoneNumber,
          address: address,
          gender: gender || undefined, // Send undefined if empty so backend ignores or handles it
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast.success("Profile updated successfully!");
        if ("access" in (data.data ?? {})) {
          await update({ access: data.data.access ?? null });
        }
        queryClient.invalidateQueries({ queryKey: ["profile"] });
        router.refresh();
      } else {
        toast.error(data.message || "Failed to update profile.");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateUsername = async () => {
    if (!newUsername || newUsername === currentUsername) return;
    if (usernameAvailable === false) {
      toast.error("This username is already taken.");
      return;
    }

    setSavingUsername(true);
    try {
      const res = await fetch("/api/proxy/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: newUsername,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast.success("Username updated successfully!");
        if ("access" in (data.data ?? {})) {
          await update({ access: data.data.access ?? null });
        }
        setCurrentUsername(newUsername);
        setUsernameAvailable(null);
        queryClient.invalidateQueries({ queryKey: ["profile"] });
        router.refresh();
      } else {
        toast.error(data.message || "Failed to update username.");
      }
    } catch {
      toast.error("An error occurred. Please try again.");
    } finally {
      setSavingUsername(false);
    }
  };

  const handleProfilePictureUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }

    setUploadingPicture(true);

    try {
      const uploadUrlRes = await fetch(
        "/api/proxy/users/me/profile-picture-upload-url",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            file_name: file.name,
            content_type: file.type,
          }),
        },
      );

      const uploadUrlJson = await uploadUrlRes.json().catch(() => ({}));

      if (!uploadUrlRes.ok) {
        throw new Error(
          uploadUrlJson?.message || "Could not prepare your profile picture.",
        );
      }

      const uploadUrl = uploadUrlJson?.data?.upload_url;
      const nextProfilePictureUrl = uploadUrlJson?.data?.profile_picture_url;

      if (!uploadUrl || !nextProfilePictureUrl) {
        throw new Error("Profile picture upload data was incomplete.");
      }

      const storageRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!storageRes.ok) {
        throw new Error("Upload failed. Please try choosing the image again.");
      }

      setProfilePictureUrl(nextProfilePictureUrl);
      queryClient.setQueryData<ProfileUser | undefined>(["profile"], (current) =>
        current
          ? { ...current, profile_picture_url: nextProfilePictureUrl }
          : current,
      );
      await update({ profile_picture_url: nextProfilePictureUrl });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      router.refresh();
      toast.success("Profile photo updated successfully!");

      if (photoUploadCallbackUrl?.startsWith("/")) {
        router.push(photoUploadCallbackUrl);
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "An error occurred. Please try again.",
      );
    } finally {
      setUploadingPicture(false);
    }
  };

  const displayName =
    [firstName, lastName].filter(Boolean).join(" ") ||
    user?.email?.split("@")[0] ||
    "Instructor";
  const avatarInitial = displayName.trim().charAt(0).toUpperCase() || "L";
  const profilePictureImageUrl =
    profilePictureUrl && profilePictureUrl !== failedProfilePictureUrl
      ? profilePictureUrl
      : null;
  const hasProfilePicture = Boolean(profilePictureUrl);

  const profileDirty = Boolean(
    user &&
      (firstName !== (user.first_name || "") ||
        lastName !== (user.last_name || "") ||
        phoneNumber !== (user.phone_number || "") ||
        address !== (user.address || "") ||
        gender !== (user.gender || "")),
  );
  const usernameChanged = newUsername !== currentUsername;
  const firstNameMissing = hasSynced && !firstName.trim();
  const lastNameMissing = hasSynced && !lastName.trim();

  if (loading) return <SettingsSkeleton />;

  if (isError && !user) {
    return (
      <EmptyState
        icon={UserRound}
        title="We couldn't load your profile"
        description="Check your connection and try again. Nothing has been changed."
        action={
          <Button variant="outline" icon={RefreshCw} loading={isFetching} onClick={() => refetch()}>
            Try again
          </Button>
        }
      />
    );
  }

  return (
    <div className="grid items-start gap-5 xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-6">
      {/* Identity and section links */}
      <aside className="flex min-w-0 flex-col gap-5 xl:sticky xl:top-24">
        <section ref={photoSectionRef} aria-label="Profile photo" className="scroll-mt-24">
          <Card className={cn(profilePhotoPrompt && !hasProfilePicture && "!border-clay ring-4 ring-clay/15")}>
            <div className="flex items-center gap-4 xl:flex-col xl:gap-0 xl:text-center">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingPicture}
                className="group relative flex-none cursor-pointer rounded-full disabled:cursor-progress"
                aria-label={hasProfilePicture ? "Change profile photo" : "Add profile photo"}
              >
                <span className="lms-rainbow lms-rainbow--lg" style={{ "--ring-bg": "var(--sw-card)" } as React.CSSProperties}>
                  <span className="grid h-[4.5rem] w-[4.5rem] place-items-center overflow-hidden rounded-full bg-brand text-[1.7rem] font-semibold text-white xl:h-24 xl:w-24 xl:text-[2.1rem]">
                    {profilePictureImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={profilePictureImageUrl} alt="" className="h-full w-full object-cover" onError={() => setFailedProfilePictureUrl(profilePictureImageUrl)} />
                    ) : (
                      avatarInitial
                    )}
                  </span>
                </span>
                <span className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-card text-ink-2 shadow-[0_0_0_1px_var(--sw-line),0_2px_6px_rgba(0,0,0,0.18)] transition-colors group-hover:text-ink">
                  {uploadingPicture ? <IconSpinner className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" aria-hidden="true" />}
                </span>
              </button>
              <div className="min-w-0 flex-1 xl:mt-4 xl:w-full">
                <p className="m-0 break-words text-[1.15rem] font-bold leading-snug text-ink">{displayName}</p>
                <p className="m-0 mt-0.5 text-sm text-ink-3 [overflow-wrap:anywhere]">{user?.email}</p>
                <Button size="sm" variant={hasProfilePicture ? "outline" : "primary"} loading={uploadingPicture} onClick={() => fileInputRef.current?.click()} className="mt-3">
                  {uploadingPicture ? "Uploading…" : hasProfilePicture ? "Change photo" : "Add photo"}
                </Button>
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" aria-label="Profile photo file" tabIndex={-1} className="sr-only" onChange={handleProfilePictureUpload} />
            {!hasProfilePicture && (
              <p className="m-0 mt-4 border-t border-line pt-4 text-[0.82rem] leading-relaxed text-ink-3 xl:text-center">
                A clear, professional photo helps learners, fellow instructors and reviewers recognise you.
              </p>
            )}
          </Card>
        </section>

        <nav aria-label="Settings sections" className="hidden xl:block">
          <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className="flex min-h-10 items-center gap-3 rounded-[12px] px-3 text-sm font-medium text-ink-2 no-underline transition-colors hover:bg-[color-mix(in_srgb,var(--sw-ink)_6%,transparent)] hover:text-ink"
                >
                  <Icon className="h-[18px] w-[18px] text-accent" strokeWidth={1.9} aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-col gap-5 xl:gap-6">
        {/* Personal information */}
        <section id="personal" className="scroll-mt-24">
          <Card>
            <form onSubmit={handleUpdateProfile}>
              <CardHeader icon={UserRound} title="Personal information" description="Used for your instructor profile and to reach you about your courses." />
              <div className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <Field label="First name" htmlFor="first-name" required error={firstNameMissing ? "Enter your first name." : null}>
                  <Input id="first-name" required value={firstName} invalid={firstNameMissing} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
                </Field>
                <Field label="Last name" htmlFor="last-name" required error={lastNameMissing ? "Enter your last name." : null}>
                  <Input id="last-name" required value={lastName} invalid={lastNameMissing} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
                </Field>
                <Field label="Phone number" htmlFor="phone">
                  <Input id="phone" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} autoComplete="tel" placeholder="0901 234 5678" />
                </Field>
                <Field label="Gender" htmlFor="gender">
                  <Select id="gender" value={gender} onChange={setGender} options={GENDERS} placeholder="Choose one" aria-label="Gender" />
                </Field>
                <Field label="Address" htmlFor="address" className="sm:col-span-2">
                  <Textarea id="address" value={address} onChange={(e) => setAddress(e.target.value)} rows={2} autoComplete="street-address" placeholder="House number, street, city and state" />
                </Field>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-end">
                <p className="m-0 text-center text-[0.82rem] text-ink-3 sm:mr-auto sm:text-left" aria-live="polite">
                  {profileDirty ? "You have unsaved changes." : "Everything is saved."}
                </p>
                <Button type="submit" loading={savingProfile} disabled={!profileDirty || firstNameMissing || lastNameMissing} className="max-sm:w-full">
                  Save changes
                </Button>
              </div>
            </form>
          </Card>
        </section>

        {/* Username */}
        <section id="username-section" className="scroll-mt-24">
          <Card>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUpdateUsername();
              }}
            >
              <CardHeader icon={AtSign} title="Username" description="Your public name in Community. Changing it changes your profile link, so old links stop working." />
              <label htmlFor="username" className="sr-only">Username</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <Input
                    id="username"
                    leading="@"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="username"
                    invalid={usernameAvailable === false}
                    aria-invalid={usernameAvailable === false || undefined}
                    aria-describedby="username-status"
                    className="!pr-10"
                  />
                  <span className="pointer-events-none absolute inset-y-0 right-3 grid w-5 place-items-center" aria-hidden="true">
                    {checkingUsername ? (
                      <IconSpinner className="h-4 w-4 animate-spin text-ink-3" />
                    ) : usernameAvailable === true ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-300" />
                    ) : usernameAvailable === false ? (
                      <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-300" />
                    ) : null}
                  </span>
                </div>
                <Button type="submit" loading={savingUsername} disabled={!usernameChanged || usernameAvailable === false || newUsername.length < 3} className="max-sm:w-full">
                  Update username
                </Button>
              </div>
              <p id="username-status" className="m-0 mt-2 min-h-5 text-xs leading-5 text-ink-3" aria-live="polite">
                {usernameAvailable === true ? (
                  <span className="font-medium text-emerald-700 [overflow-wrap:anywhere] dark:text-emerald-300">@{newUsername} is available.</span>
                ) : usernameAvailable === false ? (
                  <span className="font-medium text-rose-600 [overflow-wrap:anywhere] dark:text-rose-300">@{newUsername} is already taken.</span>
                ) : (
                  "Use at least 3 letters, numbers or underscores."
                )}
              </p>
            </form>
          </Card>
        </section>

        <InstructorDocumentsSettings />
        <PasskeySettings />
      </div>
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[19rem_minmax(0,1fr)] xl:gap-6" role="status" aria-label="Loading settings">
      <Skeleton className="h-32 !rounded-[24px] xl:h-72" />
      <div className="flex flex-col gap-5 xl:gap-6">
        <Skeleton className="h-[26rem] !rounded-[24px]" />
        <Skeleton className="h-52 !rounded-[24px]" />
        <Skeleton className="h-44 !rounded-[24px]" />
      </div>
    </div>
  );
}

const SECTIONS = [
  { id: "personal", label: "Personal information", icon: UserRound },
  { id: "username-section", label: "Username", icon: AtSign },
  { id: "cv", label: "Curriculum vitae", icon: FileCheck2 },
  { id: "documents", label: "Supporting documents", icon: FolderOpen },
  { id: "security", label: "Sign-in and security", icon: KeyRound },
];

const GENDERS = [
  { value: "MALE", label: "Male" },
  { value: "FEMALE", label: "Female" },
  { value: "OTHER", label: "Other" },
];
