import React, { useState, useEffect } from "react";
import {
  googleSignIn,
  logout,
  initAuth,
  getAccessToken
} from "../lib/firebaseAuth";
import {
  fetchGoogleDriveFiles,
  fetchGmailEmails,
  DriveFile,
  GmailMessage
} from "../lib/googleApi";
import {
  FileText,
  Mail,
  RefreshCw,
  LogIn,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
  Send,
  Loader2,
  ChevronRight,
  Database
} from "lucide-react";
import { User } from "firebase/auth";

interface WorkspaceSyncManagerProps {
  onRefreshIndex: () => void;
}

export default function WorkspaceSyncManager({ onRefreshIndex }: WorkspaceSyncManagerProps) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  
  // Data lists
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [emails, setEmails] = useState<GmailMessage[]>([]);
  
  // Loading indicators
  const [isDriveLoading, setIsDriveLoading] = useState<boolean>(false);
  const [isGmailLoading, setIsGmailLoading] = useState<boolean>(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [gmailError, setGmailError] = useState<string | null>(null);

  // Ingestion status tracker: maps document/message ID to "idle" | "loading" | "imported"
  const [ingestStatus, setIngestStatus] = useState<Record<string, "idle" | "loading" | "imported">>({});

  // Active sync tab: "drive" or "gmail"
  const [syncTab, setSyncTab] = useState<"drive" | "gmail">("drive");

  // Track the active listeners path
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, activeToken) => {
        setUser(currentUser);
        setToken(activeToken);
        setIsAuthLoading(false);
      },
      () => {
        setUser(null);
        setToken(null);
        setIsAuthLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch Drive Files and Emails once authenticated
  useEffect(() => {
    if (token) {
      loadDriveFiles();
      loadGmailEmails();
    } else {
      setDriveFiles([]);
      setEmails([]);
    }
  }, [token]);

  const loadDriveFiles = async () => {
    if (!token) return;
    setIsDriveLoading(true);
    setDriveError(null);
    try {
      const files = await fetchGoogleDriveFiles(token);
      setDriveFiles(files);
    } catch (err: any) {
      console.error(err);
      setDriveError(err.message || "Failed to load Google Drive files");
    } finally {
      setIsDriveLoading(false);
    }
  };

  const loadGmailEmails = async () => {
    if (!token) return;
    setIsGmailLoading(true);
    setGmailError(null);
    try {
      const msgList = await fetchGmailEmails(token);
      setEmails(msgList);
    } catch (err: any) {
      console.error(err);
      setGmailError(err.message || "Failed to load messages from Gmail");
    } finally {
      setIsGmailLoading(false);
    }
  };

  const handleLogin = async () => {
    setIsAuthLoading(true);
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setToken(res.accessToken);
      }
    } catch (err) {
      console.error("Login failed:", err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setIsAuthLoading(true);
    try {
      await logout();
      setUser(null);
      setToken(null);
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  // Ingest elements to Server-side Express DB (/api/items)
  const ingestDriveFile = async (file: DriveFile) => {
    setIngestStatus(prev => ({ ...prev, [file.id]: "loading" }));
    try {
      // Create rich markdown representation of document metadata to pass for Gemini parsing context 
      const mockTxt = `Google Drive Asset
Filename: ${file.name}
File Identifier: ${file.id}
Created At: ${new Date(file.createdTime).toLocaleString()}
Mime-Type: ${file.mimeType}
File Size: ${file.size ? (parseInt(file.size) / 1024).toFixed(1) + " KB" : "Unknown size"}
WebView Hyperlink: ${file.webViewLink}

[Ingestion Engine: This Google Drive document metadata has been synchronized securely into the KNOWDEX central index.]`;

      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: file.name,
          content: mockTxt,
          source: "Google Drive",
          sourceIcon: "Drive",
          url: file.webViewLink,
          fileType: file.mimeType,
          originalFileName: file.name,
          tags: ["drive", "google-workspace", "imported-doc"],
          colorLabel: "green"
        })
      });

      if (!response.ok) {
        throw new Error("Local index ingestion rejected");
      }

      setIngestStatus(prev => ({ ...prev, [file.id]: "imported" }));
      onRefreshIndex();
    } catch (err) {
      setIngestStatus(prev => ({ ...prev, [file.id]: "idle" }));
      alert("Failed to ingest Google Drive document");
    }
  };

  const ingestGmailEmail = async (email: GmailMessage) => {
    setIngestStatus(prev => ({ ...prev, [email.id]: "loading" }));
    try {
      const emailContentMarkdown = `Gmail Message Sync
Sender Profile: ${email.from}
Date Envelop Received: ${email.date}
Subject: ${email.subject}
Snippet Excerpt:
------------------------------------------
"${email.snippet}"
------------------------------------------
[Ingestion Engine: This email thread and conversation snippet has been indexed securely into the KNOWDEX index.]`;

      const response = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: email.subject,
          content: emailContentMarkdown,
          source: "Gmail",
          sourceIcon: "Mail",
          url: `https://mail.google.com/mail/u/0/#inbox/${email.id}`,
          fileType: "message/rfc822",
          originalFileName: `Email_Thread_${email.id}.eml`,
          tags: ["gmail", "google-workspace", "email-thread"],
          colorLabel: "red"
        })
      });

      if (!response.ok) {
        throw new Error("Local index ingestion rejected");
      }

      setIngestStatus(prev => ({ ...prev, [email.id]: "imported" }));
      onRefreshIndex();
    } catch (err) {
      setIngestStatus(prev => ({ ...prev, [email.id]: "idle" }));
      alert("Failed to ingest email message");
    }
  };

  if (isAuthLoading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center space-y-3" id="workspace-auth-loading">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Validating Google Workspace Authorizations...</span>
      </div>
    );
  }

  if (!token || !user) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 max-w-2xl mx-auto text-center space-y-6" id="workspace-auth-prompt">
        <div className="inline-flex p-4 rounded-xl bg-indigo-500/10 text-indigo-400">
          <Database className="w-10 h-10" />
        </div>
        <div className="space-y-2">
          <h3 className="font-display font-semibold text-base text-white">Unlock Google Drive & Gmail Syncing</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            Allow KNOWDEX to connect directly to your Google account. We will browse your Drive files and Gmail messages client-side, giving you a local list to index.
          </p>
        </div>

        {/* Complies with GSI material button specifications */}
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleLogin}
            className="inline-flex items-center gap-3 px-5 py-3.5 bg-white text-slate-800 hover:bg-slate-50 border border-slate-200 rounded-xl font-semibold text-xs tracking-wide shadow-lg cursor-pointer transition-all hover:scale-[1.01]"
          >
            <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-4 h-4 shrink-0">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
              <path fill="none" d="M0 0h48v48H0z"></path>
            </svg>
            <span>Sign in with Google Workspace</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-500 font-mono">
          Strict read-only permissions requested. Your data remains local and secure.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 space-y-6" id="workspace-sync-dashboard">
      {/* Session stats bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
        <div className="flex items-center gap-3">
          <img
            src={user.photoURL || `https://api.dicebear.com/7.x/initials/svg?seed=${user.email}`}
            alt="auth user"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full border border-slate-800"
          />
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-semibold text-white">{user.displayName || "Google Operator"}</h4>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
                Authorized
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-mono">{user.email}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-mono text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out from Sync
        </button>
      </div>

      {/* Sync Manager Tabs */}
      <div className="flex border-b border-slate-800 pb-px" id="sync-subtabs">
        <button
          type="button"
          onClick={() => setSyncTab("drive")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
            syncTab === "drive"
              ? "border-indigo-500 text-indigo-400 bg-indigo-500/5 font-bold"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <FolderOpen className="w-4 h-4 text-emerald-400" /> Google Drive Indexer ({driveFiles.length})
        </button>
        <button
          type="button"
          onClick={() => setSyncTab("gmail")}
          className={`px-4 py-2.5 text-xs font-semibold border-b-2 flex items-center gap-2 cursor-pointer transition-all ${
            syncTab === "gmail"
              ? "border-indigo-500 text-indigo-400 bg-indigo-505/5 font-bold"
              : "border-transparent text-slate-400 hover:text-slate-200"
          }`}
        >
          <Mail className="w-4 h-4 text-rose-400" /> Gmail Inbox Envelop Sync ({emails.length})
        </button>

        <button
          type="button"
          onClick={syncTab === "drive" ? loadDriveFiles : loadGmailEmails}
          className="ml-auto p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-850"
          title="Refresh source list"
        >
          <RefreshCw className={`w-4 h-4 ${isDriveLoading || isGmailLoading ? "animate-spin" : ""}`} />
        </button>
      </div>

      {/* Sync View contents */}
      <div className="min-h-[220px]" id="sync-tab-outcome-payload">
        {syncTab === "drive" ? (
          <div className="space-y-4">
            {isDriveLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-2 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                <span>Scanning Google Drive files...</span>
              </div>
            ) : driveError ? (
              <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-2 text-center">
                <AlertTriangle className="w-6 h-6 text-rose-400 mx-auto" />
                <p className="text-xs text-rose-200">{driveError}</p>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Ensure the Firebase domain is whitelisted or Google permissions are successfully completed.
                </p>
              </div>
            ) : driveFiles.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs italic">
                No files found in Google Drive list root. Create doc specs or PDF files in Google Drive of user.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="drive-files-indexer-mesh">
                {driveFiles.map((file) => {
                  const status = ingestStatus[file.id] || "idle";
                  return (
                    <div
                      key={file.id}
                      className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-start justify-between gap-3 shadow-inner hover:border-slate-700 transition"
                    >
                      <div className="space-y-1 overflow-hidden">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                          <h5 className="text-xs font-semibold text-slate-100 truncate pr-1" title={file.name}>
                            {file.name}
                          </h5>
                        </div>
                        <p className="text-[9px] text-slate-500 font-mono truncate">
                          Type: {file.mimeType.split("/").pop()} | Size: {file.size ? (parseInt(file.size) / 1024).toFixed(0) + "KB" : "N/A"}
                        </p>
                        <p className="text-[9px] text-slate-400 font-mono">
                          Created: {new Date(file.createdTime).toLocaleDateString()}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => ingestDriveFile(file)}
                        disabled={status !== "idle"}
                        className={`text-[10px] font-semibold px-3 py-1.5 rounded-lg shrink-0 transition cursor-pointer flex items-center gap-1 leading-none ${
                          status === "imported"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : status === "loading"
                            ? "bg-slate-800 text-slate-400"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                        }`}
                      >
                        {status === "imported" ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Ingested
                          </>
                        ) : status === "loading" ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" /> ...
                          </>
                        ) : (
                          <>
                            Sync <ChevronRight className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {isGmailLoading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-2 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                <span>Downloading Gmail envelopes...</span>
              </div>
            ) : gmailError ? (
              <div className="p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl space-y-2 text-center">
                <AlertTriangle className="w-6 h-6 text-rose-400 mx-auto" />
                <p className="text-xs text-rose-200">{gmailError}</p>
                <p className="text-[10px] text-slate-500 leading-normal">
                  Ensure scopes permission is authorized by user.
                </p>
              </div>
            ) : emails.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs italic">
                No email threads detected in Gmail. Send simple emails inside user inbox to see thread syncing!
              </div>
            ) : (
              <div className="space-y-2.5" id="gmail-messages-indexer-stack">
                {emails.map((email) => {
                  const status = ingestStatus[email.id] || "idle";
                  return (
                    <div
                      key={email.id}
                      className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex items-start justify-between gap-4 hover:border-slate-700 transition"
                    >
                      <div className="space-y-1.5 overflow-hidden flex-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px]">
                          <span className="font-semibold text-rose-400 flex items-center gap-1 font-mono">
                            <Mail className="w-3 h-3" /> From: {email.from}
                          </span>
                          <span className="text-slate-500">•</span>
                          <span className="text-slate-500 font-mono">{email.date}</span>
                        </div>
                        <h5 className="text-xs font-semibold text-slate-150 truncate leading-snug">
                          {email.subject}
                        </h5>
                        <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed italic">
                          "{email.snippet}"
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => ingestGmailEmail(email)}
                        disabled={status !== "idle"}
                        className={`text-[10px] font-semibold px-3.5 py-1.5 rounded-lg shrink-0 transition cursor-pointer flex items-center gap-1 leading-none ${
                          status === "imported"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : status === "loading"
                            ? "bg-slate-800 text-slate-400"
                            : "bg-indigo-600 hover:bg-indigo-500 text-white shadow"
                        }`}
                      >
                        {status === "imported" ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Ingested
                          </>
                        ) : status === "loading" ? (
                          <>
                            <Loader2 className="w-3 h-3 animate-spin" /> ...
                          </>
                        ) : (
                          <>
                            Seize <ChevronRight className="w-3 h-3" />
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
