# n8n-nodes-filepost

This is the verified n8n Cloud community node for [FilePost](https://filepost.dev/integrations/n8n?utm_source=n8n&utm_medium=package&utm_campaign=n8n_node&utm_content=readme_intro) — a file upload API that gives you instant public CDN URLs.

Upload any file from your n8n workflow and get back a public URL. The link stays up until you delete the file, or until the expiry you set. No S3 buckets, no storage config.

## Operations

| Operation | Description |
|-----------|-------------|
| **Upload File** | Upload a binary file and get a public CDN URL |
| **Upload Base64** | Upload a base64 string or data URL without converting it to binary first |
| **List Files** | List your uploaded files with pagination |
| **Get File** | Get details of a specific file by ID |
| **Delete File** | Delete a file by ID |

## Credentials

You need a FilePost API key. [Create one free on the n8n setup page](https://filepost.dev/integrations/n8n?utm_source=n8n&utm_medium=package&utm_campaign=n8n_node&utm_content=credential_setup).

1. Open the [FilePost n8n setup page](https://filepost.dev/integrations/n8n?utm_source=n8n&utm_medium=package&utm_campaign=n8n_node&utm_content=credential_setup)
2. Enter your email to get a free API key, then confirm the email we send you
3. In n8n, go to **Credentials** > **New** > **FilePost API**
4. Paste your API key

## Installation

### In n8n Cloud (recommended)

Search for **FilePost** directly from the workflow canvas, add the verified
community node, and create or select a FilePost credential.

### In self-hosted n8n

1. Go to **Settings** > **Community Nodes**
2. Search for `n8n-nodes-filepost`
3. Click **Install**

### Manual

```bash
npm install n8n-nodes-filepost
```

## Usage Example

### Upload a file and get a URL

1. Add an **HTTP Request** or **Read Binary File** node to get a file
2. Connect it to the **FilePost** node
3. Set operation to **Upload File**
4. Set the binary property name (default: `data`)
5. Optionally set an expiry such as `24h` or expose the filename in the URL
6. Run — you get back a JSON response with `url`, `file_id`, `size`, `content_type`, and `expires_at`

Prefer to start from a working example? Download one of the tested starters:

- [Webhook file → public URL](https://filepost.dev/static/workflows/n8n/webhook-binary-to-public-url.json)
- [Remote file → permanent URL](https://filepost.dev/static/workflows/n8n/remote-file-to-public-url.json)
- [Base64 → public URL](https://filepost.dev/static/workflows/n8n/base64-to-public-url.json)

### Upload base64 content

Use **Upload Base64** when an AI, webhook, or database node returns a base64 string or data URL. Map the string, set the filename and content type, and FilePost returns the same public URL response without an intermediate conversion node.

### Response example

```json
{
  "file_id": "abc123",
  "url": "https://cdn.filepost.dev/abc123/photo.jpg",
  "size": 248192,
  "content_type": "image/jpeg"
}
```

## Plans

| Plan | Price | Uploads/mo | Max File Size |
|------|-------|-----------|---------------|
| Free | $0 | 15 | 50MB |
| Lite | $4/mo | 300 | 100MB |
| Starter | $9/mo | 1,500 | 200MB |
| Pro | $29/mo | 7,500 | 500MB |

The Free plan needs a verified email address. Before you verify, you can make one test upload of up to 10MB, and that file is temporary. Current plans: [filepost.dev](https://filepost.dev/#pricing).

## Links

- [FilePost n8n setup](https://filepost.dev/integrations/n8n?utm_source=n8n&utm_medium=package&utm_campaign=n8n_node&utm_content=readme_links)
- [API Documentation](https://filepost.dev/docs)
- [Blog](https://filepost.dev/blog)

## License

[MIT](LICENSE)
