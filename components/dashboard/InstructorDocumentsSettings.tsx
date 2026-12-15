"use client";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderOpen,
  MoreHorizontal,
  Paperclip,
  Pencil,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button, Card, CardHeader, Field, Input, Skeleton, cn } from "@/components/ui/primitives";
import { ConfirmDialog, Menu } from "@/components/ui/overlays";
import { formatBytes } from "@/lib/formatBytes";

type InstructorDocument = {
  id: string;
  name: string;
  file_name: string;
  mime_type?: string | null;
  file_size_bytes?: number | null;
  download_url?: string | null;
  created_at?: string;
  updated_at?: string;
};

type ProfileUserWithCv = {
  cv_file_name?: string | null;
};

type UploadUrlData = {
  upload_url?: string;
  cv_file_name?: string;
  document_id?: string;
};

type MutationState = {
  cv?: boolean;
  create?: boolean;
  replaceId?: string | null;
  renameId?: string | null;
  deleteId?: string | null;
};

function getMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

async function putFile(uploadUrl: string, file: File) {
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
    body: file,
  });

  if (!res.ok) {
    throw new Error("The file upload failed. Please choose the file again.");
  }
}

async function parseJson(res: Response) {
  return res.json().catch(() => ({}));
}

function fileMeta(document: InstructorDocument) {
  return [
    document.file_name,
    typeof document.file_size_bytes === "number"
      ? formatBytes(document.file_size_bytes)
      : null,
  ]
    .filter(Boolean)
    .join(" • ");
}

export function InstructorDocumentsSettings() {
  const queryClient = useQueryClient();
  const cvInputRef = useRef<HTMLInputElement>(null);
  const documentInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [documentName, setDocumentName] = useState("");
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deleting, setDeleting] = useState<InstructorDocument | null>(null);
  const [mutation, setMutation] = useState<MutationState>({});

  const { data: profile } = useQuery({
    queryKey: ["profile"],
    queryFn: async (): Promise<ProfileUserWithCv> => {
      const res = await fetch("/api/proxy/users/me");
      if (!res.ok) throw new Error("Failed to load profile.");
      const json = await parseJson(res);
      return json.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: documents = [],
    isPending: documentsLoading,
  } = useQuery({
    queryKey: ["instructor-documents"],
    queryFn: async (): Promise<InstructorDocument[]> => {
      const res = await fetch("/api/proxy/users/me/documents");
      const json = await parseJson(res);
      if (!res.ok) {
        throw new Error(json.message || "Failed to load instructor documents.");
      }
      return Array.isArray(json.data) ? json.data : [];
    },
  });

  async function uploadCv(file: File) {
    setMutation((current) => ({ ...current, cv: true }));
    try {
      const res = await fetch("/api/proxy/users/me/cv-upload-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_name: file.name,
          content_type: file.type || "application/octet-stream",
        }),
      });
      const json = await parseJson(res);
      if (!res.ok) throw new Error(json.message || "Could not prepare CV upload.");

      const data: UploadUrlData = json.data || {};
      if (!data.upload_url) throw new Error("The CV upload response was incomplete.");

      await putFile(data.upload_url, file);
      queryClient.setQueryData<ProfileUserWithCv | undefined>(
        ["profile"],
        (current) =>
          current
            ? { ...current, cv_file_name: data.cv_file_name || file.name }
            : current,
      );
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
      toast.success("CV uploaded successfully.");
    } catch (error) {
      toast.error(getMessage(error, "Failed to upload CV."));
    } finally {
      setMutation((current) => ({ ...current, cv: false }));
    }
  }

  async function downloadCv() {
    try {
      const res = await fetch("/api/proxy/users/me/cv-download-url");
      const json = await parseJson(res);
      if (!res.ok) throw new Error(json.message || "No CV is available yet.");
      const url = json?.data?.download_url;
      if (!url) throw new Error("The CV download response was incomplete.");
      window.open(url, "_blank", "noopener,noreferrer");
    } catch (error) {
      toast.error(getMessage(error, "Could not open your CV."));
    }
  }

  async function createDocument() {
    if (!documentName.trim()) {
      toast.error("Give this document a name first.");
      return;
    }
    if (!documentFile) {
      toast.error("Choose a file before uploading.");
      return;
    }

    setMutation((current) => ({ ...current, create: true }));
    try {
      const res = await fetch("/api/proxy/users/me/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: documentName.trim(),
          file_name: documentFile.name,
          content_type: documentFile.type || "application/octet-stream",
        }),
      });
      const json = await parseJson(res);
      if (!res.ok) throw new Error(json.message || "Could not prepare document upload.");

      const uploadUrl = json?.data?.upload_url;
      if (!uploadUrl) throw new Error("The document upload response was incomplete.");

      await putFile(uploadUrl, documentFile);
      setDocumentName("");
      setDocumentFile(null);
      if (documentInputRef.current) documentInputRef.current.value = "";
      await queryClient.invalidateQueries({ queryKey: ["instructor-documents"] });
      toast.success("Document added successfully.");
    } catch (error) {
      toast.error(getMessage(error, "Failed to add document."));
    } finally {
      setMutation((current) => ({ ...current, create: false }));
    }
  }

  async function replaceDocument(document: InstructorDocument, file: File) {
    setMutation((current) => ({ ...current, replaceId: document.id }));
    try {
      const res = await fetch(
        `/api/proxy/users/me/documents/${document.id}/upload-url`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: document.name,
            file_name: file.name,
            content_type: file.type || "application/octet-stream",
          }),
        },
      );
      const json = await parseJson(res);
      if (!res.ok) throw new Error(json.message || "Could not prepare replacement.");
      const uploadUrl = json?.data?.upload_url;
      if (!uploadUrl) throw new Error("The replacement upload response was incomplete.");

      await putFile(uploadUrl, file);
      await queryClient.invalidateQueries({ queryKey: ["instructor-documents"] });
      toast.success("Document file replaced.");
    } catch (error) {
      toast.error(getMessage(error, "Failed to replace document."));
    } finally {
      setMutation((current) => ({ ...current, replaceId: null }));
    }
  }

  async function renameDocument(documentId: string) {
    if (!editingName.trim()) {
      toast.error("Document name cannot be empty.");
      return;
    }

    setMutation((current) => ({ ...current, renameId: documentId }));
    try {
      const res = await fetch(`/api/proxy/users/me/documents/${documentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editingName.trim() }),
      });
      const json = await parseJson(res);
      if (!res.ok) throw new Error(json.message || "Could not rename document.");

      setEditingId(null);
      setEditingName("");
      await queryClient.invalidateQueries({ queryKey: ["instructor-documents"] });
      toast.success("Document renamed.");
    } catch (error) {
      toast.error(getMessage(error, "Failed to rename document."));
    } finally {
      setMutation((current) => ({ ...current, renameId: null }));
    }
  }

  async function deleteDocument(documentId: string) {
    setMutation((current) => ({ ...current, deleteId: documentId }));
    try {
      const res = await fetch(`/api/proxy/users/me/documents/${documentId}`, {
        method: "DELETE",
      });
      const json = await parseJson(res);
      if (!res.ok) throw new Error(json.message || "Could not delete document.");

      await queryClient.invalidateQueries({ queryKey: ["instructor-documents"] });
      toast.success("Document deleted.");
    } catch (error) {
      toast.error(getMessage(error, "Failed to delete document."));
      throw error;
    } finally {
      setMutation((current) => ({ ...current, deleteId: null }));
    }
  }

  return (
    <>
      {/* CV */}
      <section id="cv" className="scroll-mt-24">
        <Card>
          <CardHeader icon={FileCheck2} title="Curriculum vitae" description="PDF or Word. Used for profile verification and professional review." />
          <div className="flex flex-col gap-4 rounded-[16px] border border-line bg-paper/60 p-4 dark:bg-white/[0.03] sm:flex-row sm:items-center">
            <FileTile title={profile?.cv_file_name || "No CV uploaded yet"} detail={profile?.cv_file_name ? "Current CV" : "Add one so reviewers can verify your experience."} />
            <div className="flex flex-none gap-2">
              {profile?.cv_file_name && (
                <Button size="sm" variant="outline" icon={Download} onClick={downloadCv} className="max-sm:flex-1">
                  Download
                </Button>
              )}
              <Button size="sm" variant={profile?.cv_file_name ? "secondary" : "primary"} icon={UploadCloud} loading={mutation.cv} onClick={() => cvInputRef.current?.click()} className="max-sm:flex-1">
                {profile?.cv_file_name ? "Replace" : "Upload CV"}
              </Button>
            </div>
          </div>
          <input
            ref={cvInputRef}
            type="file"
            aria-label="CV file"
            tabIndex={-1}
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) uploadCv(file);
            }}
          />
        </Card>
      </section>

      {/* Supporting documents */}
      <section id="documents" className="scroll-mt-24">
        <Card>
          <CardHeader icon={FolderOpen} title="Supporting documents" description="Licences, certifications, letters and other files for your instructor profile." />
          {documentsLoading ? (
            <Skeleton className="h-[4.5rem] !rounded-[16px]" />
          ) : documents.length === 0 ? (
            <p className="m-0 rounded-[16px] border border-dashed border-line px-4 py-6 text-center text-sm text-ink-3">No supporting documents yet. Add your first one below.</p>
          ) : (
            <ul className="m-0 flex list-none flex-col divide-y divide-line overflow-hidden rounded-[16px] border border-line p-0">
              {documents.map((document) => {
                const isEditing = editingId === document.id;
                const busy =
                  mutation.replaceId === document.id || mutation.renameId === document.id || mutation.deleteId === document.id;

                return (
                  <li key={document.id} className="bg-paper/60 p-4 dark:bg-white/[0.03]">
                    {isEditing ? (
                      <form
                        className="flex flex-col gap-2 sm:flex-row sm:items-center"
                        onSubmit={(event) => {
                          event.preventDefault();
                          renameDocument(document.id);
                        }}
                      >
                        <Input
                          value={editingName}
                          autoFocus
                          aria-label="Document name"
                          onChange={(event) => setEditingName(event.target.value)}
                          onKeyDown={(event) => event.key === "Escape" && setEditingId(null)}
                          className="min-w-0 sm:flex-1"
                        />
                        <div className="flex flex-none gap-2">
                          <Button type="submit" size="sm" loading={mutation.renameId === document.id} className="max-sm:flex-1">
                            Save
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => setEditingId(null)} className="max-sm:flex-1">
                            Cancel
                          </Button>
                        </div>
                      </form>
                    ) : (
                      <div className="flex items-center gap-2">
                        <FileTile title={document.name} detail={fileMeta(document)} />
                        {document.download_url && (
                          <a
                            href={document.download_url}
                            target="_blank"
                            rel="noreferrer"
                            className="hidden h-9 flex-none items-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-accent no-underline transition-colors hover:bg-[color-mix(in_srgb,var(--sw-green)_11%,transparent)] sm:inline-flex"
                          >
                            <ExternalLink className="h-4 w-4" aria-hidden="true" />
                            Open
                          </a>
                        )}
                        <Menu
                          trigger={<Button size="sm" variant="ghost" iconOnly icon={MoreHorizontal} loading={busy} aria-label={`Actions for ${document.name}`} />}
                          items={[
                            ...(document.download_url
                              ? [{ label: "Open", icon: ExternalLink, onSelect: () => void window.open(document.download_url!, "_blank", "noopener,noreferrer") }]
                              : []),
                            {
                              label: "Rename",
                              icon: Pencil,
                              onSelect: () => {
                                setEditingId(document.id);
                                setEditingName(document.name);
                              },
                            },
                            { label: "Replace file", icon: RefreshCw, onSelect: () => replaceInputRefs.current[document.id]?.click() },
                            "separator",
                            { label: "Delete", icon: Trash2, danger: true, onSelect: () => setDeleting(document) },
                          ]}
                        />
                      </div>
                    )}
                    <input
                      ref={(node) => {
                        replaceInputRefs.current[document.id] = node;
                      }}
                      type="file"
                      aria-label={`Replacement file for ${document.name}`}
                      tabIndex={-1}
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = "";
                        if (file) replaceDocument(document, file);
                      }}
                    />
                  </li>
                );
              })}
            </ul>
          )}

          {/* Add a document */}
          <form
            className="mt-5 border-t border-line pt-5"
            onSubmit={(event) => {
              event.preventDefault();
              createDocument();
            }}
          >
            <h3 className="m-0 mb-4 text-[0.95rem] font-bold text-ink">Add a document</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Document name" htmlFor="document-name">
                <Input id="document-name" value={documentName} onChange={(event) => setDocumentName(event.target.value)} placeholder="e.g. Practice licence" />
              </Field>
              <Field label="File" htmlFor="document-file">
                <div className="relative flex h-11 items-center gap-2.5 rounded-[14px] border border-dashed border-[color-mix(in_srgb,var(--sw-ink)_24%,transparent)] px-3.5 text-sm transition-colors focus-within:border-accent focus-within:ring-4 focus-within:ring-brand-400/15 hover:border-accent">
                  <Paperclip className="h-4 w-4 flex-none text-accent" aria-hidden="true" />
                  <span className={cn("min-w-0 flex-1 truncate", documentFile ? "text-ink" : "font-medium text-accent")}>
                    {documentFile ? documentFile.name : "Choose a file"}
                  </span>
                  <input
                    id="document-file"
                    ref={documentInputRef}
                    type="file"
                    className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                    onChange={(event) => setDocumentFile(event.target.files?.[0] || null)}
                  />
                </div>
              </Field>
            </div>
            <div className="mt-4 flex justify-end">
              <Button type="submit" icon={UploadCloud} loading={mutation.create} disabled={!documentName.trim() || !documentFile} className="max-sm:w-full">
                Upload document
              </Button>
            </div>
          </form>
        </Card>
      </section>

      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this document?"
        description={deleting ? `“${deleting.name}” will be removed from your profile. This can't be undone.` : undefined}
        confirmLabel="Delete document"
        onConfirm={async () => {
          if (deleting) await deleteDocument(deleting.id);
        }}
      />
    </>
  );
}

function FileTile({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span className="grid h-10 w-10 flex-none place-items-center rounded-[12px] bg-card text-accent shadow-[inset_0_0_0_1px_var(--sw-line)] dark:bg-white/[0.06]">
        <FileText className="h-5 w-5" strokeWidth={1.9} aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="m-0 line-clamp-2 text-sm font-semibold text-ink [overflow-wrap:anywhere]" title={title}>{title}</p>
        <p className="m-0 mt-0.5 line-clamp-2 text-xs leading-5 text-ink-3 [overflow-wrap:anywhere]" title={detail}>{detail}</p>
      </div>
    </div>
  );
}
