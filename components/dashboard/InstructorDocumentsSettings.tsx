"use client";

import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Download,
  FileCheck2,
  FileText,
  FolderOpen,
  Pencil,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { IconSpinner } from "@/components/auth/shared/icons";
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
    } finally {
      setMutation((current) => ({ ...current, deleteId: null }));
    }
  }

  const actionClass = "lms-row-action !inline-flex items-center gap-1.5 !px-3 disabled:opacity-60";

  return (
    <>
      {/* CV */}
      <section className="lms-settings-section" aria-labelledby="cv-head">
        <h2 id="cv-head" className="lms-settings-head">Curriculum Vitae</h2>
        <div className="lms-group">
          <div className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <span className="lms-sym lms-sym--lg lms-sym--green">
                <FileCheck2 className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[0.95rem] font-medium text-ink">Current CV</p>
                <p className="m-0 mt-0.5 truncate text-[0.84rem] text-ink-3">{profile?.cv_file_name || "No CV uploaded yet"}</p>
              </div>
            </div>
            <div className="flex flex-none flex-wrap gap-2">
              {profile?.cv_file_name && (
                <button type="button" onClick={downloadCv} className={actionClass}>
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Download
                </button>
              )}
              <button type="button" onClick={() => cvInputRef.current?.click()} disabled={mutation.cv} className={`${actionClass} lms-row-action--primary`}>
                {mutation.cv ? <IconSpinner className="h-3.5 w-3.5 animate-spin" /> : <UploadCloud className="h-3.5 w-3.5" aria-hidden="true" />}
                {profile?.cv_file_name ? "Replace" : "Upload"}
              </button>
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
        </div>
        <div className="lms-settings-foot">
          <p className="m-0">PDF or Word. Used for profile verification and professional review.</p>
        </div>
      </section>

      {/* Supporting documents */}
      <section className="lms-settings-section" aria-labelledby="documents-head">
        <h2 id="documents-head" className="lms-settings-head">Supporting Documents</h2>
        <div className="lms-group">
          {documentsLoading ? (
            <div className="grid h-24 place-items-center">
              <IconSpinner className="h-6 w-6 animate-spin text-accent" />
            </div>
          ) : documents.length === 0 ? (
            <div className="flex items-center gap-3.5 px-4 py-4">
              <span className="lms-sym lms-sym--lg lms-sym--gray">
                <FolderOpen className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="m-0 text-[0.95rem] font-medium text-ink">No supporting documents yet</p>
                <p className="m-0 mt-0.5 text-[0.84rem] text-ink-3">Add the credentials you want available from your instructor profile.</p>
              </div>
            </div>
          ) : (
            <ul className="m-0 list-none p-0">
              {documents.map((document) => {
                const isEditing = editingId === document.id;
                const busy =
                  mutation.replaceId === document.id || mutation.renameId === document.id || mutation.deleteId === document.id;

                return (
                  <li key={document.id} className="flex flex-col gap-3 border-t border-line px-4 py-3.5 first:border-t-0">
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span className="lms-sym lms-sym--lg lms-sym--blue">
                        <FileText className="h-5 w-5" strokeWidth={2.1} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <input
                            value={editingName}
                            autoFocus
                            aria-label="Document name"
                            onChange={(event) => setEditingName(event.target.value)}
                            className="h-10 w-full rounded-[12px] border border-line bg-paper px-3 text-[0.95rem] font-medium text-ink outline-none focus:border-accent"
                          />
                        ) : (
                          <p className="m-0 truncate text-[0.95rem] font-medium text-ink">{document.name}</p>
                        )}
                        <p className="m-0 mt-0.5 truncate text-[0.84rem] text-ink-3">{fileMeta(document)}</p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 sm:pl-[3.375rem]">
                      {isEditing ? (
                        <>
                          <button type="button" onClick={() => renameDocument(document.id)} disabled={busy} className={`${actionClass} lms-row-action--primary`}>
                            {mutation.renameId === document.id && <IconSpinner className="h-3.5 w-3.5 animate-spin" />}
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(null);
                              setEditingName("");
                            }}
                            className={actionClass}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <a
                            href={document.download_url || "#"}
                            target="_blank"
                            rel="noreferrer"
                            aria-disabled={!document.download_url}
                            className={`${actionClass} no-underline aria-disabled:pointer-events-none aria-disabled:opacity-50`}
                          >
                            <Download className="h-3.5 w-3.5" aria-hidden="true" />
                            Open
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(document.id);
                              setEditingName(document.name);
                            }}
                            className={actionClass}
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            Rename
                          </button>
                          <button type="button" onClick={() => replaceInputRefs.current[document.id]?.click()} disabled={busy} className={actionClass}>
                            {mutation.replaceId === document.id ? <IconSpinner className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />}
                            Replace
                          </button>
                          <button type="button" onClick={() => deleteDocument(document.id)} disabled={busy} className={`${actionClass} lms-row-action--red`}>
                            {mutation.deleteId === document.id ? <IconSpinner className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            Delete
                          </button>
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
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Add a document */}
      <section className="lms-settings-section" aria-labelledby="add-document-head">
        <h2 id="add-document-head" className="lms-settings-head">Add a Document</h2>
        <div className="lms-group">
          <label className="lms-form-row">
            <span className="lms-form-label">Name</span>
            <input
              type="text"
              value={documentName}
              onChange={(event) => setDocumentName(event.target.value)}
              placeholder="e.g. Practice licence"
              className="lms-form-input"
            />
          </label>
          <label className="lms-form-row cursor-pointer">
            <span className="lms-form-label">File</span>
            <span className={`min-w-0 flex-1 truncate text-right text-[0.92rem] ${documentFile ? "text-ink" : "font-medium text-accent"}`}>
              {documentFile ? documentFile.name : "Choose file"}
            </span>
            <input
              ref={documentInputRef}
              type="file"
              className="sr-only"
              onChange={(event) => setDocumentFile(event.target.files?.[0] || null)}
            />
          </label>
        </div>
        <div className="lms-settings-foot">
          <p className="m-0">Licences, certifications, letters or other named files.</p>
          <button
            type="button"
            onClick={createDocument}
            disabled={mutation.create}
            className="lms-btn !min-h-9 flex-none !px-4 !text-[0.85rem] disabled:opacity-45"
          >
            {mutation.create && <IconSpinner className="h-4 w-4 animate-spin" />}
            Upload
          </button>
        </div>
      </section>
    </>
  );
}
