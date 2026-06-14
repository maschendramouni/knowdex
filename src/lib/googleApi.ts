/**
 * Google Drive API Response and parsing helpers
 */
export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  webViewLink: string;
  createdTime: string;
  size?: string;
}

export interface GmailMessage {
  id: string;
  snippet: string;
  subject: string;
  from: string;
  date: string;
}

/**
 * Fetches the user's files from Google Drive using the provided OAuth accessToken.
 */
export async function fetchGoogleDriveFiles(accessToken: string): Promise<DriveFile[]> {
  try {
    const response = await fetch(
      "https://www.googleapis.com/drive/v3/files?q=mimeType!='application/vnd.google-apps.folder'+and+trashed=false&fields=files(id,name,mimeType,webViewLink,createdTime,size)&pageSize=15",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Google Drive API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.files || [];
  } catch (err) {
    console.error("fetchGoogleDriveFiles error:", err);
    throw err;
  }
}

/**
 * Fetches the user's emails from Gmail using the provided OAuth accessToken.
 */
export async function fetchGmailEmails(accessToken: string): Promise<GmailMessage[]> {
  try {
    const listResponse = await fetch(
      "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!listResponse.ok) {
      throw new Error(`Gmail API error (listing): ${listResponse.statusText}`);
    }

    const listData = await listResponse.json();
    const messages = listData.messages || [];
    const results: GmailMessage[] = [];

    // Fetch individual messages details parallelly to map headers
    await Promise.all(
      messages.map(async (msg: { id: string }) => {
        try {
          const detailResponse = await fetch(
            `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );
          if (detailResponse.ok) {
            const detailData = await detailResponse.json();
            const headers = detailData.payload?.headers || [];
            
            const subject = headers.find((h: any) => h.name === "Subject")?.value || "No Subject";
            const from = headers.find((h: any) => h.name === "From")?.value || "Unknown";
            const date = headers.find((h: any) => h.name === "Date")?.value || "";
            const snippet = detailData.snippet || "";

            results.push({
              id: msg.id,
              snippet,
              subject,
              from,
              date,
            });
          }
        } catch (detailErr) {
          console.error(`Error fetching Gmail message ID ${msg.id}:`, detailErr);
        }
      })
    );

    return results;
  } catch (err) {
    console.error("fetchGmailEmails error:", err);
    throw err;
  }
}
